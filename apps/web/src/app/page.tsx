import { ArrowRight, GitCompareArrows, Trophy, Upload } from "lucide-react";

import { GlassPanel } from "@meritsort/ui";

import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { serializeRunListItem } from "@/lib/serializers";
import { UploadFlow } from "@/components/upload-flow";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const runs = (
    await db.run.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: {
        questions: {
          where: { enabled: true },
          select: { id: true }
        },
        _count: {
          select: {
            candidates: true
          }
        }
      }
    })
  ).map(serializeRunListItem);

  return (
    <main className="relative min-h-screen overflow-hidden px-6 py-8 md:px-10">
      <div className="grid-haze absolute inset-0 opacity-50" />
      <div className="relative mx-auto max-w-7xl">
        <div className="mb-10 flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-mist-700">MeritSort</p>
            <h1 className="mt-3 text-5xl font-semibold tracking-[-0.08em] text-mist-900 md:text-6xl">
              Pairwise hiring review without score drift.
            </h1>
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.4fr,0.9fr]">
          <UploadFlow />

          <div className="grid gap-6">
            <GlassPanel className="p-6">
              <p className="text-sm uppercase tracking-[0.28em] text-mist-700">Why it works</p>
              <div className="mt-5 space-y-4 text-sm text-mist-900">
                <div className="flex gap-3">
                  <GitCompareArrows className="mt-1 h-5 w-5 text-mist-700" />
                  <p>Each LLM call decides only between answer A and answer B.</p>
                </div>
                <div className="flex gap-3">
                  <Trophy className="mt-1 h-5 w-5 text-mist-700" />
                  <p>Merge sort minimizes total comparisons while preserving a full ranking.</p>
                </div>
                <div className="flex gap-3">
                  <Upload className="mt-1 h-5 w-5 text-mist-700" />
                  <p>Borda scoring converts per-question placements into one final leaderboard.</p>
                </div>
              </div>
            </GlassPanel>

            <GlassPanel className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.28em] text-mist-700">Recent runs</p>
                  <h2 className="mt-3 text-2xl font-semibold tracking-[-0.05em] text-mist-900">
                    Audit-ready evaluation history
                  </h2>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {runs.length === 0 ? (
                  <p className="rounded-3xl border border-white/35 bg-white/35 px-4 py-6 text-sm text-mist-700">
                    No runs yet. Upload a Google Forms export to start the first evaluation cycle.
                  </p>
                ) : (
                  runs.map((run) => (
                    <a
                      key={run.id}
                      href={`/runs/${run.id}`}
                      className="flex items-center justify-between rounded-3xl border border-white/35 bg-white/35 px-4 py-4 transition hover:bg-white/55"
                    >
                      <div>
                        <p className="text-sm font-medium text-mist-900">{run.sourceFilename}</p>
                        <p className="mt-1 text-xs text-mist-700">
                          {run.totalCandidates} candidates · {run.enabledQuestions} questions · {formatDateTime(run.createdAt)}
                        </p>
                      </div>
                      <div className="inline-flex items-center gap-2 text-sm font-medium text-mist-900">
                        {run.status}
                        <ArrowRight className="h-4 w-4" />
                      </div>
                    </a>
                  ))
                )}
              </div>
            </GlassPanel>
          </div>
        </div>
      </div>
    </main>
  );
}
