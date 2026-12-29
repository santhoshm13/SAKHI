"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useLanguage } from "@/context/LanguageContext";
import { OUTBOX_EVENT, flushOutbox, identifyOutbox } from "@/lib/outbox";

export default function OutboxSync() {
  const { t } = useLanguage();
  const route = usePathname();
  const { data: session } = useSession();
  const [{ pending, failed }, setState] = useState({ pending: 0, failed: false });

  useEffect(() => {
    if (route === "/" || route === "/login" || route === "/signup") return;
    let active = true;
    let ready = false;
    const update = (e: Event) => setState((e as CustomEvent).detail);
    const sync = async () => {
      if (!ready) {
        try {
          const response = await fetch("/api/me", { cache: "no-store" });
          const me = await response.json();
          if (!active || !response.ok || !me.syncId) return;
          identifyOutbox(me.syncId);
          ready = true;
        } catch { return; }
      }
      await flushOutbox();
    };
    window.addEventListener(OUTBOX_EVENT, update);
    void sync();
    window.addEventListener("online", sync);
    window.addEventListener("focus", sync);
    const timer = setInterval(() => void sync(), 30000);
    return () => {
      active = false;
      window.removeEventListener("online", sync);
      window.removeEventListener("focus", sync);
      identifyOutbox("");
      window.removeEventListener(OUTBOX_EVENT, update);
      clearInterval(timer);
    };
  }, [route, session?.user?.email]);

  if (!pending && !failed) return null;
  return (
    <div role="status" className="no-print fixed bottom-4 left-4 z-50 max-w-[90vw] rounded-2xl bg-plum-900 px-4 py-2 text-xs text-cream shadow-lg">
      {failed ? t("maternal.failed") : t("maternal.pending") + " · " + pending}
      {pending > 0 && <button type="button" className="ml-3 underline" onClick={() => void flushOutbox()}>{t("common.retry")}</button>}
    </div>
  );
}
