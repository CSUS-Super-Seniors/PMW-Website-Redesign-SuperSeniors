import { Link, useParams, useSearchParams } from 'react-router';
import {
  CUSTOMER_PROFILE_MAX_PAGE,
  type CustomerProfilePage as ProfilePage,
} from '@pmw/validation';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useAuth } from '../auth/AuthContext';
import { useCustomerProfile } from '../api/useCustomerProfile';
import { Badge, Button, ErrorBanner } from '../components/ui';
import { CUSTOMERS_PATH } from '../components/customers/customerRoutes';
import { formatJobDate, jobStatusBadgeVariants, jobStatusLabels } from '../lib/jobFormat';
import { formatProfileTimestamp } from '../lib/customerProfileFormat';
import NoPermissionPage from './NoPermissionPage';

const linkStyles =
  'rounded-sm text-walnut underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber';

function readPage(value: string | null) {
  return value && /^[1-9]\d{0,5}$/.test(value) && Number(value) <= CUSTOMER_PROFILE_MAX_PAGE
    ? Number(value)
    : 1;
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="type-caption text-neutral-600">{label}</dt>
      <dd className="type-body mt-1 whitespace-pre-wrap [overflow-wrap:anywhere]">{children}</dd>
    </div>
  );
}

function HistoryPages({
  result,
  label,
  noun,
  onPage,
  pending,
  headingId,
}: {
  result: ProfilePage<unknown>;
  label: string;
  noun: string;
  onPage: (page: number) => void;
  pending: boolean;
  headingId: string;
}) {
  const navigation = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const lastPage = Math.max(1, Math.ceil(result.total / result.pageSize));
  const showControls = pending || lastPage > 1;
  const setNavigation = useCallback(
    (element: HTMLElement | null) => {
      // Ref detachment runs before the focused controls leave the DOM.
      if (!element && navigation.current?.contains(document.activeElement)) {
        document.getElementById(headingId)?.focus({ preventScroll: true });
      }
      navigation.current = element;
    },
    [headingId],
  );
  useEffect(() => {
    const button = trigger.current;
    if (pending || !button) return;
    if (
      button.disabled &&
      (document.activeElement === button || document.activeElement === document.body)
    ) {
      const available =
        navigation.current?.querySelector<HTMLButtonElement>('button:not(:disabled)');
      (available ?? navigation.current ?? document.getElementById(headingId))?.focus({
        preventScroll: true,
      });
    }
    trigger.current = null;
  }, [pending, result.page, result.total, headingId]);
  const first = result.total === 0 ? 0 : (result.page - 1) * result.pageSize + 1;
  const last = Math.min(result.page * result.pageSize, result.total);
  return (
    <div className="mt-4 space-y-3">
      {showControls && (
        <nav
          ref={setNavigation}
          tabIndex={-1}
          aria-label={label}
          className="flex flex-wrap justify-end gap-3"
        >
          <Button
            variant="outline"
            disabled={result.page === 1}
            aria-disabled={pending || result.page === 1}
            onClick={(event) => {
              if (pending) return;
              trigger.current = event.currentTarget;
              onPage(result.page - 1);
            }}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            disabled={result.page === lastPage}
            aria-disabled={pending || result.page === lastPage}
            onClick={(event) => {
              if (pending) return;
              trigger.current = event.currentTarget;
              onPage(result.page + 1);
            }}
          >
            Next
          </Button>
        </nav>
      )}
      {result.total > 0 && (
        <p className="type-body-sm text-right text-neutral-600" aria-live="polite">
          Showing {first} to {last} of {result.total} {noun}
          {result.total === 1 ? '' : 's'}
        </p>
      )}
    </div>
  );
}

