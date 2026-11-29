import {
  CUSTOMER_JOB_PAGE_SIZE,
  CUSTOMER_NOTE_PAGE_SIZE,
  CUSTOMER_PROFILE_MAX_PAGE,
  isRepeatCustomer,
  type CustomerProfile,
  type CustomerProfileJob,
  type CustomerProfileNote,
  type CustomerProfilePage,
  type CustomerProfileQuery,
} from '@pmw/validation';

export type CustomerProfileResult =
  | { status: 'ok'; profile: CustomerProfile }
  | { status: 'unauthenticated' }
  | { status: 'no-access' }
  | { status: 'not-found' }
  | { status: 'error' };

const isText = (value: unknown): value is string => typeof value === 'string';
const isOptionalText = (value: unknown) => value === null || isText(value);
const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNote(value: unknown): value is CustomerProfileNote {
  return isRecord(value) && isText(value.id) && isText(value.body) && isText(value.createdAt);
}

function isJob(value: unknown): value is CustomerProfileJob {
  return (
    isRecord(value) &&
    isText(value.id) &&
    isText(value.jobNumber) &&
    isText(value.item) &&
    isOptionalText(value.jobType) &&
    isText(value.status) &&
    ['scheduled', 'in_progress', 'completed', 'cancelled'].includes(value.status) &&
    isOptionalText(value.scheduledDate) &&
    isOptionalText(value.completedDate) &&
    isText(value.createdAt)
  );
}

function isPage<T>(
  value: unknown,
  pageSize: number,
  check: (item: unknown) => item is T,
): value is CustomerProfilePage<T> {
  return (
    isRecord(value) &&
    isCount(value.total) &&
    isCount(value.page) &&
    value.page >= 1 &&
    value.page <= CUSTOMER_PROFILE_MAX_PAGE &&
    value.page <= Math.max(1, Math.ceil(value.total / pageSize)) &&
    value.pageSize === pageSize &&
    Array.isArray(value.items) &&
    value.items.length <= pageSize &&
    value.items.length <= value.total &&
    value.items.every(check)
  );
}

function isProfile(value: unknown): value is CustomerProfile {
  if (!isRecord(value) || !isRecord(value.stats)) return false;
  const { stats } = value;
  return (
    isText(value.id) &&
    isText(value.firstName) &&
    isText(value.lastName) &&
    isOptionalText(value.email) &&
    isOptionalText(value.phone) &&
    isOptionalText(value.address) &&
    isOptionalText(value.city) &&
    [null, 'email', 'phone', 'text'].includes(value.preferredContact as string | null) &&
    typeof value.textOk === 'boolean' &&
    isText(value.updatedAt) &&
    isOptionalText(value.nextFollowUpDate) &&
    isCount(stats.completedJobCount) &&
    stats.isRepeat === isRepeatCustomer(stats.completedJobCount) &&
    stats.repeatVisits === Math.max(0, stats.completedJobCount - 1) &&
    isOptionalText(stats.lastVisitDate) &&
    isPage(value.notes, CUSTOMER_NOTE_PAGE_SIZE, isNote) &&
    isPage(value.jobs, CUSTOMER_JOB_PAGE_SIZE, isJob)
  );
}

export async function fetchCustomerProfile(
  accessToken: string,
  id: string,
  query: CustomerProfileQuery,
  signal?: AbortSignal,
): Promise<CustomerProfileResult> {
  try {
    const params = new URLSearchParams({
      jobPage: String(query.jobPage),
      notesPage: String(query.notesPage),
    });
    const response = await fetch(`/api/customers/${encodeURIComponent(id)}?${params}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: 'no-store',
      signal,
    });
    if (response.status === 401) return { status: 'unauthenticated' };
    if (response.status === 403) return { status: 'no-access' };
    if (response.status === 404) return { status: 'not-found' };
    if (!response.ok) return { status: 'error' };
    const profile: unknown = await response.json();
    return isProfile(profile) && profile.id.toLowerCase() === id.toLowerCase()
      ? { status: 'ok', profile }
      : { status: 'error' };
  } catch {
    return { status: 'error' };
  }
}
