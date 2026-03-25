import * as XLSX from "xlsx";

import type { ParsedAnswer, ParsedQuestion, ParsedWorkbook } from "./types";

const SKIPPED_COLUMNS = new Set(["Timestamp", "Email"]);

const normalizeHeader = (value: unknown) => String(value ?? "").trim();

const pickCandidateIdentifier = (headers: string[]) =>
  headers.find((header) => /name|candidate|full name/i.test(header)) ??
  headers.find((header) => !SKIPPED_COLUMNS.has(header)) ??
  null;

export const parseWorkbook = (buffer: Buffer): ParsedWorkbook => {
  const workbook = XLSX.read(buffer, { type: "buffer" });
  const firstSheetName = workbook.SheetNames[0];
  const firstSheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet, {
    defval: "",
    raw: false
  });

  const headers = Array.from(
    rows.reduce((set, row) => {
      Object.keys(row).forEach((key) => set.add(normalizeHeader(key)));
      return set;
    }, new Set<string>())
  ).filter(Boolean);

  const identifierColumn = pickCandidateIdentifier(headers);

  const questionHeaders = headers.filter(
    (header) => !SKIPPED_COLUMNS.has(header) && header !== identifierColumn
  );

  const questions: ParsedQuestion[] = questionHeaders.map((header, questionIndex) => {
    const answers: ParsedAnswer[] = rows.map((row, rowIndex) => {
      const candidateLabel =
        identifierColumn && String(row[identifierColumn] ?? "").trim()
          ? String(row[identifierColumn]).trim()
          : `Candidate ${rowIndex + 1}`;
      const text = String(row[header] ?? "").trim();

      return {
        candidateId: `row-${rowIndex + 1}`,
        candidateLabel,
        rowIndex,
        text,
        isBlank: text.length === 0
      };
    });

    return {
      id: `q-${questionIndex + 1}`,
      label: header,
      columnKey: header,
      answers
    };
  });

  return {
    candidateIdentifierColumn: identifierColumn,
    sheetName: firstSheetName,
    sourceColumns: headers,
    questions,
    rowCount: rows.length
  };
};
