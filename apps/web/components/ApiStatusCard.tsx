"use client";

import { useEffect, useState } from "react";
import { MetricCard } from "./MetricCard";
import { health } from "../lib/api";

type ApiStatusCardProps = {
  initialStatus: string;
  delay?: string;
};

export function ApiStatusCard({ initialStatus, delay }: ApiStatusCardProps) {
  const [status, setStatus] = useState(initialStatus.toUpperCase());

  useEffect(() => {
    let cancelled = false;

    async function refreshHealth() {
      try {
        const result = await health();
        if (!cancelled) {
          setStatus(result.status.toUpperCase());
        }
      } catch {
        if (!cancelled) {
          setStatus("DOWN");
        }
      }
    }

    void refreshHealth();
    const id = window.setInterval(() => {
      void refreshHealth();
    }, 8000);

    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);

  return <MetricCard label="API Status" value={status} delay={delay} />;
}
