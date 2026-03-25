import { getRunSummary } from "@/lib/run-summary";
import { RunDashboard } from "@/components/run-dashboard";

export const dynamic = "force-dynamic";

export default async function RunDetailPage({
  params
}: {
  params: Promise<{ runId: string }>;
}) {
  const { runId } = await params;
  const run = await getRunSummary(runId);

  if (!run) {
    return (
      <main className="min-h-screen px-6 py-8">
        <p className="text-sm text-mist-700">Run not found.</p>
      </main>
    );
  }

  return (
    <RunDashboard initialSummary={run} runId={runId} backHref="/" />
  );
}
