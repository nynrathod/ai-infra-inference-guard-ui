/** Plain 404, consistent with the app chrome. */
import { Layout } from '../components/layout/Layout';

export function NotFoundPage() {
  return (
    <Layout>
      <div className="py-16 text-center">
        <div className="font-mono text-kpi text-fg">404</div>
        <p className="text-mut">This screen does not exist. The console has two: Console and Playground.</p>
      </div>
    </Layout>
  );
}
