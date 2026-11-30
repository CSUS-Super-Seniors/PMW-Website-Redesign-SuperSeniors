import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Session } from '@supabase/supabase-js';
import type { CustomerProfile } from '@pmw/validation';
import {
  Link,
  MemoryRouter,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useNavigationType,
} from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthContext, type AuthContextValue } from '../auth/AuthContext';
import RequireRole from '../auth/RequireRole';
import CustomerProfilePage from './CustomerProfilePage';

const ID = '5eed0001-0000-4000-8000-000000000001';
const OTHER_ID = '5eed0001-0000-4000-8000-000000000007';
const session = { access_token: 'owner-token', user: { id: 'owner-1' } } as Session;
const auth: AuthContextValue = {
  session,
  loading: false,
  signOutFailed: false,
  signIn: async () => 'wrong-credentials',
  signOut: async () => 'success',
};

function sampleProfile(): CustomerProfile {
  return {
    id: ID,
    firstName: 'Margaret',
    lastName: 'Lewis',
    email: 'margaret.lewis@email.com',
    phone: '(916) 555-0142',
    address: '4821 Fair Oaks Blvd',
    city: 'Carmichael',
    preferredContact: 'email',
    textOk: true,
    updatedAt: '2026-09-24T16:00:00Z',
    nextFollowUpDate: '2026-10-15',
    stats: { completedJobCount: 2, repeatVisits: 1, isRepeat: true, lastVisitDate: '2026-09-24' },
    notes: {
      items: [
        {
          id: 'note-1',
          body: 'Prefers weekday visits.\nCall before arriving.',
          createdAt: '2026-09-24T16:00:00Z',
        },
      ],
      total: 1,
      page: 1,
      pageSize: 5,
    },
    jobs: {
      items: [
        {
          id: 'job-1',
          jobNumber: 'J-1001',
          item: 'Dining chair',
          jobType: 'Chair repair',
          status: 'completed',
          completedDate: '2026-09-24',
          scheduledDate: null,
          createdAt: '2026-09-01T16:00:00Z',
        },
        {
          id: 'job-2',
          jobNumber: 'J-1002',
          item: 'Oak table',
          jobType: 'Table refinish',
          status: 'completed',
          completedDate: '2026-08-30',
          scheduledDate: null,
          createdAt: '2026-08-01T16:00:00Z',
        },
        {
          id: 'job-3',
          jobNumber: 'J-1003',
          item: 'Cedar chest',
          jobType: null,
          status: 'scheduled',
          completedDate: null,
          scheduledDate: '2026-12-01',
          createdAt: '2026-07-01T16:00:00Z',
        },
      ],
      total: 3,
      page: 1,
      pageSize: 3,
    },
  };
}

function LocationProbe() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const navigate = useNavigate();
  return (
    <>
      <button onClick={() => navigate(-1)}>History back</button>
      <output aria-label="Current location">
        {location.search} {navigationType}
      </output>
    </>
  );
}

