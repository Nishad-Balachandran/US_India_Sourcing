"use client";

import { useEffect, useMemo, useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import { loadBuyerWorkflowState, requireHumanApproval, saveBuyerWorkflowState } from "../../lib/buyerWorkflowState";

type Question = {
  id: string;
  question: string;
  answer: string;
};

const initialQuestions: Question[] = [
  { id: "material-weight", question: "What GSM range do you need for the cotton fabric?", answer: "" },
  { id: "print-spec", question: "Do you need logo printing or plain bags?", answer: "" },
  { id: "incoterm", question: "Preferred Incoterm (FOB/CIF/DDP)?", answer: "" },
  { id: "packaging", question: "Any special packaging or labeling requirements?", answer: "" },
];

export default function AiMissingQuestionsPage() {
  const [questions, setQuestions] = useState<Question[]>(initialQuestions);
  const [status, setStatus] = useState("Answer and save clarifications");

  useEffect(() => {
    const stored = loadBuyerWorkflowState();
    setQuestions((prev) =>
      prev.map((item) => ({
        ...item,
        answer: stored.missingAnswers[item.id] ?? item.answer,
      })),
    );
  }, []);

  const answered = useMemo(() => questions.filter((item) => item.answer.trim().length > 0).length, [questions]);

  function updateAnswer(id: string, value: string) {
    setQuestions((prev) => prev.map((item) => (item.id === id ? { ...item, answer: value } : item)));
  }

  function saveAnswers() {
    if (!requireHumanApproval("AI Missing Questions", "Save clarified requirements")) {
      setStatus("Human approval required. Answers were not saved.");
      return;
    }

    const mapped = questions.reduce<Record<string, string>>((acc, question) => {
      acc[question.id] = question.answer;
      return acc;
    }, {});
    saveBuyerWorkflowState({ missingAnswers: mapped });
    setStatus("Clarifications saved for RFQ generation.");
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <h1 className="display-font text-4xl font-bold">AI Missing Questions</h1>
        <p className="mt-3 text-slate-700">Answering these helps AI produce a high-quality RFQ. Progress: <span className="font-semibold">{answered}/{questions.length}</span></p>

        <div className="mt-6 space-y-3">
          {questions.map((item) => (
            <article key={item.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-sm font-semibold text-slate-800">{item.question}</p>
              <input
                className="mt-2 h-11 w-full rounded-xl border border-slate-300 px-3"
                value={item.answer}
                onChange={(event) => updateAnswer(item.id, event.target.value)}
                placeholder="Type answer"
              />
            </article>
          ))}
        </div>
        <button className="mt-4 rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-white" onClick={saveAnswers}>
          Save Answers
        </button>
        <p className="mt-3 text-sm text-slate-600">{status}</p>
      </section>
    </main>
  );
}
