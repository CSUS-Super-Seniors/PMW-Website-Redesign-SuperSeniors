import express, { type ErrorRequestHandler, type Request, type RequestHandler } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import {
  contactMessageSchema,
  mapContactMessageErrors,
  estimateStep1Schema,
  mapEstimateStep1Errors,
  serviceAreaCheckSchema,
  newCustomerSchema,
  mapNewCustomerErrors,
  CUSTOMER_EXISTS_MESSAGES,
  CUSTOMER_SAVE_FAILED_MESSAGE,
  ESTIMATE_HONEYPOT_FIELD,
  mapStaffInviteErrors,
  staffInviteSchema,
  ESTIMATE_RATE_LIMIT_MESSAGE,
  SERVICE_AREA_RATE_LIMIT_MESSAGE,
  RECENT_GALLERY_PATH,
  recentGallerySchema,
  jobCreateSchema,
  mapJobCreateErrors,
  todayInBusinessZone,
  isBeforeToday,
  JOB_START_DATE_PAST_MESSAGE,
  mapTestimonialErrors,
  testimonialSubmissionSchema,
  TESTIMONIAL_HONEYPOT_FIELD,
} from '@pmw/validation';
import type { ContactBackend, SavedContactMessage } from './contact.js';
import type { Config } from './config.js';
import type { AuthBackend } from './supabase.js';
import { requireOwner, requireStaff } from './auth.js';
import type { StaffBackend } from './staff.js';
import type { StaffInviteBackend } from './staffInvite.js';
import { parseCustomerListQuery, type CustomerBackend } from './customers.js';
import type { AcceptInquiryBackend } from './acceptInquiry.js';
import type { CreateCustomerBackend } from './createCustomer.js';
import {
  logCustomerProfileFailure,
  parseCustomerProfileQuery,
  type CustomerProfileBackend,
} from './customerProfile.js';
import {
  SERVICE_AREA_UNAVAILABLE_MESSAGE,
  requireServiceArea,
  type ServiceAreaBackend,
  type ServiceAreaLocals,
} from './serviceArea.js';
import { PhotoRequestError, type EstimatePhotosBackend } from './estimatePhotos.js';
import { parseInquiryListQuery, UUID_PATTERN, type InquiryBackend } from './inquiries.js';
import { parseJobListQuery, type JobBackend } from './jobs.js';
import { notifyCustomerOfDecline, type DeclineEmailSender } from './declineEmail.js';
import { rejectHoneypot } from './lib/honeypot.js';
import { createRateLimiter } from './lib/rateLimit.js';
import type { PublicHomeBackend } from './publicHome.js';
import type { JobCreateBackend } from './jobCreate.js';
import type { TestimonialsBackend } from './testimonials.js';

/** Where the final estimate request submits. */
export const ESTIMATE_SUBMIT_PATH = '/api/estimates';

/** Optional backends. Each route answers 503 or 501 when its backend is missing. */
export interface AppOptions {
  publicHome?: PublicHomeBackend;
  serviceArea?: ServiceAreaBackend;
  photos?: EstimatePhotosBackend;
  /** The SSPMW-70 handler that saves the inquiry. It only sees requests that pass. */
  estimateSubmit?: EstimateSubmitHandler;
  /** Reads the owner's estimate request list (SSPMW-130). */
  inquiries?: InquiryBackend;
  /** Reads the owner's staff accounts list (SSPMW-121). */
  staff?: StaffBackend;
  /** Invites a new staff member by email (SSPMW-271). */
  staffInvite?: StaffInviteBackend;
  testimonials?: TestimonialsBackend;
  /** Accepts an estimate request and turns it into a job (SSPMW-156). */
  acceptInquiry?: AcceptInquiryBackend;
  /** Creates a job by hand (SSPMW-311, SSPMW-320). */
  jobCreate?: JobCreateBackend;
  /** Emails the customer when an owner declines their request (SSPMW-172, SSPMW-215). */
  declineEmail?: DeclineEmailSender;
  /** Reads the owner's customer list (SSPMW-338). */
  customers?: CustomerBackend;
  /** Saves a customer the owner adds by hand (SSPMW-363). */
  createCustomer?: CreateCustomerBackend;
  /** Reads the jobs list for staff (SSPMW-305). */
  jobs?: JobBackend;
  /** Reads one owner's customer profile (SSPMW-350 / SSPMW-358). */
  customerProfile?: CustomerProfileBackend;
}

