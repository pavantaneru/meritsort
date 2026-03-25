"use client";

import { useState, useTransition } from "react";
import { FileSpreadsheet, LoaderCircle, Sparkles } from "lucide-react";

import { GlassPanel } from "@meritsort/ui";

interface ParsedQuestion {
  id: string;
  label: string;
}

export const UploadFlow = () => {
  const [file, setFile] = useState<File | null>(null);
  const [questions, setQuestions] = useState<ParsedQuestion[]>([]);
  const [selectedQuestions, setSelectedQuestions] = useState<Record<string, boolean>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [runId, setRunId] = useState<string | null>(null);
  const [isParsing, startParsing] = useTransition();
  const [isSubmitting, startSubmitting] = useTransition();
  const selectedCount = Object.values(selectedQuestions).filter(Boolean).length;

  const parseWorkbook = () => {
    if (!file) {
      return;
    }

    startParsing(async () => {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/parse-workbook", {
        method: "POST",
        body: formData
      });

      if (!response.ok) {
        setMessage("Unable to parse workbook.");
        return;
      }

      const payload = (await response.json()) as {
        questions: ParsedQuestion[];
      };

      setQuestions(payload.questions);
      setSelectedQuestions(
        Object.fromEntries(payload.questions.map((question) => [question.id, true]))
      );
      setMessage(`${payload.questions.length} written questions detected.`);
    });
  };

  const submitRun = () => {
    if (!file) {
      return;
    }

    startSubmitting(async () => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append(
        "enabledQuestionIds",
        JSON.stringify(Object.entries(selectedQuestions).filter(([, enabled]) => enabled).map(([id]) => id))
      );

      const response = await fetch("/api/runs", {
        method: "POST",
        body: formData
      });

      if (!response.ok) {
        setMessage("Unable to start evaluation run.");
        return;
      }

      const payload = (await response.json()) as { runId: string };
      setRunId(payload.runId);
      setMessage(`Run ${payload.runId} queued.`);
    });
  };

  return (
    <GlassPanel className="p-7 md:p-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-white/40 px-3 py-1 text-xs uppercase tracking-[0.25em] text-mist-700">
            <Sparkles className="h-3.5 w-3.5" />
            Pairwise evaluation
          </p>
          <h2 className="mt-4 text-3xl font-semibold tracking-[-0.05em] text-mist-900">
            Upload once. Rank every written answer consistently.
          </h2>
        </div>
        <div className="hidden rounded-3xl border border-white/40 bg-white/30 p-4 md:block">
          <FileSpreadsheet className="h-10 w-10 text-mist-700" />
        </div>
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-[1.25fr,0.95fr]">
        <div className="rounded-[24px] border border-white/35 bg-white/35 p-5">
          <label className="mb-3 block text-sm font-medium text-mist-900">Workbook</label>
          <input
            type="file"
            accept=".xlsx,.xls"
            onChange={(event) => {
              setFile(event.target.files?.[0] ?? null);
              setQuestions([]);
              setSelectedQuestions({});
              setRunId(null);
              setMessage(null);
            }}
            className="block w-full rounded-2xl border border-dashed border-mist-500/50 bg-white/65 px-4 py-8 text-sm text-mist-700 file:mr-4 file:rounded-full file:border-0 file:bg-mist-900 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white"
          />

          <button
            type="button"
            onClick={parseWorkbook}
            disabled={!file || isParsing}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-mist-900 px-5 py-3 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isParsing ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
            Detect Questions
          </button>
        </div>

        <div className="rounded-[24px] border border-white/35 bg-white/28 p-5">
          <p className="text-sm font-medium text-mist-900">Questions to evaluate</p>
          <div className="mt-4 space-y-3">
            {questions.length === 0 ? (
              <p className="text-sm text-mist-700">Parse the workbook to toggle written-answer columns.</p>
            ) : (
              questions.map((question) => (
                <label
                  key={question.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/40 bg-white/45 px-4 py-3 text-sm text-mist-900"
                >
                  <span>{question.label}</span>
                  <input
                    type="checkbox"
                    checked={selectedQuestions[question.id] ?? false}
                    onChange={(event) =>
                      setSelectedQuestions((current) => ({
                        ...current,
                        [question.id]: event.target.checked
                      }))
                    }
                    className="h-4 w-4 rounded border-mist-500 text-mist-900 focus:ring-mist-500"
                  />
                </label>
              ))
            )}
          </div>

          <button
            type="button"
            onClick={submitRun}
            disabled={questions.length === 0 || selectedCount === 0 || isSubmitting}
            className="mt-5 inline-flex items-center gap-2 rounded-full border border-mist-900/20 bg-white/70 px-5 py-3 text-sm font-medium text-mist-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
            Start Evaluation
          </button>
        </div>
      </div>

      {message ? <p className="mt-5 text-sm text-mist-700">{message}</p> : null}
      {questions.length > 0 && selectedCount === 0 ? (
        <p className="mt-2 text-sm text-red-600">Select at least one written-answer question.</p>
      ) : null}
      {runId ? (
        <a
          href={`/runs/${runId}`}
          className="mt-3 inline-flex text-sm font-medium text-mist-900 underline underline-offset-4"
        >
          Open run dashboard
        </a>
      ) : null}
    </GlassPanel>
  );
};
