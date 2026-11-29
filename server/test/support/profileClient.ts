import type { SupabaseClient } from '@supabase/supabase-js';

export const CUSTOMER_ID = '5eed0001-0000-4000-8000-000000000001';
export const OTHER_CUSTOMER_ID = '5eed0001-0000-4000-8000-000000000007';

type Row = Record<string, unknown>;

/** Margaret, Carol, J-1001 and Margaret's notes from supabase/seed.sql. */
export function profileSeedRows(): Record<string, Row[]> {
  return {
    customers: [
      {
        id: CUSTOMER_ID,
        first_name: 'Margaret',
        last_name: 'Lewis',
        email: 'margaret.lewis@email.com',
        phone: '(916) 555-0142',
        address: '4821 Fair Oaks Blvd',
        city: 'Carmichael',
        preferred_contact: 'email',
        text_ok: true,
        next_follow_up_date: '2026-10-15',
        updated_at: '2026-09-24T16:00:00Z',
        deleted_at: null,
      },
      {
        id: OTHER_CUSTOMER_ID,
        first_name: 'Carol',
        last_name: 'Smith',
        email: null,
        phone: null,
        address: null,
        city: 'Citrus Heights',
        preferred_contact: null,
        text_ok: false,
        next_follow_up_date: null,
        updated_at: '2026-09-01T17:01:00Z',
        deleted_at: null,
      },
    ],
    jobs: [
      {
        id: '5eed0004-0000-4000-8000-000000001001',
        job_number: 'J-1001',
        customer_id: CUSTOMER_ID,
        item: 'Entry bench',
        job_type: 'Repair',
        status: 'in_progress',
        scheduled_date: '2026-10-01',
        completed_date: null,
        created_at: '2026-09-01T18:05:00Z',
      },
    ],
    customer_notes: [
      {
        id: '5eed0002-0000-4000-8000-000000000001',
        customer_id: CUSTOMER_ID,
        body: 'Repeat customer with three completed jobs. Prefers email follow-up and has requested a quick callback for future quotes.',
        created_at: '2026-09-24T16:00:00Z',
      },
      {
        id: '5eed0002-0000-4000-8000-000000000002',
        customer_id: CUSTOMER_ID,
        body: 'Confirmed the latest invoice and requested a reminder before the next scheduled visit.',
        created_at: '2026-08-30T16:00:00Z',
      },
      {
        id: '5eed0002-0000-4000-8000-000000000003',
        customer_id: CUSTOMER_ID,
        body: 'Referred by a neighbor and prefers weekday appointments between 10:00 AM and 2:00 PM.',
        created_at: '2026-08-12T16:00:00Z',
      },
    ],
  };
}

/** Small query evaluator: filters, ordering, count, projection and range affect the answer. */
export function profileClient(rows = profileSeedRows()) {
  const calls: { table: string; method: string; args: unknown[] }[] = [];
  const failedTables = new Set<string>();
  let repeatOverride: Row | undefined;
  let beforeRead: ((table: string, columns: string) => void) | undefined;
  let failureCode = '42501';
  let rangeErrors = false;
  const from = (table: string) => {
    const filters: ((row: Row) => boolean)[] = [];
    const orders: { field: string; ascending: boolean }[] = [];
    let columns = '*';
    let head = false;
    let counted = false;
    let start = 0;
    let end = Infinity;
    let single = false;

    function answer() {
      beforeRead?.(table, columns);
      if (failedTables.has(table)) {
        return {
          data: null,
          count: null,
          error: { code: failureCode, message: 'Private database failure' },
        };
      }
      const source =
        table === 'customer_repeat_status'
          ? rows.customers
              .filter((customer) => customer.deleted_at === null)
              .map((customer) => {
                const count = rows.jobs.filter(
                  (job) => job.customer_id === customer.id && job.status === 'completed',
                ).length;
                return (
                  repeatOverride ?? {
                    customer_id: customer.id,
                    completed_job_count: count,
                    is_repeat: count >= 2,
                  }
                );
              })
          : rows[table];
      let selected = source.filter((row) => filters.every((filter) => filter(row)));
      const count = selected.length;
      if (rangeErrors && start > 0 && start >= count)
        return { data: null, count: null, error: { code: 'PGRST103', message: 'Invalid range' } };
      selected = [...selected]
        .sort((a, b) => {
          for (const order of orders) {
            const av = a[order.field];
            const bv = b[order.field];
            if (av === bv) continue;
            if (av == null) return 1;
            if (bv == null) return -1;
            const compared = String(av).localeCompare(String(bv));
            return order.ascending ? compared : -compared;
          }
          return 0;
        })
        .slice(start, end + 1);
      if (columns !== '*') {
        selected = selected.map((row) =>
          Object.fromEntries(columns.split(',').map((field) => [field, row[field]])),
        );
      }
      return {
        data: head ? null : single ? (selected[0] ?? null) : selected,
        count: counted ? count : null,
        error: null,
      };
    }

    const builder: object = new Proxy(
      {},
      {
        get(_target, property) {
          if (property === 'then') {
            return (resolve: (result: ReturnType<typeof answer>) => unknown) =>
              Promise.resolve(answer()).then(resolve);
          }
          return (...args: unknown[]) => {
            const method = String(property);
            calls.push({ table, method, args });
            const field = String(args[0]);
            if (method === 'select') {
              columns = field;
              const options = args[1] as { head?: boolean; count?: string } | undefined;
              head = options?.head ?? false;
              counted = options?.count === 'exact';
            } else if (method === 'eq' || method === 'is') {
              filters.push((row) => row[field] === args[1]);
            } else if (method === 'not') {
              filters.push((row) => row[field] !== args[2]);
            } else if (method === 'order') {
              orders.push({ field, ascending: (args[1] as { ascending: boolean }).ascending });
            } else if (method === 'limit') {
              end = Number(args[0]) - 1;
            } else if (method === 'range') {
              start = Number(args[0]);
              end = Number(args[1]);
            } else if (method === 'maybeSingle') {
              single = true;
            } else {
              throw new Error(`Unexpected profile method ${method}`);
            }
            return builder;
          };
        },
      },
    );
    return builder;
  };

  return {
    client: { from } as unknown as Pick<SupabaseClient, 'from'>,
    rows,
    calls,
    failedTables,
    beforeRead: (callback: typeof beforeRead) => {
      beforeRead = callback;
    },
    failureCode: (code: string) => {
      failureCode = code;
    },
    rangeErrors: () => {
      rangeErrors = true;
    },
    overrideRepeat: (row: Row) => {
      repeatOverride = row;
    },
  };
}