/** `skipped` means the owner chose not to email the customer. */
export type DeclineEmailOutcome = Awaited<ReturnType<typeof notifyCustomerOfDecline>> | 'skipped';

/** The decline body is `{ "notifyCustomer": true | false }` and nothing else. */
function readDeclineBody(body: unknown): { notifyCustomer: boolean } | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const keys = Object.keys(body);
  const { notifyCustomer } = body as { notifyCustomer?: unknown };
  if (keys.length !== 1 || keys[0] !== 'notifyCustomer' || typeof notifyCustomer !== 'boolean') {
    return null;
  }
  return { notifyCustomer };
}

function readStaffRoleBody(body: unknown): 'owner' | 'employee' | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const keys = Object.keys(body);
  const { role } = body as { role?: unknown };
  if (keys.length !== 1 || keys[0] !== 'role' || (role !== 'owner' && role !== 'employee')) {
    return null;
  }
  return role;
}

/**
 * The submit handler runs after the rate limit, honeypot and service-area check, so
 * `res.locals.inServiceArea` is always `true` there. It still validates the rest of
 * the body with the shared schema.
 */
export type EstimateSubmitHandler = RequestHandler<
  Record<string, string>,
  unknown,
  unknown,
  Request['query'],
  ServiceAreaLocals
>;