export default function CustomerProfilePage() {
  const { customerId = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const jobPage = readPage(params.get('jobPage'));
  const notesPage = readPage(params.get('notesPage'));
  const { state, retry, pending, fresh, pagingError } = useCustomerProfile(customerId, {
    jobPage,
    notesPage,
  });
  const pagingLock = useRef(false);
  const notesSection = useRef<HTMLElement>(null);
  const jobsSection = useRef<HTMLElement>(null);
  const { signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState(false);

  useEffect(() => {
    const notes = notesSection.current;
    const jobs = jobsSection.current;
    const clearHeight = () => {
      if (notes) notes.style.minHeight = '';
      if (jobs) jobs.style.minHeight = '';
    };
    if (!pending) {
      pagingLock.current = false;
      clearHeight();
    }
    if (pending) return clearHeight;
  }, [pending]);

  useEffect(() => {
    if (!fresh || state.status !== 'ok') return;
    const next = new URLSearchParams(params);
    for (const [key, page, requested] of [
      ['jobPage', state.profile.jobs.page, jobPage],
      ['notesPage', state.profile.notes.page, notesPage],
    ] as const) {
      if (page === requested) continue;
      if (page === 1) next.delete(key);
      else next.set(key, String(page));
    }
    if (next.toString() !== params.toString())
      setParams(next, { replace: true, preventScrollReset: true });
  }, [fresh, state, params, setParams, jobPage, notesPage]);

  async function logInAgain() {
    if (signingOut) return;
    setSigningOut(true);
    setSignOutError(false);
    // Use AuthProvider's existing sign-out flow before entering StaffLoginRoute,
    // which would otherwise redirect a rejected but still-present session back.
    try {
      const result = await signOut();
      // RequireAuth preserves the full profile URL as the login return location.
      if (result !== 'success') {
        setSignOutError(true);
        setSigningOut(false);
      }
    } catch {
      setSignOutError(true);
      setSigningOut(false);
    }
  }

  function showPage(key: 'jobPage' | 'notesPage', page: number) {
    if (pending || pagingLock.current) return;
    const next = new URLSearchParams(params);
    if (page === 1) next.delete(key);
    else next.set(key, String(page));
    if (next.toString() === params.toString()) {
      if (pagingError) retry();
      return;
    }
    pagingLock.current = true;
    const section = key === 'jobPage' ? jobsSection.current : notesSection.current;
    if (section) section.style.minHeight = `${section.getBoundingClientRect().height}px`;
    setParams(next, { preventScrollReset: true });
  }

  function retrySection(section: HTMLElement | null) {
    section?.querySelector('h2')?.focus({ preventScroll: true });
    retry();
  }

  const backLink = (
    <Link to={CUSTOMERS_PATH} className={`type-body-sm ${linkStyles}`}>
      ← All customers
    </Link>
  );
  if (state.status === 'no-access') return <NoPermissionPage />;

  if (state.status !== 'ok') {
    return (
      <main className="w-full px-4 py-6 md:px-8">
        {backLink}
        <h1 className="type-h3 mt-5">Customer profile</h1>
        {state.status === 'loading' ? (
          <p role="status" className="type-body mt-4 text-neutral-600">
            Loading customer profile…
          </p>
        ) : state.status === 'not-found' ? (
          <section className="mt-6 rounded-lg border border-neutral-300 bg-white p-6 text-center">
            <h2 className="type-h4">Customer not found</h2>
            <p className="type-body mt-2 text-neutral-600">
              This customer is unavailable or has been deleted.
            </p>
          </section>
        ) : (
          <div className="mt-6 space-y-4">
            <ErrorBanner
              title="We could not load this customer profile"
              message={
                state.status === 'unauthenticated'
                  ? 'Your session is no longer valid. Please log in again.'
                  : 'Check your connection and try again.'
              }
            />
            {state.status === 'unauthenticated' ? (
              <Button variant="outline" disabled={signingOut} onClick={logInAgain}>
                Log in again
              </Button>
            ) : (
              <Button variant="outline" onClick={retry}>
                Try again
              </Button>
            )}
            {signOutError && <p role="alert">We could not log you out. Please try again.</p>}
          </div>
        )}
      </main>
    );
  }

  const { profile } = state;
  const name = `${profile.firstName} ${profile.lastName}`.trim();
  const completed = profile.stats.completedJobCount;
  const card = 'min-w-0 rounded-lg border border-neutral-300 bg-white p-5';
  return (
    <main className="w-full px-4 py-6 md:px-8">
      {backLink}
      <div className="mt-4 flex flex-col items-start justify-between gap-4 md:flex-row">
        <div className="w-full min-w-0 md:flex-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="type-h3 [overflow-wrap:anywhere]">{name}</h1>
            <Badge variant={profile.stats.isRepeat ? 'success' : 'info'}>
              {profile.stats.isRepeat ? 'Repeat customer' : 'New customer'}
            </Badge>
          </div>
          <p className="type-body mt-2 text-neutral-600">
            Contact information, notes, and complete job history.
          </p>
        </div>
        <div className="space-y-2">
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" disabled aria-describedby="profile-actions-help">
              Edit profile
            </Button>
            <Button variant="secondary" disabled aria-describedby="profile-actions-help">
              Add note
            </Button>
          </div>
          <p id="profile-actions-help" className="type-caption text-neutral-600">
            Editing and adding notes are coming soon.
          </p>
        </div>
      </div>

      <div className="mt-6 grid min-w-0 gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="contents xl:block xl:min-w-0 xl:space-y-6">
          <section aria-labelledby="profile-contact" className={`${card} order-1`}>
            <h2 id="profile-contact" className="type-label">
              Contact information
            </h2>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              <Detail label="Phone">{profile.phone || 'Not provided'}</Detail>
              <Detail label="Email">{profile.email || 'Not provided'}</Detail>
              <Detail label="Street address">{profile.address || 'Not provided'}</Detail>
              <Detail label="City">{profile.city || 'Not provided'}</Detail>
              <Detail label="Preferred contact">
                {profile.preferredContact
                  ? { email: 'Email', phone: 'Phone', text: 'Text' }[profile.preferredContact]
                  : 'Not specified'}
              </Detail>
              <Detail label="Text messages allowed">{profile.textOk ? 'Yes' : 'No'}</Detail>
              <Detail label="Last updated">
                {formatProfileTimestamp(profile.updatedAt) || 'Not provided'}
              </Detail>
            </dl>
          </section>

          <section
            ref={notesSection}
            aria-labelledby="profile-notes"
            aria-busy={pending && notesPage !== profile.notes.page}
            className={`${card} order-3`}
          >
            <h2 id="profile-notes" tabIndex={-1} className="type-label">
              Customer notes
            </h2>
            {pending && notesPage !== profile.notes.page && <p role="status">Loading notes…</p>}
            {pagingError && notesPage !== profile.notes.page && (
              <div role="alert">
                <p>We could not load these notes.</p>
                <Button onClick={() => retrySection(notesSection.current)}>Retry notes</Button>
              </div>
            )}
            {profile.notes.total === 0 ? (
              <p className="type-body mt-4 text-neutral-600">No notes yet.</p>
            ) : (
              <ol className="mt-4 space-y-3">
                {profile.notes.items.map((note) => (
                  <li key={note.id} className="rounded-md bg-neutral-50 p-3">
                    <time className="type-caption text-neutral-600" dateTime={note.createdAt}>
                      {formatProfileTimestamp(note.createdAt)}
                    </time>
                    <p className="type-body mt-1 whitespace-pre-wrap [overflow-wrap:anywhere]">
                      {note.body}
                    </p>
                  </li>
                ))}
              </ol>
            )}
            <HistoryPages
              result={profile.notes}
              label="Customer notes pages"
              noun="note"
              pending={pending}
              headingId="profile-notes"
              onPage={(page) => showPage('notesPage', page)}
            />
          </section>
        </div>

        <div className="contents xl:block xl:min-w-0 xl:space-y-6">
          <section aria-labelledby="profile-visits" className={`${card} order-2`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="profile-visits" className="type-label">
                Visit count
              </h2>
              <Badge>
                {completed} {completed === 1 ? 'visit' : 'visits'}
              </Badge>
            </div>
            <dl className="mt-4 space-y-3">
              {[
                ['Total visits', completed],
                ['Repeat visits', profile.stats.repeatVisits],
                [
                  'Last visit',
                  formatJobDate(profile.stats.lastVisitDate) ||
                    (completed ? 'Date not recorded' : 'No completed visits'),
                ],
                ['Next follow-up', formatJobDate(profile.nextFollowUpDate) || 'Not scheduled'],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-wrap justify-between gap-x-4 gap-y-1">
                  <dt className="type-caption text-neutral-600">{label}</dt>
                  <dd className="type-body-sm">{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section
            ref={jobsSection}
            aria-labelledby="profile-jobs"
            aria-busy={pending && jobPage !== profile.jobs.page}
            className={`${card} order-4`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="profile-jobs" tabIndex={-1} className="type-label">
                Complete job history
              </h2>
              <Badge>
                {profile.jobs.total} {profile.jobs.total === 1 ? 'job' : 'jobs'}
              </Badge>
            </div>
            {pending && jobPage !== profile.jobs.page && <p role="status">Loading jobs…</p>}
            {pagingError && jobPage !== profile.jobs.page && (
              <div role="alert">
                <p>We could not load these jobs.</p>
                <Button onClick={() => retrySection(jobsSection.current)}>Retry jobs</Button>
              </div>
            )}
            {profile.jobs.total === 0 ? (
              <p className="type-body mt-4 text-neutral-600">No jobs yet.</p>
            ) : (
              <table className="mt-5 w-full table-fixed text-left">
                <caption className="sr-only">Jobs, newest created first</caption>
                <thead className="type-body-sm bg-neutral-50 text-neutral-600">
                  <tr>
                    <th scope="col" className="w-[30%] px-2 py-3 font-medium">
                      Date
                    </th>
                    <th scope="col" className="px-2 py-3 font-medium">
                      Service
                    </th>
                    <th scope="col" className="w-28 px-2 py-3 font-medium">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="type-body-sm">
                  {profile.jobs.items.map((job) => (
                    <tr key={job.id} className="align-top">
                      <td className="px-2 py-3 [overflow-wrap:anywhere]">
                        {job.completedDate || job.scheduledDate
                          ? formatJobDate(job.completedDate || job.scheduledDate)
                          : formatProfileTimestamp(job.createdAt)}
                      </td>
                      <td className="px-2 py-3 [overflow-wrap:anywhere]">
                        <Link
                          to={`/portal/jobs/${encodeURIComponent(job.id)}`}
                          className={linkStyles}
                          aria-label={`${job.jobType || job.item}: ${job.jobNumber}, ${job.item}`}
                        >
                          {job.jobType || job.item}
                        </Link>
                        <span className="type-caption mt-1 block text-neutral-600">
                          {job.jobNumber}
                        </span>
                      </td>
                      <td className="px-2 py-3">
                        <Badge
                          className="max-w-full whitespace-normal break-normal"
                          variant={jobStatusBadgeVariants[job.status]}
                        >
                          {jobStatusLabels[job.status]}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <HistoryPages
              result={profile.jobs}
              label="Job history pages"
              noun="job"
              pending={pending}
              headingId="profile-jobs"
              onPage={(page) => showPage('jobPage', page)}
            />
          </section>
        </div>
      </div>
    </main>
  );
}
