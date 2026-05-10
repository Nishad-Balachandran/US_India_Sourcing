"use client";

import { useEffect, useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import {
  loadBuyerWorkflowState,
  requestHumanApprovalToken,
  requireHumanApproval,
} from "../../lib/buyerWorkflowState";
import { acceptSupplierOrder, listSupplierOrders, type SupplierOrder } from "../../lib/api";
import { saveSupplierWorkflowState } from "../../lib/supplierWorkflowState";

export default function SupplierOrdersPage() {
  const [apiKey, setApiKey] = useState("");
  const [rows, setRows] = useState<SupplierOrder[]>([]);
  const [status, setStatus] = useState("Review and accept incoming orders");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const stored = loadBuyerWorkflowState();
    setApiKey(stored.apiKey);
  }, []);

  useEffect(() => {
    const normalizedApiKey = apiKey.trim();
    if (!normalizedApiKey) return;
    void refreshOrders(normalizedApiKey);
  }, [apiKey]);

  async function refreshOrders(key: string) {
    setLoading(true);
    try {
      const response = await listSupplierOrders(key, 30);
      setRows(response.orders);
      setStatus(`Loaded ${response.orders.length} orders from API.`);
    } catch (error) {
      setStatus(error instanceof Error ? `Failed to load orders: ${error.message}` : "Failed to load orders");
    } finally {
      setLoading(false);
    }
  }

  async function acceptOrder(id: string) {
    const normalizedApiKey = apiKey.trim();
    if (!normalizedApiKey) {
      setStatus("API key is required. Complete buyer onboarding first or paste key.");
      return;
    }

    let approvalId: string | null = null;
    try {
      approvalId = await requestHumanApprovalToken(
        normalizedApiKey,
        "Supplier Orders",
        "Accept buyer order",
      );
    } catch (error) {
      setStatus(error instanceof Error ? `Approval failed: ${error.message}` : "Approval failed");
      return;
    }

    if (!approvalId && !requireHumanApproval("Supplier Orders", "Accept buyer order")) {
      setStatus("Human approval required. Order not accepted.");
      return;
    }
    if (!approvalId) {
      setStatus("Backend approval token is required for order acceptance.");
      return;
    }

    setLoading(true);
    try {
      await acceptSupplierOrder(normalizedApiKey, id, approvalId);
      saveSupplierWorkflowState({ orderId: id });
      await refreshOrders(normalizedApiKey);
      setStatus(`Order ${id} accepted.`);
    } catch (error) {
      setStatus(error instanceof Error ? `Order accept failed: ${error.message}` : "Order accept failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <h1 className="display-font text-4xl font-bold">Supplier Orders</h1>
        <input
          className="mt-4 h-11 w-full rounded-xl border border-slate-300 px-3"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="x-api-key"
        />
        <p className="mt-2 text-sm text-slate-600">{status}</p>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2">Order ID</th>
                <th className="py-2">Buyer</th>
                <th className="py-2">Product</th>
                <th className="py-2">Quantity</th>
                <th className="py-2">Status</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-slate-100">
                  <td className="py-2">{row.id}</td>
                  <td className="py-2">{row.buyer}</td>
                  <td className="py-2">{row.product}</td>
                  <td className="py-2">{row.quantity}</td>
                  <td className="py-2 capitalize">{row.status}</td>
                  <td className="py-2">
                    <button
                      className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold disabled:opacity-50"
                      onClick={() => acceptOrder(row.id)}
                      disabled={loading}
                    >
                      Accept
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
