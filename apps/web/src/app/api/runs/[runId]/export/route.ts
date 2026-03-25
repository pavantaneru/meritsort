import { readFile } from "node:fs/promises";
import path from "node:path";

import { NextResponse } from "next/server";

import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ runId: string }> }
) {
  const { runId } = await params;
  const run = await db.run.findUnique({
    where: { id: runId }
  });

  if (!run?.exportWorkbookPath) {
    return NextResponse.json({ error: "Export not ready." }, { status: 404 });
  }

  const buffer = await readFile(run.exportWorkbookPath);

  return new NextResponse(buffer, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${path.parse(run.sourceFilename).name}-ranked.xlsx"`
    }
  });
}
