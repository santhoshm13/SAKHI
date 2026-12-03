"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { DownloadSimple, House, Printer, SignOut, UsersThree } from "@phosphor-icons/react";
import { sakhiSignOut } from "@/lib/clientSignOut";
import { useLanguage } from "@/context/LanguageContext";

export interface Viewer { org: string; role: string; area: string; email?: string }

/** Avatar button with a menu, styled like the app's account menu: who is signed in, their area, and actions. */
export function ProfileMenu({ viewer, area, source, updated, onExport, onPrint }: {
  viewer: Viewer; area: string; source: string; updated: string; onExport: () => void; onPrint: () => void;
}) {
  const { t, currentMeta } = useLanguage();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const click = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    document.addEventListener("mousedown", click);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", click); document.removeEventListener("keydown", key); };
  }, [open]);

  const initials = viewer.org.split(/\s+/).filter(w => /^[A-Za-z]/.test(w)).slice(0, 2).map(w => w[0]).join("").toUpperCase() || "S";
  const rows: [string, string][] = [
    [t("sense.profile.area"), area],
    [t("sense.profile.language"), currentMeta.nativeName],
    [t("sense.profile.source"), source],
  ];
  const item = "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-plum-900/80 hover:bg-plum-900/5 hover:text-plum-900 transition-colors cursor-pointer text-left";

  return (
    <div ref={box} className="relative">
      <button ref={button} type="button" aria-haspopup="menu" aria-expanded={open} aria-label={t("sense.profile.menu")} onClick={() => setOpen(o => !o)}
        className="w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden bg-white/80 border-2 border-pink-300/60 shadow-[0_4px_16px_rgba(244,114,182,0.2)] flex items-center justify-center cursor-pointer hover:border-pink-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lavender-500">
        <span className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-pink-200 to-purple-200 text-sm font-semibold text-plum-900">{initials}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-72 rounded-2xl bg-white/95 backdrop-blur-xl border border-pink-100 shadow-[0_16px_40px_rgba(45,27,54,0.15)] p-2 z-[80]">
            <div className="px-3 py-3 border-b border-plum-900/5 mb-1">
              <p className="text-sm font-semibold text-plum-900 truncate">{viewer.org}</p>
              <p className="text-xs text-plum-900/55 truncate">{t(`sense.profile.roles.${viewer.role}`, viewer.role)}{viewer.email && <> · {viewer.email}</>}</p>
            </div>
            <dl className="px-3 py-2 space-y-1.5 text-xs">
              {rows.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3">
                  <dt className="text-plum-900/55">{k}</dt>
                  <dd className="text-right font-medium text-plum-900">{v}</dd>
                </div>
              ))}
              <p className="pt-1 text-plum-900/55">{updated}</p>
            </dl>
            <div className="h-px bg-plum-900/5 my-1" />
            <button role="menuitem" className={item} onClick={() => { setOpen(false); onExport(); }}>
              <DownloadSimple className="w-4 h-4" aria-hidden /> {t("sense.exportCsv")}
            </button>
            <button role="menuitem" className={item} onClick={() => { setOpen(false); onPrint(); }}>
              <Printer className="w-4 h-4" aria-hidden /> {t("sense.print")}
            </button>
            {viewer.email && (
              <a role="menuitem" className={item} href="/sense/team">
                <UsersThree className="w-4 h-4" aria-hidden /> {t("asha.team.title")}
              </a>
            )}
            <a role="menuitem" className={item} href="/">
              <House className="w-4 h-4" aria-hidden /> {t("menu.homePage")}
            </a>
            {viewer.email && (
              <button role="menuitem" className={`${item} text-rose-600 hover:text-rose-700 hover:bg-rose-50`} onClick={() => sakhiSignOut({ signedIn: true })}>
                <SignOut className="w-4 h-4" aria-hidden /> {t("header.signOut")}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
