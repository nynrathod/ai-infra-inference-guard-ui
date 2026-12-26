/**
 * Console: the main screen. Live KPIs, per-tenant concurrency slots, the
 * traffic controls that drive the in-process load generator, the
 * concurrency-limit chart and the recent request log. Everything renders
 * from the single overview snapshot the store polls once per second.
 */
import { useState } from 'react';
import { KpiCard } from '../components/KpiCard';
import { LimitChart } from '../components/LimitChart';
import { RequestLog } from '../components/RequestLog';
import { TenantCard } from '../components/TenantCard';
import { Layout } from '../components/layout/Layout';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useToast } from '../components/ui/Toast';
import { sendTraffic } from '../services/gateway';
import { useApp } from '../store/AppStore';

export function ConsolePage() {
  const { state } = useApp();
  const { toast } = useToast();
  const [busy, setBusy] = useState<'flood' | 'burst' | 'stop' | null>(null);

  const overview = state.overview;
  const loading = overview === null;
  const snapshot = overview;

  const firstTenant = snapshot?.tenants[0]?.name ?? 'tenant-a';
  const secondTenant = snapshot?.tenants[1]?.name ?? 'tenant-b';

  const run = async (action: Parameters<typeof sendTraffic>[1], label: string, id: 'flood' | 'burst' | 'stop') => {
    if (!state.session) {
      return;
    }
    setBusy(id);
    try {
      await sendTraffic(state.session.token, action);
      toast(label);
    } catch {
      toast('The gateway rejected the traffic command.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <Layout>
      {/* Signals stale: limits are on hold (design's amber state). */}
      {snapshot?.state.stale ? (
        <Alert tone="alt" title="Signals stale">
          The controller cannot see the model server; limits are on hold.
        </Alert>
      ) : null}

      {/* KPI row: two per row on phones, auto-fit upward (design note). */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-[repeat(auto-fit,minmax(150px,1fr))]">
        <KpiCard label="In flight" value={snapshot?.kpis.in_flight ?? null} loading={loading} />
        <KpiCard label="Admitted (200)" value={snapshot?.kpis.admitted ?? null} loading={loading} />
        <KpiCard label="Shed (429)" value={snapshot?.kpis.shed ?? null} loading={loading} />
        <KpiCard label="Model queue" value={snapshot?.kpis.model_queue ?? null} loading={loading} />
      </section>

      {/* Tenant cards. */}
      <section className="grid gap-3 md:grid-cols-[repeat(auto-fit,minmax(300px,1fr))]">
        {loading ? (
          <Card>
            <div className="text-mut">Connecting to the sandbox…</div>
          </Card>
        ) : (
          snapshot?.tenants.map((tenant) => <TenantCard key={tenant.name} tenant={tenant} />)
        )}
      </section>

      {/* Traffic controls. */}
      <section className="flex flex-wrap items-center gap-3">
        <Button
          variant="primary"
          working={busy === 'flood'}
          onClick={() =>
            run(
              { action: 'start', tenant: firstTenant, concurrency: 16 },
              `Flooding ${firstTenant}`,
              'flood',
            )
          }
        >
          Flood {firstTenant}
        </Button>
        <Button
          working={busy === 'burst'}
          onClick={() =>
            run(
              { action: 'burst', tenant: secondTenant, count: 3 },
              `Sent 3 as ${secondTenant}`,
              'burst',
            )
          }
        >
          Send 3 as {secondTenant}
        </Button>
        <Button
          working={busy === 'stop'}
          onClick={() => run({ action: 'stop', tenant: '*' }, 'Traffic stopped', 'stop')}
        >
          Stop traffic
        </Button>
        <span className="text-mut">
          The noisy tenant is cut hardest. The light one still gets through.
        </span>
      </section>

      {/* Chart and log. */}
      <section className="grid gap-3 md:grid-cols-[repeat(auto-fit,minmax(300px,1fr))]">
        <Card>
          {snapshot ? (
            <LimitChart
              history={snapshot.limit_history}
              tenants={snapshot.tenants}
              windowSeconds={snapshot.history_window_seconds}
            />
          ) : (
            <div className="h-[150px] rounded bg-line/40 motion-safe:animate-pulse" />
          )}
        </Card>
        <Card>
          <strong className="text-fg">Recent requests</strong>
          <RequestLog entries={snapshot?.recent ?? []} loading={loading} />
        </Card>
      </section>
    </Layout>
  );
}
