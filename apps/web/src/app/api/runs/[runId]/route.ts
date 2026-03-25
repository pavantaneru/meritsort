import { NextResponse } from "next/server";

import { getRunSummary } from "@/lib/run-summary";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ runId: string }> }
) {
  const { runId } = await params;
  const summary = await getRunSummary(runId);

  if (!summary) {
    return NextResponse.json({ error: "Run not found." }, { status: 404 });
  }

  return NextResponse.json(summary);
}
