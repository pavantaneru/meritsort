import { NextResponse } from "next/server";

import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ runId: string }> }
) {
  const { runId } = await params;
  const url = new URL(request.url);
  const page = Number(url.searchParams.get("page") ?? "1");
  const pageSize = Number(url.searchParams.get("pageSize") ?? "50");

  const [comparisons, total] = await Promise.all([
    db.comparison.findMany({
      where: { runId },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        question: true
      }
    }),
    db.comparison.count({
      where: { runId }
    })
  ]);

  return NextResponse.json({
    total,
    page,
    pageSize,
    items: comparisons.map((comparison) => ({
      id: comparison.id,
      question: comparison.question.label,
      leftCandidateId: comparison.leftCandidateId,
      rightCandidateId: comparison.rightCandidateId,
      winnerCandidateId: comparison.winnerCandidateId,
      model: comparison.model,
      attempt: comparison.attempt,
      latencyMs: comparison.latencyMs,
      createdAt: comparison.createdAt.toISOString()
    }))
  });
}
