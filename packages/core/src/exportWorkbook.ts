import * as XLSX from "xlsx";

import type { CandidateAggregateScore, ParsedWorkbook, QuestionRanking } from "./types";

export const buildExportWorkbook = (
  sourceBuffer: Buffer,
  _parsedWorkbook: ParsedWorkbook,
  rankings: QuestionRanking[],
  aggregates: CandidateAggregateScore[]
): Buffer => {
  const workbook = XLSX.read(sourceBuffer, { type: "buffer" });
  const firstSheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: "",
    raw: false
  });

  const aggregateByCandidate = new Map(aggregates.map((entry) => [entry.candidateId, entry]));
  const rankingMaps = new Map(
    rankings.map((ranking) => [
      ranking.questionId,
      new Map(ranking.entries.map((entry) => [entry.candidateId, entry.rank]))
    ])
  );

  const enrichedRows = rows.map((row, index) => {
    const candidateId = `row-${index + 1}`;
    const aggregate = aggregateByCandidate.get(candidateId);
    const additionalColumns: Record<string, unknown> = {
      "Final Rank": aggregate?.finalRank ?? "",
      "Overall Borda Score": aggregate?.totalScore ?? 0
    };

    rankings.forEach((ranking) => {
      additionalColumns[`${ranking.questionLabel} Rank`] =
        rankingMaps.get(ranking.questionId)?.get(candidateId) ?? "";
    });

    return {
      ...row,
      ...additionalColumns
    };
  });

  const sortedRows = [...enrichedRows].sort(
    (a, b) => Number(a["Final Rank"] || Number.MAX_SAFE_INTEGER) - Number(b["Final Rank"] || Number.MAX_SAFE_INTEGER)
  );

  workbook.Sheets[firstSheetName] = XLSX.utils.json_to_sheet(sortedRows);

  return XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
};
