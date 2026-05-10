"use client";

import { useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import { requireHumanApproval } from "../../lib/buyerWorkflowState";
import { loadSupplierWorkflowState, saveSupplierWorkflowState } from "../../lib/supplierWorkflowState";

type DocRow = {
  id: string;
  name: string;
  uploadedAt: string;
};

export default function SupplierDocumentsPage() {
  const [docName, setDocName] = useState("");
  const [docs, setDocs] = useState<DocRow[]>([]);
  const [status, setStatus] = useState("Upload order documents");

  function uploadDocument(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!docName.trim()) {
      setStatus("Document name is required.");
      return;
    }
    if (!requireHumanApproval("Supplier Documents", "Upload supplier order document")) {
      setStatus("Human approval required. Document not uploaded.");
      return;
    }
    const row: DocRow = {
      id: `DOC-${Date.now()}`,
      name: docName.trim(),
      uploadedAt: new Date().toLocaleString(),
    };
    const next = [...docs, row];
    setDocs(next);
    setDocName("");
    const current = loadSupplierWorkflowState();
    saveSupplierWorkflowState({ documentsUploaded: current.documentsUploaded + 1 });
    setStatus(`Uploaded ${row.name}`);
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <h1 className="display-font text-4xl font-bold">Supplier Documents</h1>

        <form className="mt-6 flex gap-2" onSubmit={uploadDocument}>
          <input className="h-11 flex-1 rounded-xl border border-slate-300 px-3" value={docName} onChange={(e) => setDocName(e.target.value)} placeholder="Document name (e.g., Commercial Invoice)" />
          <button className="rounded-xl bg-coral px-4 py-2 font-semibold text-white" type="submit">Upload</button>
        </form>

        <p className="mt-3 text-sm text-slate-600">{status}</p>

        <ul className="mt-4 space-y-2">
          {docs.map((doc) => (
            <li key={doc.id} className="rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-700">
              <span className="font-semibold">{doc.name}</span> · {doc.uploadedAt}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
