import { NextResponse } from "next/server";

import { createRunFromWorkbook } from "@/lib/import-run";

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");
  const enabledQuestionIdsInput = formData.get("enabledQuestionIds");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Workbook file is required." }, { status: 400 });
  }

  const enabledQuestionIds =
    typeof enabledQuestionIdsInput === "string"
      ? (JSON.parse(enabledQuestionIdsInput) as string[])
      : [];

  const buffer = Buffer.from(await file.arrayBuffer());

  if (enabledQuestionIds.length === 0) {
    return NextResponse.json(
      { error: "Select at least one written-answer question." },
      { status: 400 }
    );
  }

  const result = await createRunFromWorkbook({
    fileBuffer: buffer,
    sourceFilename: file.name,
    enabledQuestionIds
  });

  return NextResponse.json({
    runId: result.runId
  });
}
