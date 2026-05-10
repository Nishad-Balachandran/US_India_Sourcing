"use client";

import { useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("Enter credentials");

  function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim() || !password.trim()) {
      setStatus("Email and password are required.");
      return;
    }
    setStatus("Login flow scaffolded. Integrate auth provider/API next.");
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <p className="pill">Login</p>
        <h1 className="display-font mt-4 text-4xl font-bold">Access Buyer, Supplier, or Admin Workspaces</h1>

        <form className="mt-6 grid gap-4" onSubmit={handleLogin}>
          <label className="grid gap-1 text-sm font-semibold text-slate-700">
            Email
            <input
              className="h-11 rounded-xl border border-slate-300 bg-white px-3"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@company.com"
            />
          </label>

          <label className="grid gap-1 text-sm font-semibold text-slate-700">
            Password
            <input
              className="h-11 rounded-xl border border-slate-300 bg-white px-3"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
            />
          </label>

          <button className="w-fit rounded-xl bg-ink px-5 py-2.5 text-white font-semibold" type="submit">
            Login
          </button>
        </form>

        <p className="mt-4 rounded-xl bg-mist px-3 py-2 text-sm font-semibold text-slate-700">{status}</p>
      </section>
    </main>
  );
}
