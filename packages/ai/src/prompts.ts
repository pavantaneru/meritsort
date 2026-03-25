export const COMPARISON_PROMPT_VERSION = "2026-03-25.v1";

export const buildComparisonPrompt = ({
  question,
  answerA,
  answerB
}: {
  question: string;
  answerA: string;
  answerB: string;
}) => `
You are ranking hiring assessment answers.
Choose the better answer for the question.
Return only one uppercase letter: A or B.

Question:
${question}

Answer A:
${answerA}

Answer B:
${answerB}
`.trim();
