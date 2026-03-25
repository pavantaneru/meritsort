import { NextResponse } from "next/server";
import { parseWorkbook } from "@meritsort/core";

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Workbook file is required." }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const parsedWorkbook = parseWorkbook(buffer);

  return NextResponse.json({
    questions: parsedWorkbook.questions.map((question) => ({
      id: question.id,
      label: question.label
    })),
    rowCount: parsedWorkbook.rowCount,
    candidateIdentifierColumn: parsedWorkbook.candidateIdentifierColumn
  });
}
