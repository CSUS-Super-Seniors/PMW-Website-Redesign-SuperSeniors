import 'dotenv/config';
import { loadConfig } from './config.js';
import { createAuthBackend, createSupabaseAdmin } from './supabase.js';
import { createApp } from './app.js';
import { createContactBackend } from './contact.js';
import { createAcceptInquiryBackend } from './acceptInquiry.js';
import { createCustomerBackend } from './createCustomer.js';
import { createCustomerProfileBackend } from './customerProfile.js';
import { createServiceAreaBackend } from './serviceArea.js';
import { createPublicHomeBackend } from './publicHome.js';
import { createEstimatePhotosBackend } from './estimatePhotos.js';
import { createInquiryBackend } from './inquiries.js';
import { createJobBackend } from './jobs.js';
import { createStaffBackend } from './staff.js';
import { createStaffInviteBackend } from './staffInvite.js';
import { createCustomerListBackend } from './customers.js';
import { warnIfOwnerNoticeUnavailable } from './ownerNoticeEmail.js';
import {
  createEstimateSubmissionBackend,
  createEstimateSubmitHandler,
} from './estimateSubmission.js';
import { createDeclineEmailFromConfig } from './declineEmail.js';
import { createJobCreateBackend } from './jobCreate.js';
import { createTestimonialsBackend } from './testimonials.js';
try {
  const config = loadConfig();
  warnIfOwnerNoticeUnavailable(config.ownerPortalOrigin);
  const supabase = createSupabaseAdmin(config);
  const contact = config.contactEmail
    ? createContactBackend(supabase, config.contactEmail)
    : undefined;
  if (!contact) {
    console.warn(
      'Contact messaging is unavailable: configure the contact email environment variables.',
    );
  }
  const photos = createEstimatePhotosBackend(supabase, config.supabaseServiceRoleKey);
  const serviceArea = createServiceAreaBackend(supabase);
  const server = createApp(config, createAuthBackend(config, supabase), contact, {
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
  }).listen(config.port, '0.0.0.0', () => {
    console.log(`API listening on port ${config.port}`);
  });
  server.on('error', () => {
    console.error('Unable to start API listener');
    process.exitCode = 1;
  });
  for (const signal of ['SIGTERM', 'SIGINT'] as const)
    process.on(signal, () => {
      server.close(() => process.exit(0));
    });
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Unable to start API');
  process.exitCode = 1;
}
