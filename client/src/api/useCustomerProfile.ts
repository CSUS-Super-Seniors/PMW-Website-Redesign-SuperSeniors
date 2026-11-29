import { useEffect, useState } from 'react';
import type { CustomerProfileQuery } from '@pmw/validation';
import { useAuth } from '../auth/AuthContext';
import { fetchCustomerProfile, type CustomerProfileResult } from './customerProfile';

export function useCustomerProfile(id: string, { jobPage, notesPage }: CustomerProfileQuery) {
  const { session } = useAuth();
  const accessToken = session?.access_token;
  const userId = session?.user.id;
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ key: string; value: CustomerProfileResult } | null>(null);
  const key = JSON.stringify([userId, accessToken, id, jobPage, notesPage, attempt]);

  useEffect(() => {
    if (!accessToken || !userId) return;
    const controller = new AbortController();
    let cancelled = false;
    fetchCustomerProfile(accessToken, id, { jobPage, notesPage }, controller.signal).then(
      (value) => {
        if (!cancelled) setResult({ key, value });
      },
    );
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [accessToken, userId, id, jobPage, notesPage, attempt, key]);

  const state: CustomerProfileResult | { status: 'loading' } =
    !accessToken || !userId
      ? { status: 'unauthenticated' }
      : result?.key === key
        ? result.value
        : { status: 'loading' };
  return { state, retry: () => setAttempt((value) => value + 1) };
}