export function createApp(
  config: Config,
  backend: AuthBackend,
  contact?: ContactBackend,
  {
    publicHome,
    serviceArea,
    estimateSubmit,
    photos,
    inquiries,
    acceptInquiry: acceptBackend,
    jobCreate,
    declineEmail,
    staff,
    staffInvite,
    customers,
    testimonials,
    createCustomer: createCustomerBackend,
    jobs,
    customerProfile,
  }: AppOptions = {},
) {
  const app = express();
  app.disable('x-powered-by');
  // Rate limits key on req.ip, which is only the visitor's address when this matches
  // the hosting. Never trust more proxies than really sit in front of the app.
  app.set('trust proxy', config.trustProxyHops);
  app.use(helmet());
  app.use((req, res, next) => {
    const origin = req.get('origin');
    if (origin && !config.clientOrigins.includes(origin)) {
      res.status(403).json({ error: 'Origin not allowed' });
      return;
    }
    next();
  });
  app.use(
    cors({
      origin: config.clientOrigins,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Authorization', 'Content-Type'],
    }),
  );
  // Public reads run before staff authentication and never share its Supabase session.
  app.use(
    RECENT_GALLERY_PATH,
    createRateLimiter({
      max: 60,
      windowMs: 60_000,
      maxVisitors: 10_000,
      message: 'Too many requests. Please wait a minute and try again.',
    }),
  );
  app.get(RECENT_GALLERY_PATH, async (_req, res) => {
    res.set('Cache-Control', 'no-store');
    try {
      if (!publicHome) throw new Error('Public content unavailable');
      res.json(recentGallerySchema.parse({ items: await publicHome.recentWork() }));
    } catch {
      console.error('Recent gallery work could not be loaded');
      res.status(503).json({ error: 'We could not load our recent work. Please try again.' });
    }
  });
  // Share SSPMW-95's bounded, proxy-aware limiter with the photo endpoints.
  app.use(
    '/api/estimates/photos',
    createRateLimiter({
      max: 60,
      windowMs: 60_000,
      maxVisitors: 10_000,
      message: 'Too many photo requests. Please wait a minute and retry.',
    }),
    (_req, res, next) => {
      res.set('Cache-Control', 'no-store');
      if (!photos) {
        res.status(503).json({ error: 'Photo uploads are temporarily unavailable.' });
        return;
      }
      next();
    },
  );
  app.post('/api/estimates/photos/session', (_req, res) => {
    res.status(201).json(photos!.startSession());
  });
  app.post('/api/estimates/photos/session/renew', (req, res) => {
    const token = /^Photo ([^\s]+)$/.exec(req.get('authorization') ?? '')?.[1] ?? '';
    try {
      res.json(photos!.renewSession(token));
    } catch (error) {
      res.status(error instanceof PhotoRequestError ? error.status : 503).json({
        error:
          error instanceof PhotoRequestError
            ? error.message
            : 'Could not renew photo session. Please retry.',
      });
    }
  });
  app.put(
    '/api/estimates/photos/:photoId',
    express.raw({ type: () => true, limit: '1mb' }),
    async (req, res) => {
      const token = /^Photo ([^\s]+)$/.exec(req.get('authorization') ?? '')?.[1] ?? '';
      try {
        const result = await photos!.upload(
          token,
          String(req.params.photoId),
          req.body,
          req.get('content-type') ?? '',
        );
        res.status(201).json(result);
      } catch (error) {
        res.status(error instanceof PhotoRequestError ? error.status : 503).json({
          error:
            error instanceof PhotoRequestError
              ? error.message
              : 'Photo upload failed. Please retry or remove the photo.',
        });
      }
    },
  );
  // Estimate submit route. In order: the rate limit counts every attempt (SSPMW-95),
  // a filled honeypot is dropped (SSPMW-95), an outside-area city is refused
  // (SSPMW-24), and only then does the SSPMW-70 handler run.
  app.post(
    ESTIMATE_SUBMIT_PATH,
    createRateLimiter({ ...config.estimateRateLimit, message: ESTIMATE_RATE_LIMIT_MESSAGE }),
    // The submit handler reuses this parsed body (it includes photo receipts).
    express.json({ limit: '100kb', strict: false }),
    rejectHoneypot(ESTIMATE_HONEYPOT_FIELD),
    ...(estimateSubmit
      ? [requireServiceArea(serviceArea), estimateSubmit]
      : [
          ((_req, res) => {
            res.status(501).json({ error: 'Not implemented' });
          }) satisfies RequestHandler,
        ]),
  );
  // Let the shared schema report valid JSON primitives as form-level errors.
  // Other routes retain the existing strict JSON parser.
  app.post(
    '/api/estimates/validate-step-1',
    express.json({ limit: '1mb', strict: false }),
    (req, res) => {
      const result = estimateStep1Schema.safeParse(req.body);
      if (!result.success) {
        res.status(400).json({ valid: false, ...mapEstimateStep1Errors(result.error) });
        return;
      }
      res.json({ valid: true });
    },
  );
  // Public display endpoint; unlike the estimate check it intentionally lists cities.
  app.get(
    '/api/service-cities',
    createRateLimiter({
      max: 60,
      windowMs: 60_000,
      maxVisitors: 10_000,
      message: 'Too many city list requests. Please wait a minute and retry.',
    }),
    async (_req, res) => {
      res.set('Cache-Control', 'no-store');
      try {
        if (!serviceArea) throw new Error('Missing service area backend');
        res.json({ cities: await serviceArea.listActiveCities() });
      } catch {
        console.error('Service cities could not be loaded');
        res
          .status(503)
          .json({ error: 'We could not load the cities we serve. Please try again or call us.' });
      }
    },
  );
  // Step 1 still answers only yes/no; its response never includes the city list.
  app.post(
    '/api/estimates/service-area',
    // Generous for a customer who corrects their city, but each check reads the database.
    createRateLimiter({
      max: 30,
      windowMs: 10 * 60_000,
      message: SERVICE_AREA_RATE_LIMIT_MESSAGE,
    }),
    express.json({ limit: '1kb', strict: false }),
    async (req, res) => {
      res.set('Cache-Control', 'no-store');
      const parsed = serviceAreaCheckSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'City is required.' });
        return;
      }
      if (!serviceArea) {
        res.status(503).json({ error: SERVICE_AREA_UNAVAILABLE_MESSAGE });
        return;
      }
      try {
        res.json({ inServiceArea: await serviceArea.isInServiceArea(parsed.data.city) });
      } catch {
        res.status(503).json({ error: SERVICE_AREA_UNAVAILABLE_MESSAGE });
      }
    },
  );
  app.post(
    '/api/contact-messages',
    express.json({ limit: '32kb', strict: false }),
    async (req, res) => {
      res.set('Cache-Control', 'no-store');
      const result = contactMessageSchema.safeParse(req.body);
      if (!result.success) {
        res.status(400).json({
          success: false,
          error: 'Please check the contact form.',
          ...mapContactMessageErrors(result.error),
        });
        return;
      }
      if (!contact) {
        res
          .status(503)
          .json({ success: false, error: 'Contact messaging is temporarily unavailable.' });
        return;
      }
      let saved: SavedContactMessage;
      try {
        saved = await contact.saveMessage(result.data);
      } catch {
        res.status(503).json({
          success: false,
          error: 'Your message could not be saved. Please try again.',
        });
        return;
      }
      try {
        await contact.sendNotification(saved);
      } catch {
        // The message was received. Asking the visitor to retry would save it
        // again. Keep notification failures in server logs, without logging
        // visitor content, credentials, or raw provider errors.
        console.error('Contact notification failed', { contactMessageId: saved.id });
      }
      res.status(201).json({ success: true });
    },
  );
  app.get(
    '/api/public/testimonials',
    createRateLimiter({
      max: 60,
      windowMs: 60_000,
      message: 'Too many testimonial requests. Please wait a minute and try again.',
    }),
    async (_req, res) => {
      res.set('Cache-Control', 'no-store');
      if (!testimonials) {
        res.status(503).json({ error: 'Testimonials are temporarily unavailable.' });
        return;
      }
      try {
        res.json({ testimonials: await testimonials.listApproved() });
      } catch {
        res.status(503).json({ error: 'Testimonials are temporarily unavailable.' });
      }
    },
  );
  app.post(
    '/api/public/testimonials',
    createRateLimiter({
      max: 5,
      windowMs: 60_000,
      message: 'Too many submissions. Please wait a minute and try again.',
    }),
    (_req, res, next) => {
      res.set('Cache-Control', 'no-store');
      next();
    },
    express.json({ limit: '16kb', strict: false }),
    rejectHoneypot(TESTIMONIAL_HONEYPOT_FIELD, 'Testimonial submission'),
    async (req, res) => {
      const result = testimonialSubmissionSchema.safeParse(req.body);
      if (!result.success) {
        res.status(400).json({
          error: 'Please check the testimonial form.',
          ...mapTestimonialErrors(result.error),
        });
        return;
      }
      if (!testimonials) {
        res.status(503).json({ error: 'Testimonials are temporarily unavailable.' });
        return;
      }
      try {
        await testimonials.submit(result.data);
        res.status(201).json({ success: true });
      } catch {
        res.status(503).json({ error: 'Your testimonial could not be saved. Please try again.' });
      }
    },
  );
  app.use(express.json({ limit: '1mb' }));
  const api = express.Router();
  api.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  api.use(requireStaff(backend));
  api.get('/me', (req, res) => {
    res.set('Cache-Control', 'no-store').json(req.staff);
  });
  api.get('/schedule', (_req, res) => {
    res.status(501).json({ error: 'Not implemented' });
  });
  api.get('/jobs', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const query = parseJobListQuery(req.query);
    if (!query.ok) {
      res.status(400).json({ error: query.error });
      return;
    }
    if (!jobs) {
      res.status(503).json({ error: 'Jobs are temporarily unavailable.' });
      return;
    }
    try {
      const { page, pageSize, status, search } = query;
      const result = await jobs.listJobs({ page, pageSize, status, search });
      res.json({ ...result, page, pageSize });
    } catch {
      res.status(503).json({ error: 'Jobs are temporarily unavailable.' });
    }
  });
  api.get('/jobs/:jobId', (_req, res) => {
    res.status(501).json({ error: 'Not implemented' });
  });
  api.post('/jobs/:jobId/media', (_req, res) => {
    res.status(501).json({ error: 'Not implemented' });
  });
  api.use(requireOwner);
  api.get('/customers/:customerId', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const id = String(req.params.customerId);
    if (!UUID_PATTERN.test(id)) {
      res.status(404).json({ error: 'Customer not found.' });
      return;
    }
    const query = parseCustomerProfileQuery(req.query);
    if (!query) {
      res.status(400).json({ error: 'Invalid profile page.' });
      return;
    }
    if (!customerProfile) {
      logCustomerProfileFailure(undefined);
      res.status(503).json({ error: 'Customer profiles are temporarily unavailable.' });
      return;
    }
    try {
      const profile = await customerProfile.getProfile(id.toLowerCase(), query);
      if (!profile) {
        res.status(404).json({ error: 'Customer not found.' });
        return;
      }
      res.json(profile);
    } catch (error) {
      logCustomerProfileFailure(error);
      res.status(503).json({ error: 'Customer profiles are temporarily unavailable.' });
    }
  });
  api.get('/inquiry-photos/:photoId/view-url', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    if (!photos) {
      res.status(503).json({ error: 'Photo viewing is temporarily unavailable.' });
      return;
    }
    try {
      res.json(await photos.viewPhoto(String(req.params.photoId)));
    } catch (error) {
      res.status(error instanceof PhotoRequestError ? error.status : 503).json({
        error: error instanceof PhotoRequestError ? error.message : 'Could not load photo.',
      });
    }
  });
  api.get('/owner/check', (_req, res) => {
    res.set('Cache-Control', 'no-store').json({ status: 'ok' });
  });
  // Owner creates a job by hand (SSPMW-311, SSPMW-320). The server repeats every check the
  // form makes, so bad input is refused even when the browser is bypassed.
  api.post('/jobs', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const parsed = jobCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res
        .status(400)
        .json({ error: 'Please check the job form.', ...mapJobCreateErrors(parsed.error) });
      return;
    }
    const job = parsed.data;
    if (job.start_date && isBeforeToday(job.start_date, todayInBusinessZone())) {
      res.status(400).json({
        error: 'Please check the job form.',
        fieldErrors: { start_date: JOB_START_DATE_PAST_MESSAGE },
        formErrors: [],
      });
      return;
    }
    if (!jobCreate) {
      res.status(503).json({ error: 'Creating jobs is temporarily unavailable.' });
      return;
    }
    try {
      const result = await jobCreate.createJob(job);
      if (result.outcome === 'customer-not-found') {
        res.status(400).json({
          error: 'Please check the job form.',
          fieldErrors: { customer_id: 'Choose a customer from the list.' },
          formErrors: [],
        });
        return;
      }
      if (result.outcome === 'time-conflict') {
        res
          .status(409)
          .json({ error: 'Time conflict with another job.', conflict: result.conflict });
        return;
      }
      res.status(201).json({ job: result.job });
    } catch (error) {
      // The backend's errors carry fixed messages with no customer details.
      console.error('Create job failed', {
        reason: error instanceof Error ? error.message : 'unknown',
      });
      res.status(503).json({ error: 'The job could not be saved. Please try again.' });
    }
  });
  // The customers an owner can pick in the new job form (SSPMW-317).
  api.get('/job-customers', async (_req, res) => {
    res.set('Cache-Control', 'no-store');
    if (!jobCreate) {
      res.status(503).json({ error: 'Customers are temporarily unavailable.' });
      return;
    }
    try {
      res.json({ customers: await jobCreate.listCustomerOptions() });
    } catch (error) {
      console.error('Customer options failed', {
        reason: error instanceof Error ? error.message : 'unknown',
      });
      res.status(503).json({ error: 'Customers could not be loaded. Please try again.' });
    }
  });
  api.get('/inquiries', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const query = parseInquiryListQuery(req.query);
    if (!query.ok) {
      res.status(400).json({ error: query.error });
      return;
    }
    if (!inquiries) {
      res.status(503).json({ error: 'Estimate requests are temporarily unavailable.' });
      return;
    }
    try {
      const { page, pageSize } = query;
      const result = await inquiries.listInquiries({ page, pageSize });
      res.json({ ...result, page, pageSize });
    } catch {
      res.status(503).json({ error: 'Estimate requests are temporarily unavailable.' });
    }
  });
  // Owner customer list with search, filters and paging (SSPMW-338). Employees are
  // refused by requireOwner above, before any customer data is read.
  api.get('/customers', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const query = parseCustomerListQuery(req.query);
    if (!query.ok) {
      res.status(400).json({ error: query.error });
      return;
    }
    if (!customers) {
      res.status(503).json({ error: 'Customers are temporarily unavailable.' });
      return;
    }
    try {
      const { page, pageSize, search, status, lastJobFrom, lastJobTo } = query;
      const result = await customers.listCustomers({
        page,
        pageSize,
        search,
        status,
        lastJobFrom,
        lastJobTo,
      });
      res.json({ ...result, page, pageSize });
    } catch {
      res.status(503).json({ error: 'Customers are temporarily unavailable.' });
    }
  });
  api.get('/staff', async (_req, res) => {
    res.set('Cache-Control', 'no-store');
    if (!staff) {
      res.status(503).json({ error: 'Staff list is temporarily unavailable.' });
      return;
    }
    try {
      res.json({ staff: await staff.listStaff() });
    } catch {
      res.status(503).json({ error: 'Staff list is temporarily unavailable.' });
    }
  });
  api.patch('/staff/:staffId', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const staffId = String(req.params.staffId);
    if (!UUID_PATTERN.test(staffId)) {
      res.status(400).json({ error: 'A valid staff ID is required.' });
      return;
    }
    const role = readStaffRoleBody(req.body);
    if (!role) {
      res.status(400).json({ error: 'Role must be either owner or employee.' });
      return;
    }
    if (!staff) {
      res.status(503).json({ error: 'Staff management is temporarily unavailable.' });
      return;
    }
    try {
      const result = await staff.changeRole(req.staff!.userId, staffId, role);
      if (result.outcome === 'updated') {
        res.json({ staff: { id: staffId, role: result.role } });
        return;
      }
      if (result.outcome === 'not_found') {
        res.status(404).json({ error: 'Staff account not found.' });
        return;
      }
      if (result.outcome === 'self_lockout') {
        res.status(409).json({ error: 'You cannot change your own role.' });
        return;
      }
      if (result.outcome === 'last_owner') {
        res.status(409).json({ error: 'The last active owner cannot be demoted.' });
        return;
      }
      if (result.outcome === 'forbidden') {
        res.status(403).json({ error: 'Active owner access required.' });
        return;
      }
      res.status(400).json({ error: 'Invalid staff role change.' });
    } catch {
      res.status(503).json({ error: 'Staff account change failed.' });
    }
  });
  api.delete('/staff/:staffId', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const staffId = String(req.params.staffId);
    if (!UUID_PATTERN.test(staffId)) {
      res.status(400).json({ error: 'A valid staff ID is required.' });
      return;
    }
    if (!staff) {
      res.status(503).json({ error: 'Staff management is temporarily unavailable.' });
      return;
    }
    try {
      const result = await staff.removeStaff(req.staff!.userId, staffId);
      if (result.outcome === 'removed') {
        res.json({ removed: true, revokedSessions: result.revokedSessions });
        return;
      }
      if (result.outcome === 'not_found') {
        res.status(404).json({ error: 'Staff account not found.' });
        return;
      }
      if (result.outcome === 'self_lockout') {
        res.status(409).json({ error: 'You cannot remove your own account.' });
        return;
      }
      if (result.outcome === 'last_owner') {
        res.status(409).json({ error: 'The last active owner cannot be removed.' });
        return;
      }
      if (result.outcome === 'forbidden') {
        res.status(403).json({ error: 'Active owner access required.' });
        return;
      }
      res.status(400).json({ error: 'Invalid staff removal request.' });
    } catch {
      res.status(503).json({ error: 'Staff account removal failed.' });
    }
  });
  // Add employee (SSPMW-271). requireOwner above refuses employees before the body is
  // read, and the body is checked here even though the dialog already checked it.
  api.post('/staff/invite', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const parsed = staffInviteSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Please check the invite details.',
        ...mapStaffInviteErrors(parsed.error),
      });
      return;
    }
    if (!staffInvite) {
      res.status(503).json({ error: 'Inviting staff is temporarily unavailable.' });
      return;
    }
    try {
      const result = await staffInvite.inviteStaff(parsed.data);
      if (result.outcome === 'already-exists') {
        res.status(409).json({
          error: 'An account with this email already exists.',
          fieldErrors: { email: 'An account with this email already exists.' },
        });
        return;
      }
      if (result.outcome === 'rate-limited') {
        res.status(429).json({
          error: 'Too many emails were sent in the last hour. Please try again later.',
        });
        return;
      }
      res.status(201).json({ staff: result.staff, resent: result.resent });
    } catch (error) {
      // Fixed messages only: never log the invited person's name or email.
      console.error('Staff invite failed', {
        reason: error instanceof Error ? error.message : 'unknown',
      });
      res.status(503).json({ error: 'The invite could not be sent. Please try again.' });
    }
  });
  // Add customer (SSPMW-363). The body is checked with the same schema as the form, and
  // the duplicate check runs here on the server, so neither can be skipped.
  api.post('/customers', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const parsed = newCustomerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Please check the customer details.',
        ...mapNewCustomerErrors(parsed.error),
      });
      return;
    }
    if (!createCustomerBackend) {
      res.status(503).json({ error: CUSTOMER_SAVE_FAILED_MESSAGE });
      return;
    }
    try {
      const result = await createCustomerBackend.createCustomer(parsed.data);
      if (result.outcome === 'duplicate') {
        res
          .status(409)
          .json({ error: CUSTOMER_EXISTS_MESSAGES[result.matchedBy], field: result.matchedBy });
        return;
      }
      res.status(201).json({ customer: result.customer });
    } catch (error) {
      // The backend's errors carry fixed messages with no customer details, so this is safe to log.
      console.error('Add customer failed', {
        reason: error instanceof Error ? error.message : 'unknown',
      });
      res.status(503).json({ error: CUSTOMER_SAVE_FAILED_MESSAGE });
    }
  });
  api.post('/inquiries/:inquiryId/accept', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const inquiryId = String(req.params.inquiryId);
    // Anything that is not a UUID can't be an inquiry, and would only make the database error.
    if (!UUID_PATTERN.test(inquiryId)) {
      res.status(404).json({ error: 'Estimate request not found.' });
      return;
    }
    if (!acceptBackend) {
      res.status(503).json({ error: 'Accepting requests is temporarily unavailable.' });
      return;
    }
    try {
      const result = await acceptBackend.acceptInquiry(inquiryId);
      if (result.outcome === 'not-found') {
        res.status(404).json({ error: 'Estimate request not found.' });
        return;
      }
      if (result.outcome === 'not-acceptable') {
        res.status(409).json({ error: 'This estimate request was already accepted or declined.' });
        return;
      }
      res.json({ job: result.job });
    } catch (error) {
      // The backend's errors carry fixed messages with no customer details, so this is safe to log.
      console.error('Accept inquiry failed', {
        inquiryId,
        reason: error instanceof Error ? error.message : 'unknown',
      });
      res.status(503).json({ error: 'The request could not be accepted. Please try again.' });
    }
  });
  // One estimate request with its photo ids (SSPMW-144). Read-only, so loading or
  // prefetching it never changes the status; the page marks it Reviewed with a POST.
  api.get('/inquiries/:inquiryId', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const id = String(req.params.inquiryId);
    if (!UUID_PATTERN.test(id)) {
      res.status(400).json({ error: 'Invalid estimate request id.' });
      return;
    }
    if (!inquiries) {
      res.status(503).json({ error: 'Estimate requests are temporarily unavailable.' });
      return;
    }
    try {
      const inquiry = await inquiries.getInquiry(id);
      if (!inquiry) {
        res.status(404).json({ error: 'Estimate request not found.' });
        return;
      }
      res.json(inquiry);
    } catch {
      res.status(503).json({ error: 'Estimate requests are temporarily unavailable.' });
    }
  });
  // Opening a New request marks it Reviewed. Other statuses are left as they are.
  api.post('/inquiries/:inquiryId/review', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const id = String(req.params.inquiryId);
    if (!UUID_PATTERN.test(id)) {
      res.status(400).json({ error: 'Invalid estimate request id.' });
      return;
    }
    if (!inquiries) {
      res.status(503).json({ error: 'Estimate requests are temporarily unavailable.' });
      return;
    }
    try {
      const status = await inquiries.markReviewed(id);
      if (status === null) {
        res.status(404).json({ error: 'Estimate request not found.' });
        return;
      }
      res.json({ status });
    } catch {
      res.status(503).json({ error: 'Could not update the estimate request. Please retry.' });
    }
  });
  // Declines a New or Reviewed request and, when the owner asks, emails the customer
  // (SSPMW-172). The decline is saved first; a failed email never undoes it, and the
  // answer says whether the customer was emailed. Declining again resends safely:
  // the email's idempotency key stops a second copy within 24 hours.
  api.post('/inquiries/:inquiryId/decline', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const id = String(req.params.inquiryId);
    if (!UUID_PATTERN.test(id)) {
      res.status(400).json({ error: 'Invalid estimate request id.' });
      return;
    }
    const body = readDeclineBody(req.body);
    if (!body) {
      res.status(400).json({ error: 'notifyCustomer must be true or false.' });
      return;
    }
    if (!inquiries) {
      res.status(503).json({ error: 'Estimate requests are temporarily unavailable.' });
      return;
    }
    let outcome;
    try {
      outcome = await inquiries.decline(id);
    } catch {
      res.status(503).json({ error: 'Could not decline the estimate request. Please retry.' });
      return;
    }
    if (outcome.result === 'not_found') {
      res.status(404).json({ error: 'Estimate request not found.' });
      return;
    }
    if (outcome.result === 'not_declinable') {
      res.status(409).json({
        error: 'This estimate request was accepted, so it cannot be declined.',
        status: outcome.status,
      });
      return;
    }
    const email: DeclineEmailOutcome = body.notifyCustomer
      ? await notifyCustomerOfDecline(declineEmail, outcome.inquiry)
      : 'skipped';
    res.json({ status: 'closed', email });
  });
  app.use('/api', api);
  app.use((_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });
  const handleError: ErrorRequestHandler = (err, _req, res, _next) => {
    void _next;
    const status =
      err.type === 'entity.parse.failed' ? 400 : err.type === 'entity.too.large' ? 413 : 500;
    res.status(status).json({
      error:
        status === 400
          ? 'Invalid JSON'
          : status === 413
            ? 'Request too large'
            : 'Internal server error',
    });
  };
  app.use(handleError);
  return app;
}
