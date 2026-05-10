"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import { requireHumanApproval } from "../../lib/buyerWorkflowState";
import { loadSupplierWorkflowState, saveSupplierWorkflowState } from "../../lib/supplierWorkflowState";

export default function SupplierVerificationPage() {
  const [verificationStatus, setVerificationStatus] = useState<"pending" | "verified" | "rejected">("pending");
  const [status, setStatus] = useState("Check supplier verification state.");

  useEffect(() => {
    const current = loadSupplierWorkflowState();
    setVerificationStatus(current.verificationStatus);
  }, []);

  function requestReview() {
    if (!requireHumanApproval("Supplier Verification", "Request platform verification review")) {
      setStatus("Human approval required. Review request not sent.");
      return;
    }
    saveSupplierWorkflowState({ verificationStatus: "pending" });
    setVerificationStatus("pending");
    setStatus("Verification review requested.");
  }

  function markVerified() {
    if (!requireHumanApproval("Supplier Verification", "Mark supplier as verified")) {
      setStatus("Human approval required. Verification status unchanged.");
      return;
    }
    saveSupplierWorkflowState({ verificationStatus: "verified" });
    setVerificationStatus("verified");
    setStatus("Supplier marked as verified.");
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <p className="pill">Supplier Verification</p>
        <h1 className="display-font mt-4 text-4xl font-bold">Trust Scoring and Verification Controls</h1>
        <p className="mt-3 text-slate-700">Verification combines profile quality, documents, and admin review workflows.</p>

        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-600">Current status</p>
          <p className="mt-1 text-lg font-bold capitalize text-slate-900">{verificationStatus}</p>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold" onClick={requestReview}>Request Review</button>
          <button className="rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-white" onClick={markVerified}>Mark Verified</button>
          <Link href="/admin-supplier-verification" className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold">Admin Verification Queue</Link>
        </div>

        <p className="mt-3 text-sm text-slate-600">{status}</p>
      </section>
    </main>
  );
}