function pageTree(path = `/portal/customers/${ID}`, value = auth) {
  return (
    <AuthContext.Provider value={value}>
      <MemoryRouter initialEntries={[path]}>
        <LocationProbe />
        <Routes>
          <Route element={<RequireRole allowed={['owner']} />}>
            <Route
              path="/portal/customers/:customerId"
              element={
                <>
                  <CustomerProfilePage />
                  <Link to={`/portal/customers/${OTHER_ID}`}>Other customer</Link>
                </>
              }
            />
          </Route>
          <Route path="/portal/customers" element={<p>Customer list</p>} />
          <Route path="/portal/jobs/:jobId" element={<p>Job destination</p>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

function renderPage(path = `/portal/customers/${ID}`) {
  return render(pageTree(path));
}

function fakeServer(
  answer: (url: string) => Response | Promise<Response> = () => Response.json(sampleProfile()),
  role = 'owner',
) {
  const fetchMock = vi.fn(async (url: string) =>
    url === '/api/me' ? Response.json({ role }) : answer(url),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function region(name: string) {
  return within(screen.getByRole('region', { name }));
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Customer profile', () => {
  it.each(['notes', 'jobs'] as const)(
    'keeps Retry %s focus on the persistent heading pending and settled',
    async (section) => {
      const profile = sampleProfile();
      profile.notes.total = 6;
      profile.jobs.total = 4;
      const key = section === 'jobs' ? 'jobPage' : 'notesPage';
      const label = section === 'jobs' ? 'Complete job history' : 'Customer notes';
      const navLabel = section === 'jobs' ? 'Job history pages' : 'Customer notes pages';
      let resolvePage!: (response: Response) => void;
      fakeServer((url) =>
        url.includes(`${key}=2`)
          ? new Promise((resolve) => {
              resolvePage = resolve;
            })
          : Response.json(profile),
      );
      renderPage();
      const heading = await screen.findByRole('heading', { name: label });
      const focus = vi.spyOn(heading, 'focus');
      fireEvent.click(
        within(screen.getByRole('navigation', { name: navLabel })).getByRole('button', {
          name: 'Next',
        }),
      );
      await screen.findByText(`Loading ${section}…`);
      await act(async () => resolvePage(Response.json({}, { status: 503 })));
      const retry = await screen.findByRole('button', { name: `Retry ${section}` });
      retry.focus();
      await userEvent.keyboard('{Enter}');
      await screen.findByText(`Loading ${section}…`);
      expect(heading).toHaveFocus();
      expect(focus).toHaveBeenCalledWith({ preventScroll: true });
      profile[section].page = 2;
      await act(async () => resolvePage(Response.json(profile)));
      await waitFor(() =>
        expect(screen.queryByText(`Loading ${section}…`)).not.toBeInTheDocument(),
      );
      expect(heading).toHaveFocus();
    },
  );

  it('retries repeated Next after a failed jobs page without duplicate history or a stuck cross-section lock', async () => {
    const profile = sampleProfile();
    profile.jobs.total = 4;
    profile.notes.total = 6;
    let resolvePage!: (response: Response) => void;
    const fetchMock = fakeServer((url) => {
      const query = new URL(url, 'http://localhost').searchParams;
      if (query.get('jobPage') === '2' && query.get('notesPage') !== '2')
        return new Promise((resolve) => {
          resolvePage = resolve;
        });
      const response = sampleProfile();
      response.jobs.total = 4;
      response.notes.total = 6;
      response.jobs.page = Number(query.get('jobPage') ?? 1);
      response.notes.page = Number(query.get('notesPage') ?? 1);
      return Response.json(response);
    });
    renderPage();
    await screen.findByRole('heading', { name: 'Margaret Lewis' });
    const next = within(screen.getByRole('navigation', { name: 'Job history pages' })).getByRole(
      'button',
      { name: 'Next' },
    );
    fireEvent.click(next);
    await screen.findByText('Loading jobs…');
    await act(async () => resolvePage(Response.json({}, { status: 503 })));
    await screen.findByRole('button', { name: 'Retry jobs' });
    expect(screen.getByText('Showing 1 to 3 of 4 jobs')).toBeInTheDocument();
    const before = fetchMock.mock.calls.length;
    fireEvent.click(next);
    await screen.findByText('Loading jobs…');
    expect(fetchMock).toHaveBeenCalledTimes(before + 1);
    const pageTwo = {
      ...profile,
      jobs: { ...profile.jobs, page: 2, items: [profile.jobs.items[0]] },
    };
    await act(async () => resolvePage(Response.json(pageTwo)));
    await screen.findByText('Showing 4 to 4 of 4 jobs');
    fireEvent.click(
      within(screen.getByRole('navigation', { name: 'Customer notes pages' })).getByRole('button', {
        name: 'Next',
      }),
    );
    await screen.findByText('Showing 6 to 6 of 6 notes');
    fireEvent.click(screen.getByRole('button', { name: 'History back' }));
    await waitFor(() =>
      expect(screen.getByLabelText('Current location')).toHaveTextContent('?jobPage=2 POP'),
    );
    await screen.findByText('Loading notes…');
    await act(async () => resolvePage(Response.json(pageTwo)));
    fireEvent.click(screen.getByRole('button', { name: 'History back' }));
    await waitFor(() => expect(screen.getByLabelText('Current location').textContent).toBe(' POP'));
    await screen.findByText('Showing 1 to 3 of 4 jobs');
  });

  it.each(['notes', 'jobs'] as const)(
    'clears temporary %s height on success, failure and unmount, and focuses the heading when controls disappear',
    async (section) => {
      const profile = sampleProfile();
      profile[section].total = section === 'jobs' ? 4 : 6;
      const key = section === 'jobs' ? 'jobPage' : 'notesPage';
      const label = section === 'jobs' ? 'Complete job history' : 'Customer notes';
      const navLabel = section === 'jobs' ? 'Job history pages' : 'Customer notes pages';
      let resolvePage!: (response: Response) => void;
      fakeServer((url) =>
        url.includes(`${key}=2`)
          ? new Promise((resolve) => {
              resolvePage = resolve;
            })
          : Response.json(profile),
      );
      const view = renderPage();
      const heading = await screen.findByRole('heading', { name: label });
      const card = screen.getByRole('region', { name: label });
      vi.spyOn(card, 'getBoundingClientRect').mockReturnValue({ height: 600 } as DOMRect);
      const next = within(screen.getByRole('navigation', { name: navLabel })).getByRole('button', {
        name: 'Next',
      });
      next.focus();
      await userEvent.keyboard('{Enter}');
      await screen.findByText(`Loading ${section}…`);
      expect(card.style.minHeight).toBe('600px');
      await act(async () => resolvePage(Response.json({}, { status: 503 })));
      await screen.findByRole('button', { name: `Retry ${section}` });
      expect(card.style.minHeight).toBe('');
      // Return to the displayed page, then request page 2 again.
      fireEvent.click(screen.getByRole('button', { name: 'History back' }));
      await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
      next.focus();
      await userEvent.keyboard('{Enter}');
      await screen.findByText(`Loading ${section}…`);
      expect(card.style.minHeight).toBe('600px');
      const shorter = sampleProfile();
      Object.assign(profile, shorter);
      await act(async () => resolvePage(Response.json(shorter)));
      await waitFor(() =>
        expect(screen.queryByRole('navigation', { name: navLabel })).not.toBeInTheDocument(),
      );
      expect(card.style.minHeight).toBe('');
      expect(heading).toHaveFocus();
      view.unmount();
      expect(card.style.minHeight).toBe('');
    },
  );

  it('clears the pending section height during unmount', async () => {
    const profile = sampleProfile();
    profile.jobs.total = 4;
    fakeServer((url) =>
      url.includes('jobPage=2') ? new Promise<Response>(() => {}) : Response.json(profile),
    );
    const view = renderPage();
    await screen.findByRole('heading', { name: 'Margaret Lewis' });
    const card = screen.getByRole('region', { name: 'Complete job history' });
    vi.spyOn(card, 'getBoundingClientRect').mockReturnValue({ height: 500 } as DOMRect);
    fireEvent.click(
      within(screen.getByRole('navigation', { name: 'Job history pages' })).getByRole('button', {
        name: 'Next',
      }),
    );
    await screen.findByText('Loading jobs…');
    expect(card.style.minHeight).toBe('500px');
    view.unmount();
    expect(card.style.minHeight).toBe('');
  });

  it('keeps keyboard focus on Next when the requested notes page is not the last page', async () => {
    const profile = sampleProfile();
    profile.notes.total = 11;
    let resolvePage!: (response: Response) => void;
    fakeServer((url) =>
      url.includes('notesPage=2')
        ? new Promise((resolve) => {
            resolvePage = resolve;
          })
        : Response.json(profile),
    );
    renderPage();
    await screen.findByRole('heading', { name: 'Margaret Lewis' });
    const next = within(screen.getByRole('navigation', { name: 'Customer notes pages' })).getByRole(
      'button',
      { name: 'Next' },
    );
    next.focus();
    await userEvent.keyboard('{Enter}');
    await screen.findByText('Loading notes…');
    expect(next).toHaveFocus();
    profile.notes.page = 2;
    await act(async () => resolvePage(Response.json(profile)));
    expect(await screen.findByText('Showing 6 to 10 of 11 notes')).toBeInTheDocument();
    expect(next).toHaveFocus();
    expect(next).not.toBeDisabled();
  });

  it('keeps profile, controls and keyboard focus while paging, blocks duplicates and restores final-page focus', async () => {
    const first = sampleProfile();
    first.jobs.total = 4;
    let resolvePage!: (response: Response) => void;
    const fetchMock = fakeServer((url) =>
      url.includes('jobPage=2')
        ? new Promise((resolve) => {
            resolvePage = resolve;
          })
        : Response.json(first),
    );
    renderPage();
    const heading = await screen.findByRole('heading', { name: 'Margaret Lewis' });
    const navigation = screen.getByRole('navigation', { name: 'Job history pages' });
    const next = within(navigation).getByRole('button', { name: 'Next' });
    const user = userEvent.setup();
    next.focus();
    await user.keyboard('{Enter}');
    expect(await screen.findByText('Loading jobs…')).toBeInTheDocument();
    expect(heading).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Job history pages' })).toBe(navigation);
    expect(next).toHaveFocus();
    expect(screen.getByLabelText('Current location')).toHaveTextContent('?jobPage=2 PUSH');
    expect(next).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('region', { name: 'Complete job history' })).toHaveAttribute(
      'aria-busy',
      'true',
    );
    expect(region('Visit count').getByText('2 visits')).toBeInTheDocument();
    await user.keyboard('{Enter}{Enter}');
    expect(fetchMock.mock.calls.filter(([url]) => url.includes('jobPage=2'))).toHaveLength(1);
    const last = sampleProfile();
    last.jobs = { ...last.jobs, total: 4, page: 2, items: [last.jobs.items[0]] };
    await act(async () => resolvePage(Response.json(last)));
    await waitFor(() =>
      expect(within(navigation).getByRole('button', { name: 'Previous' })).toHaveFocus(),
    );
    expect(next).toBeDisabled();
    expect(screen.getByRole('heading', { name: 'Margaret Lewis' })).toBe(heading);
    expect(screen.getByText('Showing 4 to 4 of 4 jobs')).toBeInTheDocument();
  });

  it('keeps notes and contact visible on paging failure and offers a delayed retry', async () => {
    const first = sampleProfile();
    first.notes.total = 6;
    let resolvePage!: (response: Response) => void;
    fakeServer((url) =>
      url.includes('notesPage=2')
        ? new Promise((resolve) => {
            resolvePage = resolve;
          })
        : Response.json(first),
    );
    renderPage();
    await screen.findByRole('heading', { name: 'Margaret Lewis' });
    fireEvent.click(
      within(screen.getByRole('navigation', { name: 'Customer notes pages' })).getByRole('button', {
        name: 'Next',
      }),
    );
    expect(await screen.findByText('Loading notes…')).toBeInTheDocument();
    await act(async () => resolvePage(Response.json({}, { status: 503 })));
    expect(await screen.findByText('We could not load these notes.')).toBeInTheDocument();
    expect(screen.getByText(/Prefers weekday visits/)).toBeInTheDocument();
    expect(region('Contact information').getByText('4821 Fair Oaks Blvd')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Retry notes' }));
    await screen.findByText('Loading notes…');
    const last = sampleProfile();
    last.notes = {
      ...last.notes,
      total: 6,
      page: 2,
      items: [{ ...last.notes.items[0], body: 'Older note' }],
    };
    await act(async () => resolvePage(Response.json(last)));
    expect(await screen.findByText('Older note')).toBeInTheDocument();
  });

  it('same-user token refresh does not refetch/blank and the next page uses the latest token', async () => {
    const profile = sampleProfile();
    profile.jobs.total = 4;
    const fetchMock = vi.fn(async (url: string, _init?: RequestInit) => {
      void _init;
      if (url === '/api/me') return Response.json({ role: 'owner' });
      if (url.includes('jobPage=2')) {
        return Response.json({
          ...profile,
          jobs: { ...profile.jobs, page: 2, items: [profile.jobs.items[0]] },
        });
      }
      return Response.json(profile);
    });
    vi.stubGlobal('fetch', fetchMock);
    const view = render(pageTree());
    const heading = await screen.findByRole('heading', { name: 'Margaret Lewis' });
    const count = fetchMock.mock.calls.length;
    view.rerender(
      pageTree(undefined, { ...auth, session: { ...session, access_token: 'refreshed-token' } }),
    );
    expect(screen.getByRole('heading', { name: 'Margaret Lewis' })).toBe(heading);
    expect(fetchMock).toHaveBeenCalledTimes(count);
    fireEvent.click(
      within(screen.getByRole('navigation', { name: 'Job history pages' })).getByRole('button', {
        name: 'Next',
      }),
    );
    await screen.findByText('Showing 4 to 4 of 4 jobs');
    expect(fetchMock).toHaveBeenCalledTimes(count + 1);
    expect(fetchMock.mock.calls.at(-1)?.[1]?.headers).toEqual({
      Authorization: 'Bearer refreshed-token',
    });
  });

  it('never exposes a loaded customer while a different customer loads', async () => {
    let resolveOther!: (response: Response) => void;
    fakeServer((url) =>
      url.includes(OTHER_ID)
        ? new Promise((resolve) => {
            resolveOther = resolve;
          })
        : Response.json(sampleProfile()),
    );
    renderPage();
    await screen.findByRole('heading', { name: 'Margaret Lewis' });
    fireEvent.click(screen.getByRole('link', { name: 'Other customer' }));
    await screen.findByText('Loading customer profile…');
    expect(screen.queryByText('margaret.lewis@email.com')).not.toBeInTheDocument();
    const other = { ...sampleProfile(), id: OTHER_ID, firstName: 'Carol', lastName: 'Smith' };
    await act(async () => resolveOther(Response.json(other)));
    expect(await screen.findByRole('heading', { name: 'Carol Smith' })).toBeInTheDocument();
  });

  it('never exposes previous-account data and ignores its delayed paging response', async () => {
    const profile = sampleProfile();
    profile.jobs.total = 4;
    let resolveOld!: (response: Response) => void;
    let resolveNew!: (response: Response) => void;
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init?: RequestInit) => {
        if (url === '/api/me') return Response.json({ role: 'owner' });
        if ((init?.headers as Record<string, string>).Authorization === 'Bearer account-two')
          return new Promise<Response>((resolve) => {
            resolveNew = resolve;
          });
        if (url.includes('jobPage=2'))
          return new Promise<Response>((resolve) => {
            resolveOld = resolve;
          });
        return Response.json(profile);
      }),
    );
    const view = render(pageTree());
    await screen.findByRole('heading', { name: 'Margaret Lewis' });
    fireEvent.click(
      within(screen.getByRole('navigation', { name: 'Job history pages' })).getByRole('button', {
        name: 'Next',
      }),
    );
    await screen.findByText('Loading jobs…');
    view.rerender(
      pageTree(undefined, {
        ...auth,
        session: {
          ...session,
          access_token: 'account-two',
          user: { ...session.user, id: 'owner-2' },
        },
      }),
    );
    await screen.findByText('Loading customer profile…');
    expect(screen.queryByText('margaret.lewis@email.com')).not.toBeInTheDocument();
    await act(async () => resolveOld(Response.json(profile)));
    expect(screen.queryByRole('heading', { name: 'Margaret Lewis' })).not.toBeInTheDocument();
    await act(async () => resolveNew(Response.json({}, { status: 403 })));
    expect(
      await screen.findByRole('heading', { name: 'You do not have access to this page' }),
    ).toBeInTheDocument();
  });

  it.each([401, 403, 404])(
    'does not conceal paging refusal %i behind retained data',
    async (status) => {
      const profile = sampleProfile();
      profile.jobs.total = 4;
      let resolvePage!: (response: Response) => void;
      fakeServer((url) =>
        url.includes('jobPage=2')
          ? new Promise((resolve) => {
              resolvePage = resolve;
            })
          : Response.json(profile),
      );
      renderPage();
      await screen.findByRole('heading', { name: 'Margaret Lewis' });
      fireEvent.click(
        within(screen.getByRole('navigation', { name: 'Job history pages' })).getByRole('button', {
          name: 'Next',
        }),
      );
      await screen.findByText('Loading jobs…');
      await act(async () => resolvePage(Response.json({}, { status })));
      expect(screen.queryByText('margaret.lewis@email.com')).not.toBeInTheDocument();
      if (status === 401)
        expect(screen.getByRole('button', { name: 'Log in again' })).toBeInTheDocument();
      else
        expect(
          screen.getByRole('heading', {
            name: status === 403 ? 'You do not have access to this page' : 'Customer not found',
          }),
        ).toBeInTheDocument();
    },
  );

  it('canonicalizes clamped pages with replace only after the fresh response', async () => {
    let resolvePage!: (response: Response) => void;
    fakeServer(
      () =>
        new Promise((resolve) => {
          resolvePage = resolve;
        }),
    );
    renderPage(`/portal/customers/${ID}?jobPage=99&notesPage=99&keep=yes`);
    await screen.findByText('Loading customer profile…');
    expect(screen.getByLabelText('Current location')).toHaveTextContent(
      'jobPage=99&notesPage=99&keep=yes POP',
    );
    await act(async () => resolvePage(Response.json(sampleProfile())));
    await waitFor(() =>
      expect(screen.getByLabelText('Current location')).toHaveTextContent('?keep=yes REPLACE'),
    );
  });

  it('uses singular totals and accepts uppercase customer URLs', async () => {
    const profile = sampleProfile();
    profile.jobs = { ...profile.jobs, total: 1, items: [profile.jobs.items[0]] };
    fakeServer(() => Response.json(profile));
    renderPage(`/portal/customers/${ID.toUpperCase()}`);
    await screen.findByRole('heading', { name: 'Margaret Lewis' });
    expect(screen.getByText('Showing 1 to 1 of 1 note')).toBeInTheDocument();
    expect(screen.getByText('Showing 1 to 1 of 1 job')).toBeInTheDocument();
    expect(
      screen.queryByRole('navigation', { name: 'Customer notes pages' }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Job history pages' })).not.toBeInTheDocument();
  });

  it('uses local instant dates for notes, updates and creation fallbacks, not calendar fields', async () => {
    const nativeFormat = Date.prototype.toLocaleDateString;
    vi.spyOn(Date.prototype, 'toLocaleDateString').mockImplementation(function (
      this: Date,
      locales,
      options,
    ) {
      // Only timestamp-derived dates have the exact UTC instant below. Date-only
      // fields continue through the calendar-date formatter unchanged.
      return nativeFormat.call(this, locales, {
        ...options,
        ...(this.toISOString() === '2026-11-28T01:30:00.000Z'
          ? { timeZone: 'America/Los_Angeles' }
          : {}),
      });
    });
    const profile = sampleProfile();
    profile.updatedAt = '2026-11-28T01:30:00Z';
    profile.notes.items[0].createdAt = profile.updatedAt;
    profile.jobs.items[0] = {
      ...profile.jobs.items[0],
      completedDate: null,
      scheduledDate: null,
      createdAt: profile.updatedAt,
    };
    profile.stats.lastVisitDate = '2026-11-28';
    profile.nextFollowUpDate = '2026-12-05';
    fakeServer(() => Response.json(profile));
    renderPage();
    await screen.findByRole('heading', { name: 'Margaret Lewis' });
    expect(region('Contact information').getByText('Nov 27, 2026')).toBeInTheDocument();
    expect(region('Customer notes').getByText('Nov 27, 2026')).toBeInTheDocument();
    expect(region('Complete job history').getByText('Nov 27, 2026')).toBeInTheDocument();
    expect(region('Visit count').getByText('Nov 28, 2026')).toBeInTheDocument();
    expect(region('Visit count').getByText('Dec 5, 2026')).toBeInTheDocument();
  });

  it('stacks phone header actions and keeps status words intact', async () => {
    const profile = sampleProfile();
    profile.jobs.items[1].status = 'in_progress';
    fakeServer(() => Response.json(profile));
    renderPage();
    const heading = await screen.findByRole('heading', { name: 'Margaret Lewis' });
    expect(heading.parentElement?.parentElement).toHaveClass('w-full', 'md:flex-1');
    expect(heading.parentElement?.parentElement?.parentElement).toHaveClass(
      'flex-col',
      'md:flex-row',
    );
    for (const label of ['Completed', 'Scheduled', 'In Progress']) {
      expect(region('Complete job history').getByText(label)).toHaveClass(
        'break-normal',
        'whitespace-normal',
      );
    }
  });

  it('shows contact details, notes, follow-up and completed-job statistics', async () => {
    fakeServer();
    renderPage();
    await screen.findByRole('heading', { name: 'Margaret Lewis' });
    expect(region('Contact information').getByText('4821 Fair Oaks Blvd')).toBeInTheDocument();
    expect(region('Contact information').getByText('margaret.lewis@email.com')).toBeInTheDocument();
    expect(region('Contact information').getByText('Yes')).toBeInTheDocument();
    expect(screen.getByText('Repeat customer')).toBeInTheDocument();
    const visits = region('Visit count');
    expect(visits.getByText('2 visits')).toBeInTheDocument();
    expect(visits.getByText('Sep 24, 2026')).toBeInTheDocument();
    expect(visits.getByText('Oct 15, 2026')).toBeInTheDocument();
    expect(region('Customer notes').getByText(/Prefers weekday visits/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Edit profile' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Add note' })).toBeDisabled();
  });

  it('every history job has a keyboard-accessible link to its own UUID', async () => {
    fakeServer();
    renderPage();
    const user = userEvent.setup();
    const first = await screen.findByRole('link', { name: 'Chair repair: J-1001, Dining chair' });
    for (const job of sampleProfile().jobs.items) {
      expect(
        screen.getByRole('link', {
          name: `${job.jobType || job.item}: ${job.jobNumber}, ${job.item}`,
        }),
      ).toHaveAttribute('href', `/portal/jobs/${job.id}`);
    }
    first.focus();
    await user.keyboard('{Enter}');
    expect(await screen.findByText('Job destination')).toBeInTheDocument();
  });

  it('distinguishes completed visits with missing dates from no completed visits', async () => {
    const profile = sampleProfile();
    profile.stats.lastVisitDate = null;
    fakeServer(() => Response.json(profile));
    renderPage();
    expect(await screen.findByText('Date not recorded')).toBeInTheDocument();
    expect(region('Visit count').getByText('2 visits')).toBeInTheDocument();
    expect(screen.queryByText('No completed visits')).not.toBeInTheDocument();
  });

  it('pages job history without deriving visits from the visible rows', async () => {
    fakeServer((url) => {
      const profile = sampleProfile();
      profile.jobs.total = 4;
      if (new URL(url, 'http://localhost').searchParams.get('jobPage') === '2') {
        profile.jobs.page = 2;
        profile.jobs.items = [
          { ...profile.jobs.items[0], id: 'job-4', jobNumber: 'J-1004', status: 'cancelled' },
        ];
      }
      return Response.json(profile);
    });
    renderPage();
    await screen.findByRole('heading', { name: 'Margaret Lewis' });
    fireEvent.click(
      within(screen.getByRole('navigation', { name: 'Job history pages' })).getByRole('button', {
        name: 'Next',
      }),
    );
    expect(
      await screen.findByRole('link', { name: 'Chair repair: J-1004, Dining chair' }),
    ).toHaveAttribute('href', '/portal/jobs/job-4');
    expect(region('Visit count').getByText('2 visits')).toBeInTheDocument();
    expect(screen.getByText('Showing 4 to 4 of 4 jobs')).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: 'Chair repair: J-1001, Dining chair' }),
    ).not.toBeInTheDocument();
  });

  it('pages notes independently from the job history', async () => {
    const fetchMock = fakeServer((url) => {
      const profile = sampleProfile();
      profile.notes.total = 6;
      if (new URL(url, 'http://localhost').searchParams.get('notesPage') === '2') {
        profile.notes.page = 2;
        profile.notes.items = [
          { ...profile.notes.items[0], id: 'old-note', body: 'Earlier visit.' },
        ];
      }
      return Response.json(profile);
    });
    renderPage();
    await screen.findByRole('heading', { name: 'Margaret Lewis' });
    fireEvent.click(
      within(screen.getByRole('navigation', { name: 'Customer notes pages' })).getByRole('button', {
        name: 'Next',
      }),
    );
    expect(await screen.findByText('Earlier visit.')).toBeInTheDocument();
    expect(fetchMock.mock.calls.at(-1)?.[0]).toContain('jobPage=1&notesPage=2');
  });

  it('handles a customer with no jobs, notes or optional contact fields', async () => {
    const profile = sampleProfile();
    Object.assign(profile, {
      email: null,
      phone: null,
      address: null,
      preferredContact: null,
      nextFollowUpDate: null,
      textOk: false,
    });
    profile.stats = { completedJobCount: 0, repeatVisits: 0, isRepeat: false, lastVisitDate: null };
    profile.jobs = { ...profile.jobs, items: [], total: 0 };
    profile.notes = { ...profile.notes, items: [], total: 0 };
    fakeServer(() => Response.json(profile));
    renderPage();
    expect(await screen.findByText('No jobs yet.')).toBeInTheDocument();
    expect(screen.getByText('No notes yet.')).toBeInTheDocument();
    expect(
      screen.queryByRole('navigation', { name: 'Customer notes pages' }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Job history pages' })).not.toBeInTheDocument();
    expect(screen.getByText('0 visits')).toBeInTheDocument();
    expect(screen.getByText('New customer')).toBeInTheDocument();
    expect(screen.getByText('No completed visits')).toBeInTheDocument();
    expect(screen.getByText('Not scheduled')).toBeInTheDocument();
    expect(region('Contact information').getAllByText('Not provided')).toHaveLength(3);
  });

  it('shows loading and ignores an old response after navigating to another customer', async () => {
    let resolveFirst!: (response: Response) => void;
    fakeServer((url) => {
      if (url.includes(ID))
        return new Promise((resolve) => {
          resolveFirst = resolve;
        });
      const profile = sampleProfile();
      Object.assign(profile, { id: OTHER_ID, firstName: 'Carol', lastName: 'Smith' });
      return Response.json(profile);
    });
    renderPage();
    expect(await screen.findByText('Loading customer profile…')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: 'Other customer' }));
    await screen.findByRole('heading', { name: 'Carol Smith' });
    await act(async () => {
      resolveFirst(Response.json(sampleProfile()));
    });
    expect(screen.queryByRole('heading', { name: 'Margaret Lewis' })).not.toBeInTheDocument();
  });

  it('shows a profile-specific not-found state with navigation back to customers', async () => {
    fakeServer(() => Response.json({}, { status: 404 }));
    renderPage();
    expect(await screen.findByRole('heading', { name: 'Customer not found' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: '← All customers' }));
    expect(await screen.findByText('Customer list')).toBeInTheDocument();
  });

  it('can retry a failed profile load', async () => {
    let attempts = 0;
    fakeServer(() =>
      attempts++ === 0 ? Response.json({}, { status: 503 }) : Response.json(sampleProfile()),
    );
    renderPage();
    expect(await screen.findByText('We could not load this customer profile')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('heading', { name: 'Margaret Lewis' })).toBeInTheDocument();
  });

  it.each([401, 403])('handles API access refusal (%i)', async (status) => {
    fakeServer(() => Response.json({}, { status }));
    renderPage();
    if (status === 401)
      expect(await screen.findByRole('button', { name: 'Log in again' })).toBeEnabled();
    else
      expect(
        await screen.findByRole('heading', { name: 'You do not have access to this page' }),
      ).toBeInTheDocument();
  });

  it('an employee cannot mount the profile or request its data', async () => {
    const fetchMock = fakeServer(undefined, 'employee');
    renderPage();
    expect(
      await screen.findByRole('heading', { name: 'You do not have access to this page' }),
    ).toBeInTheDocument();
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual(['/api/me']);
  });

  it('treats malformed responses and wrong-customer data as a load failure', async () => {
    const profile = sampleProfile();
    profile.id = OTHER_ID;
    fakeServer(() => Response.json(profile));
    renderPage();
    expect(await screen.findByText('We could not load this customer profile')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Margaret Lewis' })).not.toBeInTheDocument();
  });
});
