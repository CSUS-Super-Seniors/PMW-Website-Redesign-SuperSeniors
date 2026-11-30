/** Read-only customer profile contract (K2, SSPMW-350 / SSPMW-358). */
export const CUSTOMER_JOB_PAGE_SIZE = 3;
export const CUSTOMER_NOTE_PAGE_SIZE = 5;
export const CUSTOMER_PROFILE_MAX_PAGE = 100_000;

export interface CustomerProfileQuery {
  jobPage: number;
  notesPage: number;
}

export interface CustomerProfilePage<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface CustomerProfileNote {
  id: string;
  body: string;
  createdAt: string;
}

export interface CustomerProfileJob {
  id: string;
  jobNumber: string;
  item: string;
  jobType: string | null;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  scheduledDate: string | null;
  completedDate: string | null;
  createdAt: string;
}

export interface CustomerProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  preferredContact: 'email' | 'phone' | 'text' | null;
  textOk: boolean;
  updatedAt: string;
  nextFollowUpDate: string | null;
  stats: {
    /** K8's completed_job_count; also the profile's visit count / total visits. */
    completedJobCount: number;
    /** Completed visits after the first, never negative. */
    repeatVisits: number;
    isRepeat: boolean;
    /** Latest non-null completed_date among completed jobs only. */
    lastVisitDate: string | null;
  };
  notes: CustomerProfilePage<CustomerProfileNote>;
  jobs: CustomerProfilePage<CustomerProfileJob>;
}
