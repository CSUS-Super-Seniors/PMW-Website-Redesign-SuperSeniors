import { createEstimatePhotosBackend } from '../server/src/estimatePhotos.js';
import { createInquiryBackend } from '../server/src/inquiries.js';
import { createJobBackend } from '../server/src/jobs.js';
import { createApp } from '../server/src/app.js';
import { loadConfig } from '../server/src/config.js';
import { createContactBackend } from '../server/src/contact.js';
import { createTestimonialsBackend } from '../server/src/testimonials.js';
import { createServiceAreaBackend } from '../server/src/serviceArea.js';
import { createPublicHomeBackend } from '../server/src/publicHome.js';
import { createDeclineEmailFromConfig } from '../server/src/declineEmail.js';
import { createAuthBackend, createSupabaseAdmin } from '../server/src/supabase.js';
import { createAcceptInquiryBackend } from '../server/src/acceptInquiry.js';
import { createJobCreateBackend } from '../server/src/jobCreate.js';
import { createCustomerBackend } from '../server/src/createCustomer.js';
import { createCustomerProfileBackend } from '../server/src/customerProfile.js';
import { withVercelOrigins } from '../server/src/vercelOrigins.js';
import { createStaffBackend } from '../server/src/staff.js';
import { createStaffInviteBackend } from '../server/src/staffInvite.js';
import { createCustomerListBackend } from '../server/src/customers.js';
import { warnIfOwnerNoticeUnavailable } from '../server/src/ownerNoticeEmail.js';
import {
  createEstimateSubmissionBackend,
  createEstimateSubmitHandler,
} from '../server/src/estimateSubmission.js';

// Vercel puts one proxy in front of the function and sets X-Forwarded-For itself.
const config = withVercelOrigins(
  loadConfig({ ...process.env, TRUST_PROXY_HOPS: process.env.TRUST_PROXY_HOPS?.trim() || '1' }),
  process.env,
);
warnIfOwnerNoticeUnavailable(config.ownerPortalOrigin);
const supabase = createSupabaseAdmin(config);
const contact = config.contactEmail
  ? createContactBackend(supabase, config.contactEmail)
  : undefined;

const photos = createEstimatePhotosBackend(supabase, config.supabaseServiceRoleKey);
const serviceArea = createServiceAreaBackend(supabase);
const app = createApp(config, createAuthBackend(config, supabase), contact, {
  publicHome: createPublicHomeBackend(supabase),
  serviceArea,
  photos,
  inquiries: createInquiryBackend(supabase),
  acceptInquiry: createAcceptInquiryBackend(supabase),
  createCustomer: createCustomerBackend(supabase),
  customerProfile: createCustomerProfileBackend(supabase),
  estimateSubmit: createEstimateSubmitHandler(
    createEstimateSubmissionBackend(supabase, config.contactEmail, {
      ownerPortalOrigin: config.ownerPortalOrigin,
    }),
    photos,
  ),
  declineEmail: createDeclineEmailFromConfig(config),
  staff: createStaffBackend(supabase),
  staffInvite: createStaffInviteBackend(supabase, {
    ownerPortalOrigin: config.ownerPortalOrigin,
  }),
  customers: createCustomerListBackend(supabase),
  jobCreate: createJobCreateBackend(supabase),
  testimonials: createTestimonialsBackend(supabase),
  jobs: createJobBackend(supabase),
});

export default app;
