"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Baby, Clock, CheckCircle, ArrowsLeftRight, ShieldCheck, DownloadSimple, Trash } from '@phosphor-icons/react';
import DiscreetSettings from '@/components/DiscreetSettings';
import LanguageSelector from '@/components/LanguageSelector';
import { useLanguage } from '@/context/LanguageContext';
import { VOICE_LANGS, VOICE_LANG_KEY, VOICE_STYLES, VOICE_STYLE_KEY, getVoiceLang, getVoiceStyle, setVoiceEnabled as updateVoiceEnabled, speak, voiceEnabled as isVoiceEnabled, type VoiceStyle } from '@/lib/voice';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: void | any;
  mode: 'her' | 'pregnancy';
  currentData: any; // The profile data
}

export default function SettingsModal({ isOpen, onClose, mode, currentData }: SettingsModalProps) {
  const { language, t } = useLanguage();
  const router = useRouter();
  const [formData, setFormData] = useState<any>({});
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [voiceLang, setVoiceLang] = useState('en-IN');
  const [voiceStyle, setVoiceStyle] = useState<VoiceStyle>('girl');
  const [privateMode, setPrivateMode] = useState(false);
  const [privacyMsg, setPrivacyMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setFormData(currentData || {});
      setVoiceEnabled(isVoiceEnabled());
      setVoiceLang(getVoiceLang());
      setVoiceStyle(getVoiceStyle());
      setPrivacyMsg(null);
      fetch('/api/consent').then(r => r.json()).then(d => setPrivateMode(d?.consent?.privateMode === true)).catch(() => {});
    }
  }, [isOpen, currentData]);

  useEffect(() => {
    const syncVoice = (e?: any) => {
      if (typeof e?.detail?.enabled === 'boolean') setVoiceEnabled(e.detail.enabled);
      else setVoiceEnabled(isVoiceEnabled());
    };
    window.addEventListener('sakhi-voice-toggled', syncVoice);
    window.addEventListener('storage', syncVoice);
    return () => {
      window.removeEventListener('sakhi-voice-toggled', syncVoice);
      window.removeEventListener('storage', syncVoice);
    };
  }, []);

  const togglePrivateMode = async () => {
    const next = !privateMode;
    setPrivateMode(next);
    try {
      const res = await fetch('/api/consent', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ privateMode: next }),
      });
      if (!res.ok) throw new Error();
      setPrivacyMsg(next ? 'Private mode on. Chats stay off Google.' : 'Private mode off.');
    } catch {
      setPrivateMode(!next);
      setPrivacyMsg('Could not change private mode. Please try again.');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    setIsSaving(true);
    
    // Save voice setting
    localStorage.setItem('sakhi_voice_enabled', voiceEnabled.toString());
    try {
      await fetch('/api/preferences', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          voiceEnabled,
          voiceName: voiceStyle === 'girl' ? 'Kore' : 'Aoede',
        }),
      });
    } catch {
      // non-blocking
    }
    const trimmedName = formData.preferred_name ? formData.preferred_name.trim() : '';
    if (trimmedName) {
      localStorage.setItem('sakhi_preferred_name', trimmedName);
      if (typeof document !== 'undefined') {
        document.cookie = `sakhi_preferred_name=${encodeURIComponent(trimmedName)}; path=/; max-age=31536000`;
        // The profile documents themselves are updated server-side by /api/update-profile
      }
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('sakhi-name-updated', { detail: { name: trimmedName } }));
        window.dispatchEvent(new CustomEvent('sakhi_name_updated', { detail: { name: trimmedName } }));
      }
    }
    
    // Save profile data
    try {
      await fetch('/api/update-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, profile: formData })
      });
      
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        onClose();
        window.location.reload(); // Quickest way to refresh all components and charts
      }, 1000);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRestartSetup = async () => {
    // Forget both mode profiles server-side so onboarding runs again
    try {
      await fetch('/api/update-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'restart' })
      });
    } catch (e) {
      console.error(e);
    }
    router.push("/onboarding");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }} 
            animate={{ opacity: 1, scale: 1, y: 0 }} 
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[92%] sm:w-full max-w-lg bg-white border-2 border-pink-200/90 shadow-[0_20px_60px_rgba(244,114,182,0.22)] z-50 rounded-3xl md:rounded-[2.5rem] overflow-hidden max-h-[90vh] flex flex-col"
          >
            <div className="p-4 sm:p-6 border-b border-black/5 flex items-center justify-between bg-pink-50/50 shrink-0">
              <h2 className="text-xl sm:text-2xl font-semibold text-plum-900">{t("settings.title")}</h2>
              <button onClick={onClose} className="p-2 rounded-full hover:bg-black/5 text-plum-900/60">
                <X weight="bold" className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            </div>

            <div className="p-4 sm:p-8 space-y-6 sm:space-y-8 flex-1 overflow-y-auto custom-scrollbar">
              
              <DiscreetSettings />

              {/* Voice Settings */}
              <div>
                <h3 className="text-base sm:text-lg font-medium text-plum-900 flex items-center gap-2 mb-3 sm:mb-4">
                  <User weight="duotone" className="text-pink-500" /> {t("settings.voiceSection")}
                </h3>
                <div className="flex items-center justify-between p-3.5 sm:p-4 bg-gray-50 rounded-2xl border border-black/5">
                  <div>
                    <p className="font-medium text-sm sm:text-base text-plum-900">{t("settings.voiceReplies")}</p>
                    <p className="text-xs sm:text-sm text-plum-900/60">{t("settings.voiceAloudHint")}</p>
                  </div>
                  <button 
                    type="button"
                    onClick={() => {
                      const next = !voiceEnabled;
                      setVoiceEnabled(next);
                      updateVoiceEnabled(next);
                    }}
                    aria-pressed={voiceEnabled}
                    className={`w-12 sm:w-14 h-7 sm:h-8 rounded-full p-1 transition-colors ${voiceEnabled ? 'bg-pink-500' : 'bg-gray-200'}`}
                  >
                    <div className={`w-5 sm:w-6 h-5 sm:h-6 rounded-full bg-white shadow-sm transition-transform ${voiceEnabled ? 'translate-x-5 sm:translate-x-6' : 'translate-x-0'}`} />
                  </button>
                </div>
                <div className="mt-2 p-3.5 sm:p-4 bg-gray-50 rounded-2xl border border-black/5 space-y-3">
                  <LanguageSelector
                    variant="expanded"
                    onSelect={(lang) => {
                      setVoiceLang(lang.bcp47);
                    }}
                  />
                  <div className="flex items-center justify-between pt-1 border-t border-black/5">
                    <span className="text-xs text-plum-900/60">{t("settings.previewVoiceGreeting")}</span>
                    <button
                      type="button"
                      onClick={() => speak(t("settings.testVoiceGreeting", { name: formData.preferred_name || t("common.friend") }))}
                      className="rounded-xl border border-pink-200 bg-white px-3 py-1.5 text-xs font-medium text-pink-700 hover:bg-pink-50 transition-colors shadow-sm cursor-pointer"
                    >
                      {t("settings.testVoice")}
                    </button>
                  </div>
                </div>
                <div className="mt-2 flex items-center justify-between gap-3 p-3.5 sm:p-4 bg-gray-50 rounded-2xl border border-black/5">
                  <div className="min-w-0">
                    <p id="voice-style-label" className="font-medium text-sm sm:text-base text-plum-900">{t("settings.voiceStyle")}</p>
                    <p className="text-xs sm:text-sm text-plum-900/60">{t("settings.tapTestHint")}</p>
                  </div>
                  <div role="radiogroup" aria-labelledby="voice-style-label" className="inline-flex shrink-0 rounded-xl border border-black/10 bg-white p-1">
                    {VOICE_STYLES.map(s => {
                      const on = s.code === voiceStyle;
                      return (
                        <button
                          key={s.code}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          onClick={() => {
                            setVoiceStyle(s.code);
                            try { localStorage.setItem(VOICE_STYLE_KEY, s.code); } catch { /* ignore */ }
                          }}
                          className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300 ${on ? 'bg-pink-500 text-white' : 'text-plum-900/70 hover:bg-pink-50'}`}
                        >
                          {s.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Profile Data - Only Name can be changed */}
              <div>
                <h3 className="text-base sm:text-lg font-medium text-plum-900 flex items-center gap-2 mb-3 sm:mb-4">
                  <User weight="duotone" className="text-pink-500" /> 
                  {t("settings.personalProfile")}
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-plum-900/80 mb-1">{t("settings.preferredName")}</label>
                    <input 
                      type="text" name="preferred_name"
                      value={formData.preferred_name || ''} 
                      onChange={handleChange}
                      placeholder={t("auth.fullNamePlaceholder")}
                      className="w-full p-3 rounded-xl border border-black/10 focus:ring-2 focus:ring-pink-300 outline-none text-sm sm:text-base"
                    />
                    <p className="text-[11px] sm:text-xs text-plum-900/50 mt-1">
                      {t("settings.preferredNameHint")}
                    </p>
                  </div>
                </div>
              </div>

              {/* Switch to Mom Mode - Dedicated Square Box */}
              <div className="pt-2">
                <div className="p-4 sm:p-5 rounded-2xl border-2 border-pink-200/90 bg-pink-50/60 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center gap-2 mb-1.5">
                    <ArrowsLeftRight weight="bold" className="text-pink-600 w-5 h-5" />
                    <h3 className="text-sm sm:text-base font-semibold text-plum-900">
                      {mode === 'her' ? t("settings.switchMomTitle") : t("settings.switchHerTitle")}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-plum-900/70 mb-3 sm:mb-4 leading-relaxed">
                    {mode === 'her' 
                      ? t("settings.switchMomDesc")
                      : t("settings.switchHerDesc")}
                  </p>
                  <button 
                    type="button"
                    onClick={() => {
                      onClose();
                      const targetMode = mode === 'her' ? 'mom' : 'her';
                      const activeTarget = mode === 'her' ? 'pregnancy' : 'her';
                      localStorage.setItem('sakhi_active_mode', activeTarget);
                      document.cookie = `sakhi_active_mode=${activeTarget}; path=/; max-age=31536000`;
                      router.push(`/onboarding?mode=${targetMode}&switch=true`);
                    }}
                    className="w-full py-3 sm:py-3.5 px-4 rounded-xl font-semibold text-white bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 transition-[background-color,box-shadow,transform] shadow-md flex items-center justify-center gap-2.5 cursor-pointer group text-sm sm:text-base"
                  >
                    <Baby weight="bold" className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    <span className="tracking-wide">
                      {mode === 'her' ? t("settings.switchMomTitle") : t("settings.switchHerTitle")}
                    </span>
                  </button>
                </div>

                {/* Privacy & data controls */}
                <div className="rounded-2xl border border-plum-900/10 bg-white/70 p-4 sm:p-5">
                  <div className="flex items-center gap-2 mb-1">
                    <ShieldCheck weight="duotone" className="w-5 h-5 text-pink-500" />
                    <h3 className="font-semibold text-plum-900 text-sm sm:text-base">{t("settings.privacySection")}</h3>
                  </div>
                  <div className="flex items-center justify-between gap-3 mb-3 p-3 rounded-xl bg-pink-50/60 border border-pink-100">
                    <div>
                      <p className="font-medium text-sm text-plum-900">{t("settings.privateMode")}</p>
                      <p className="text-xs text-plum-900/60">{t("settings.privateModeHint")}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={privateMode}
                      aria-label="Private mode"
                      onClick={togglePrivateMode}
                      className={`shrink-0 w-12 h-7 rounded-full p-1 transition-colors ${privateMode ? 'bg-pink-500' : 'bg-gray-200'}`}
                    >
                      <div className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${privateMode ? 'translate-x-5' : 'translate-x-0'}`} />
                    </button>
                  </div>
                  {privacyMsg && <p className="text-xs text-plum-900/70 mb-3" aria-live="polite">{privacyMsg}</p>}
                  <p className="text-xs sm:text-sm text-plum-900/60 mb-3">
                    {t("settings.downloadDeleteHint")}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <a
                      href="/api/export-data"
                      className="flex items-center justify-center gap-2 rounded-xl border border-plum-900/15 py-2.5 text-sm font-medium text-plum-900 hover:bg-plum-900/5"
                    >
                      <DownloadSimple weight="bold" className="w-4 h-4" /> {t("settings.downloadData")}
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(t("settings.confirmDeleteAll"))) {
                          window.location.href = '/reset';
                        }
                      }}
                      className="flex items-center justify-center gap-2 rounded-xl border border-red-200 py-2.5 text-sm font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash weight="bold" className="w-4 h-4" /> {t("settings.deleteAllData")}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 sm:p-6 border-t border-black/5 bg-gray-50 flex items-center justify-end shrink-0">
              <div className="flex gap-2">
                <button onClick={onClose} className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl text-sm sm:text-base font-medium text-plum-900/70 hover:bg-black/5 transition-colors cursor-pointer">
                  {t("common.cancel")}
                </button>
                <button onClick={handleSave} disabled={isSaving || showSuccess} className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl text-sm sm:text-base font-medium text-white bg-pink-500 hover:bg-pink-600 transition-colors flex items-center gap-2 cursor-pointer">
                  {showSuccess ? <><CheckCircle weight="bold" /> {t("settings.savedSuccess")}</> : (isSaving ? t("common.saving") : t("settings.saveSettings"))}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
