"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, RefreshCcw, Scale, ShieldCheck } from "lucide-react";

import { GlassPanel } from "@meritsort/ui";

import { formatDateTime } from "@/lib/format";

interface RunSummary {
  id: string;
  status: string;
  sourceFilename: string;
  createdAt: string;
  updatedAt: string;
  exportReady: boolean;
  errorMessage: string | null;
  comparisonCount: number;
  questions: Array<{
    id: string;
    label: string;
    status: string;
    errorMessage: string | null;
  }>;
  leaderboard: Array<{
    candidateId: string;
    candidateLabel: string;
    totalScore: number;
    finalRank: number;
  }>;
  rankings: Array<{
    questionId: string;
    questionLabel: string;
    entries: Array<{
      candidateId: string;
      candidateLabel: string;
      rank: number;
    }>;
  }>;
}

export const RunDashboard = ({
  initialSummary,
  runId,
  backHref
}: {
  initialSummary: RunSummary;
  runId: string;
  backHref: string;
}) => {
  const [summary, setSummary] = useState(initialSummary);

  useEffect(() => {
    const refresh = async () => {
      const response = await fetch(`/api/runs/${runId}`, {
        cache: "no-store"
      });

      if (!response.ok) {
        return;
      }

      setSummary((await response.json()) as RunSummary);
    };

    const interval = setInterval(refresh, 4000);
    return () => clearInterval(interval);
  }, [runId]);

  return (
    <main className="min-h-screen px-6 py-8 md:px-10">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Link href={backHref} className="text-sm text-mist-700 underline underline-offset-4">
              Back
            </Link>
            <h1 className="mt-3 text-4xl font-semibold tracking-[-0.06em] text-mist-900">
              {summary.sourceFilename}
            </h1>
            <p className="mt-2 text-sm text-mist-700">
              {summary.status} · {formatDateTime(summary.createdAt)}
            </p>
            {summary.errorMessage ? (
              <p className="mt-2 text-sm text-red-600">{summary.errorMessage}</p>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={`/runs/${runId}/comparisons`}
              className="rounded-full border border-white/40 bg-white/45 px-5 py-3 text-sm font-medium text-mist-900"
            >
              Comparison Log
            </a>
            <a
              href={`/api/runs/${runId}/export`}
              className="inline-flex items-center gap-2 rounded-full bg-mist-900 px-5 py-3 text-sm font-medium text-white"
            >
              <Download className="h-4 w-4" />
              Export workbook
            </a>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[0.95fr,1.35fr]">
          <GlassPanel className="p-6">
            <p className="text-sm uppercase tracking-[0.28em] text-mist-700">Progress</p>
            <div className="mt-5 space-y-3">
              {summary.questions.map((question) => (
                <div
                  key={question.id}
                  className="rounded-3xl border border-white/35 bg-white/35 px-4 py-4"
                >
                  <p className="text-sm font-medium text-mist-900">{question.label}</p>
                  <p className="mt-1 text-xs text-mist-700">{question.status}</p>
                  {question.errorMessage ? (
                    <p className="mt-2 text-xs text-red-600">{question.errorMessage}</p>
                  ) : null}
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-3xl border border-white/35 bg-white/35 p-4 text-sm text-mist-900">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-4 w-4 text-mist-700" />
                <span>{summary.comparisonCount} comparison calls recorded</span>
              </div>
            </div>

            <div className="mt-4 rounded-3xl border border-white/35 bg-white/35 p-4 text-sm text-mist-900">
              <div className="flex items-center gap-3">
                <RefreshCcw className="h-4 w-4 text-mist-700" />
                <span>Dashboard refreshes automatically every 4 seconds.</span>
              </div>
            </div>
          </GlassPanel>

          <div className="space-y-6">
            <GlassPanel className="p-6">
              <div className="flex items-center gap-3">
                <Scale className="h-5 w-5 text-mist-700" />
                <div>
                  <p className="text-sm uppercase tracking-[0.28em] text-mist-700">Leaderboard</p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-[-0.05em] text-mist-900">
                    Overall Borda ranking
                  </h2>
                </div>
              </div>
              <div className="mt-5 space-y-3">
                {summary.leaderboard.length === 0 ? (
                  <p className="text-sm text-mist-700">Rankings will appear here as questions complete.</p>
                ) : (
                  summary.leaderboard.map((entry) => (
                    <div
                      key={entry.candidateId}
                      className="grid grid-cols-[auto,1fr,auto] items-center gap-4 rounded-3xl border border-white/35 bg-white/35 px-4 py-4"
                    >
                      <div className="text-xl font-semibold text-mist-900">{entry.finalRank}</div>
                      <div>
                        <p className="text-sm font-medium text-mist-900">{entry.candidateLabel}</p>
                        <p className="mt-1 text-xs text-mist-700">{entry.candidateId}</p>
                      </div>
                      <div className="text-sm font-medium text-mist-900">{entry.totalScore} pts</div>
                    </div>
                  ))
                )}
              </div>
            </GlassPanel>

            <GlassPanel className="p-6">
              <p className="text-sm uppercase tracking-[0.28em] text-mist-700">Per question</p>
              <div className="mt-5 grid gap-4 xl:grid-cols-2">
                {summary.rankings.map((ranking) => (
                  <div
                    key={ranking.questionId}
                    className="rounded-3xl border border-white/35 bg-white/35 p-4"
                  >
                    <h3 className="text-sm font-medium text-mist-900">{ranking.questionLabel}</h3>
                    <div className="mt-3 space-y-2">
                      {ranking.entries.map((entry) => (
                        <div
                          key={entry.candidateId}
                          className="flex items-center justify-between rounded-2xl bg-white/55 px-3 py-2 text-sm text-mist-900"
                        >
                          <span>{entry.candidateLabel}</span>
                          <span>#{entry.rank}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </GlassPanel>
          </div>
        </div>
      </div>
    </main>
  );
};
