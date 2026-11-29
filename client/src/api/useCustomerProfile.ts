import { useEffect, useRef, useState } from 'react';
import type { CustomerProfile, CustomerProfileQuery } from '@pmw/validation';
import { useAuth } from '../auth/AuthContext';
import { fetchCustomerProfile, type CustomerProfileResult } from './customerProfile';

export function useCustomerProfile(id: string, { jobPage, notesPage }: CustomerProfileQuery) {
  const { session } = useAuth();
  const accessToken = session?.access_token;
  const userId = session?.user.id;
  const tokenRef = useRef(accessToken);
  const hasToken = Boolean(accessToken);
  const customerId = id.toLowerCase();
  const identity = JSON.stringify([userId, hasToken, customerId]);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    identity: string;
    key: string;
    value: CustomerProfileResult;
    profile?: CustomerProfile;
  } | null>(null);
  const key = JSON.stringify([identity, jobPage, notesPage, attempt]);
  // Reset identity-bound state during render so switching away and back cannot
  // resurrect a previous account/customer, even before either effect completes.
  const [previousIdentity, setPreviousIdentity] = useState(identity);
  if (previousIdentity !== identity) {
    setPreviousIdentity(identity);
    setResult(null);
  }

  useEffect(() => {
    tokenRef.current = accessToken;
  }, [accessToken]);

  useEffect(() => {
    const token = tokenRef.current;
    if (!hasToken || !token || !userId) return;
    const controller = new AbortController();
    let cancelled = false;
    fetchCustomerProfile(token, customerId, { jobPage, notesPage }, controller.signal).then(
      (value) => {
        if (!cancelled)
          setResult((previous) => ({
            identity,
            key,
            value,
            profile:
              value.status === 'ok'
                ? value.profile
                : value.status === 'error' && previous?.identity === identity
                  ? previous.profile
                  : undefined,
          }));
      },
    );
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [hasToken, userId, customerId, identity, jobPage, notesPage, attempt, key]);

  const current = result?.identity === identity ? result : null;
  const pending = Boolean(hasToken && userId && current?.key !== key);
  const cached = current?.profile;
  const state: CustomerProfileResult | { status: 'loading' } =
    !hasToken || !userId
      ? { status: 'unauthenticated' }
      : pending
        ? cached
          ? { status: 'ok', profile: cached }
          : { status: 'loading' }
        : current?.value.status === 'error' && cached
          ? { status: 'ok', profile: cached }
          : (current?.value ?? { status: 'loading' });
  return {
    state,
    pending,
    fresh: !pending && current?.value.status === 'ok',
    pagingError: !pending && current?.value.status === 'error' && Boolean(cached),
    retry: () => setAttempt((value) => value + 1),
  };
}
