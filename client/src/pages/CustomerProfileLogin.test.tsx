import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { AuthChangeEvent, Session } from '@supabase/supabase-js';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, expect, it, vi } from 'vitest';
import App from '../App';
import AuthProvider from '../auth/AuthProvider';

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  signOut: vi.fn(),
  signInWithPassword: vi.fn(),
}));
vi.mock('../auth/supabaseClient', () => ({ getSupabase: () => ({ auth: mocks }) }));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

it('clears a rejected profile session before login instead of redirecting into the portal', async () => {
  const session = {
    access_token: 'stale-token',
    user: { id: 'owner-1', email: 'owner@example.com', user_metadata: {}, app_metadata: {} },
  } as unknown as Session;
  let notify!: (event: AuthChangeEvent, value: Session | null) => void;
  mocks.getSession.mockResolvedValue({ data: { session } });
  mocks.onAuthStateChange.mockImplementation((callback) => {
    notify = callback;
    return { data: { subscription: { unsubscribe: vi.fn() } } };
  });
  mocks.signOut.mockImplementation(async () => {
    notify('SIGNED_OUT', null);
    return { error: null };
  });
  mocks.signInWithPassword.mockImplementation(async () => {
    notify('SIGNED_IN', { ...session, access_token: 'new-token' });
    return { error: null };
  });
  const fetchMock = vi.fn(async (url: string) =>
    url === '/api/me' ? Response.json({ role: 'owner' }) : Response.json({}, { status: 401 }),
  );
  vi.stubGlobal('fetch', fetchMock);
  const original =
    '/portal/customers/5eed0001-0000-4000-8000-000000000001?jobPage=2&notesPage=3&keep=yes';
  const router = createMemoryRouter([{ path: '*', element: <App /> }], {
    initialEntries: [original],
  });
  render(
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>,
  );
  await userEvent.click(await screen.findByRole('button', { name: 'Log in again' }));
  expect(await screen.findByRole('heading', { name: 'Staff login' })).toBeInTheDocument();
  expect(mocks.signOut).toHaveBeenCalledTimes(1);
  expect(router.state.location.pathname).toBe('/staff/login');
  expect(fetchMock).toHaveBeenCalledTimes(2);
  expect(router.state.location.state).toEqual({ from: original });
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Email address'), 'owner@example.com');
  await user.type(screen.getByLabelText('Password'), 'test-password');
  await user.click(screen.getByRole('button', { name: 'Log in' }));
  await waitFor(() =>
    expect(router.state.location.pathname + router.state.location.search).toBe(original),
  );
  expect(mocks.signInWithPassword).toHaveBeenCalledTimes(1);
});
