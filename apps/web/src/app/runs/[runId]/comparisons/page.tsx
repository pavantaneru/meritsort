import Link from "next/link";

import { GlassPanel } from "@meritsort/ui";

import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ComparisonLogPage({
  params
}: {
  params: Promise<{ runId: string }>;
}) {
  const { runId } = await params;

  const [run, comparisons] = await Promise.all([
    db.run.findUnique({
      where: { id: runId }
    }),
    db.comparison.findMany({
      where: { runId },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        question: true
      }
    })
  ]);

  if (!run) {
    return (
      <main className="min-h-screen px-6 py-8">
        <p className="text-sm text-mist-700">Run not found.</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-6 py-8 md:px-10">
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <Link href={`/runs/${runId}`} className="text-sm text-mist-700 underline underline-offset-4">
            Back to run
          </Link>
          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.06em] text-mist-900">
            Comparison log
          </h1>
          <p className="mt-2 text-sm text-mist-700">Latest 100 pairwise decisions for {run.sourceFilename}</p>
        </div>

        <GlassPanel className="overflow-hidden">
          <div className="grid grid-cols-[1.4fr,1fr,1fr,0.7fr,0.7fr,1fr] gap-4 border-b border-white/35 bg-white/35 px-5 py-4 text-xs uppercase tracking-[0.25em] text-mist-700">
            <span>Question</span>
            <span>Answer A</span>
            <span>Answer B</span>
            <span>Winner</span>
            <span>Latency</span>
            <span>When</span>
          </div>

          <div className="divide-y divide-white/35">
            {comparisons.map((comparison) => (
              <div
                key={comparison.id}
                className="grid grid-cols-[1.4fr,1fr,1fr,0.7fr,0.7fr,1fr] gap-4 bg-white/28 px-5 py-4 text-sm text-mist-900"
              >
                <span>{comparison.question.label}</span>
                <span>{comparison.leftCandidateId}</span>
                <span>{comparison.rightCandidateId}</span>
                <span>{comparison.winnerCandidateId}</span>
                <span>{comparison.latencyMs} ms</span>
                <span>{formatDateTime(comparison.createdAt.toISOString())}</span>
              </div>
            ))}
          </div>
        </GlassPanel>
      </div>
    </main>
  );
}
