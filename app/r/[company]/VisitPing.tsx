"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Reports the visit from the browser, then goes to the home page. Doing it here and not on
 * the server keeps most mail scanners and link previews (no JavaScript) from sending an email.
 */
export function VisitPing({ company }: { company: string }) {
  const router = useRouter();

  useEffect(() => {
    if (!navigator.webdriver) {
      fetch("/api/visit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company }),
        keepalive: true,
      }).catch(() => {});
    }
    router.replace("/");
  }, [company, router]);

  return null;
}
