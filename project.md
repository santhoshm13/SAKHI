# SAKHI — Complete Project Documentation & Technical Master Reference

> **“Every other dashboard shows you data. SAKHI shows you tomorrow’s problem.”**
>
> *SAKHI (meaning “friend” in Hindi) is an offline-resilient, multilingual menstrual, hormonal, maternal, and postnatal health companion built for India—spanning period care, hygiene, anaemia and PCOS screening in **Her Mode**, continuing seamlessly into pregnancy, delivery preparation, and infant care in **Mom Mode**, connected to **ASHA workers**, NGOs, and **District/Sense analytics** across **Web (Next.js 15)**, **Android/iOS (Expo React Native)**, and a **FastAPI ML microservice**.*

> **Medical Disclaimer:** SAKHI supports care and screening; it does **not** diagnose, prescribe, or replace a clinician. Every warning sign points to a doctor, a hospital, or Indian emergency helplines (**112**, **108**, **102**, **104**, **181**, **Tele-MANAS 14416**).

*Documentation generated directly from the live repository codebase (`main` at commit `ad1bbe6`, 2026-12-27).*

---

## Table of Contents

1. [Executive Summary & Identity](#1-executive-summary--identity)
2. [Problem, Personas & Public-Health Context](#2-problem-personas--public-health-context)
3. [Competition, Team, Traction & Roadmap](#3-competition-team-traction--roadmap)
4. [Complete Feature Matrix](#4-complete-feature-matrix)
   - [4.1 Her Mode (Cycles, Period Care & Hormones)](#41-her-mode-cycles-period-care--hormones)
   - [4.2 Mom Mode (Pregnancy & Postnatal Care)](#42-mom-mode-pregnancy--postnatal-care)
   - [4.3 Shared Features (Both Modes)](#43-shared-features-both-modes)
   - [4.4 Community, ASHA, Sense & Admin Layers](#44-community-asha-sense--admin-layers)
   - [4.5 Public Pages, Contact & Demo Mode](#45-public-pages-contact--demo-mode)
5. [System Architecture & Tech Stack](#5-system-architecture--tech-stack)
6. [Web Application (`frontend/`)](#6-web-application-frontend)
   - [6.1 Configuration, Security Headers & Environment Variables](#61-configuration-security-headers--environment-variables)
   - [6.2 All 16 Web Routes & Pages](#62-all-16-web-routes--pages)
   - [6.3 Complete API Reference (All 50 Routes)](#63-complete-api-reference-all-50-routes)
   - [6.4 Domain Libraries & Algorithms (`frontend/lib/`)](#64-domain-libraries--algorithms-frontendlib)
   - [6.5 Web Components & Hooks Inventory](#65-web-components--hooks-inventory)
7. [Mobile Application (`mobile/` — Android & iOS)](#7-mobile-application-mobile--android--ios)
   - [7.1 Configuration, Dependencies & EAS Profiles](#71-configuration-dependencies--eas-profiles)
   - [7.2 All 23 Mobile Screens](#72-all-23-mobile-screens)
   - [7.3 All 68 Mobile Components](#73-all-68-mobile-components)
   - [7.4 Mobile Libraries & Theme System](#74-mobile-libraries--theme-system)
   - [7.5 Shared Code Sync (`43/43` Verified Exact Match)](#75-shared-code-sync-4343-verified-exact-match)
   - [7.6 Android APK CI/CD Pipeline](#76-android-apk-cicd-pipeline)
8. [Machine Learning Service (`ai-health-app/ml-service/`) & Statistical Models](#8-machine-learning-service-ai-health-appml-service--statistical-models)
   - [8.1 Service Runtime & Parity Architecture](#81-service-runtime--parity-architecture)
   - [8.2 Model 1: `maternal_risk` (BP/Sugar/HR Pregnancy Risk)](#82-model-1-maternal_risk-bpsugarhr-pregnancy-risk)
   - [8.3 Model 2: `diabetes_risk` (Diabetes Tendency Proxy)](#83-model-2-diabetes_risk-diabetes-tendency-proxy)
   - [8.4 Model 3: `pcos_symptom` (Kerala PCOS Symptom Screen)](#84-model-3-pcos_symptom-kerala-pcos-symptom-screen)
   - [8.5 Rule-Based Clinical Screens & Overrides](#85-rule-based-clinical-screens--overrides)
   - [8.6 Bayesian Next-Period Cycle Forecaster](#86-bayesian-next-period-cycle-forecaster)
   - [8.7 Clinical Thresholds & Lab Cutoffs](#87-clinical-thresholds--lab-cutoffs)
9. [Conversational AI Engine, Safety Guardrails & Voice Pipeline](#9-conversational-ai-engine-safety-guardrails--voice-pipeline)
   - [9.1 Multi-Stage Chat Orchestration Pipeline](#91-multi-stage-chat-orchestration-pipeline)
   - [9.2 Gemini Multi-Key Pool & Local LLM Fallback](#92-gemini-multi-key-pool--local-llm-fallback)
   - [9.3 Gemini Tool Definitions & Auto-Loggers](#93-gemini-tool-definitions--auto-loggers)
   - [9.4 Deterministic Safety Guardrails (Pre-AI)](#94-deterministic-safety-guardrails-pre-ai)
   - [9.5 Topic / Scope Firewall & Prompt-Injection Defense](#95-topic--scope-firewall--prompt-injection-defense)
   - [9.6 Offline Extraction & Knowledge Base](#96-offline-extraction--knowledge-base)
   - [9.7 Voice TTS/STT & Avatar Lip-Sync Pipeline](#97-voice-ttsstt--avatar-lip-sync-pipeline)
   - [9.8 Dynamic & Chat Translation Caching](#98-dynamic--chat-translation-caching)
10. [Multilingual Support (All 9 Languages Including Odia)](#10-multilingual-support-all-9-languages-including-odia)
11. [Database Schema, Storage Tiers & Supabase Security Hardening](#11-database-schema-storage-tiers--supabase-security-hardening)
    - [11.1 Three-Tier Storage Architecture](#111-three-tier-storage-architecture)
    - [11.2 All 11 PostgreSQL Tables & Document Store Kinds](#112-all-11-postgresql-tables--document-store-kinds)
    - [11.3 RLS Migrations & Privilege Hardening](#113-rls-migrations--privilege-hardening)
    - [11.4 Security Audit Results & Remaining Risks](#114-security-audit-results--remaining-risks)
12. [Offline Resilience Matrix](#12-offline-resilience-matrix)
13. [Automated Testing, Root Scripts & Verification](#13-automated-testing-root-scripts--verification)
14. [Business Model, Unit Economics & Care Store](#14-business-model-unit-economics--care-store)
15. [Market Landscape, Competitors, Partners & Research Citations](#15-market-landscape-competitors-partners--research-citations)
16. [Repository Structure & Media/Deck Assets](#16-repository-structure--mediadeck-assets)
17. [Getting Started & Deployment](#17-getting-started--deployment)
18. [Known Bugs, Legacy-Doc Discrepancies & Pending Items](#18-known-bugs-legacy-doc-discrepancies--pending-items)

---

## 1. Executive Summary & Identity

- **Project Name:** SAKHI (*“friend”* in Hindi)
- **Primary Value Proposition:** *“SAKHI turns a woman's everyday period check-ins into practical period care, early warnings and a doctor-ready history, in her own language, even offline.”*
- **Primary Repository:** `https://github.com/santhoshm13/SAKHI`
- **Live Web Deployment:** `https://sakhi1.vercel.app`
- **Live Simulated District Analytics Demo:** `https://sakhi1.vercel.app/sense-demo`
- **Latest Android APK Release Asset:** `https://github.com/santhoshm13/SAKHI/releases/download/android-latest/sakhi.apk` (tag: `android-latest`)
- **Team / Contact:** Team **FAB4** (also referenced in `README.md` as *NextGen Creators*), ID `DDMHS-14`, Chennai Institute of Technology, Tamil Nadu
  - Email: `balajisabk32@gmail.com`
  - Phone / WhatsApp: `+91 94887 10032` (`https://wa.me/919488710032`)
- **Maturity Stage:** Working full-stack prototype across Web + Android/iOS + ML API (**TRL 5–6**; no large-scale real-user clinical pilot completed yet).
- **IP Status:** None filed yet; trademark filing for SAKHI name/logo planned.
- **Core Design Principles:**
  1. **Safety first:** Deterministic red-flag rules execute **before** any AI model or topic classifier sees a message.
  2. **Zero invented readings:** Risk models only score readings the user actually logged; missing inputs report as *not scored*.
  3. **Graceful degradation:** Works without Gemini API keys (offline rule engine + Tesseract OCR), without the FastAPI ML server (byte-identical TypeScript JSON copy), without PostgreSQL (file/cookie fallback in dev), and without mobile internet (offline outbox + cached snapshots).
  4. **Built for Indian realities:** Low-cost/shared phones (Discreet Mode), MCP card/ASHA-measured vitals, `1-0-1` meal-linked tablet prescriptions, Jan Aushadhi Suvidha ₹1 pads, PMMVY/JSY/JSSK/PMSMA schemes, UIP vaccine schedule, HBNC/HBYC visits, **9 Indian languages**, and national helplines (`112`, `108`, `102`, `104`, `181`, `Tele-MANAS 14416`).
  5. **Free-forever safety promise:** All core safety, period care, tracking, red-flag, scheme, vaccine, offline chat, export, and delete features remain free with no ads and no sale of personal data.

---

## 2. Problem, Personas & Public-Health Context

### Key Verified Public-Health Figures (Desk Research, Nov 2026)
| Metric | Value | Source / Note |
|---|---|---|
| Hygienic period protection (women 15–24) | **79.2%** (NFHS-6, 2023–24, provisional) | Up from **77.6%** (NFHS-5, 2019–21); rural **~73%** vs urban **~90%**. ~1 in 5 still lack hygienic protection. |
| Anaemia prevalence (women 15–49) | **57.0%** (NFHS-5, 2019–21) | Up from 53% (NFHS-4); NFHS-6 first fact sheet reportedly omits anaemia. |
| PCOS prevalence in India | **~10%** (Rotterdam criteria) | Pooled 2010–2021 (Bharali et al., *Cureus* 2022, PMC9826643); **5.8%** NIH criteria; adolescents **11–18%** (PMC8560138). |
| School absence during periods | **~1 in 4 girls** | van Eijk et al. (2016) meta-analysis. |
| Tamil Nadu hygiene gap | **~63%** good hygiene practice | Study of 393 rural girls despite ~98% hygienic method use and TN free-pad scheme reaching **1.21 crore** girls/women/year (₹44.15 crore urban extension, 2020). |
| Jan Aushadhi Suvidha pads | **₹1 / pad** | 15,000+ Kendras (2025); **18,000+ Kendras** & **100 crore pads sold** by Jan 2026 (PIB Mar 2025 & Mar 2026). |
| ASHA workers in India | **~10.4 lakh** | Older Jun 2022 count: 10.52 lakh (verify latest on NHM portal). |
| Women aged 15–49 in India | **~35–37 crore** | Census projection (verify). |

### Three Core User Personas (`SUBMISSION.md`)
1. **Kavya (17, small-town school student):** Uses cloth, dries indoors, misses school during periods, encounters bathing/purity myths. Needs period care guides, myth-busting cards, change timer, and supply planning.
2. **Lakshmi (26, rural homemaker sharing husband's phone):** Irregular cycles, fatigue, never tested, prefers Tamil voice. Needs discreet mode (PIN + neutral title), voice responses, anaemia/PCOS pattern watching, and ASHA connection.
3. **Meera (24, first pregnancy, ASHA-supported):** Keeps readings on paper MCP card, needs danger-sign alerts, government scheme eligibility, `1-0-1` IFA/calcium ledger, and automatic transition to newborn/postnatal care after birth.

---

## 3. Competition, Team, Traction & Roadmap

### Competition Context (`FINALE_WIN_PLAN.md`, `PITCH_SCRIPT.md`)
- **Event:** ReFlow 2026 Finale — **Data Analytics Track** (Data-Driven Menstrual Health Systems)
- **Date & Venue:** 4 December 2026, **IIT Bhubaneswar**
- **Team:** Team FAB4 (`DDMHS-14`), Chennai Institute of Technology, Tamil Nadu
- **Self-Assessment (`SCORE_IMPROVEMENT_IDEAS.md`, 18 Nov 2026):** Estimated ~52/100 before field pilot (Problem 60→80, Solution 80→88, Innovation 65→80, Prototype/Validation 45→75, Market/Scalability 50→75, Business Model 20→65, Impact/Roadmap 30→75).

### Early Traction & Collaborations
- **Early users:** 21 early users, 18 active in last 30 days (internal/test accounts filtered via `SAKHI_SENSE_EXCLUDE`).
- **First product collaborator:** **Aram Cotton Napkins** (women-led cotton pad maker, Pallipalayam, Erode, TN; 4.9★ / 293 Google reviews; packs of 16–24 pads for ~₹75; phone/WhatsApp `919498354964`). Agreed Nov 2026, reviewed app & accepted collaboration Dec 2026; commercial commission terms not yet finalized.
- **Clinical & NGO reviews:** 6 NGOs reviewing; a gynaecologist reviewing red-flag rules (unsigned checklist in `CLINICAL_REVIEW.md`).

### Pilot Ask & 12-Month KPIs
- **Pilot funding ask:** **₹14 lakh** (field coordinator, ASHA incentives, training, local-language content, independent evaluation)
- **Institutional asks:** Incubation at **IIT Bhubaneswar REP**; pilot district via **UNICEF**, **Sulabh**, or TN NGOs (Tiruchirappalli/Pudukottai with Gramalaya; Villupuram with Eco Femme/AVAG; Odisha link via KHUSHI scheme); clinical validation with **AIIMS Bhubaneswar**; mentorship on DPDP Act 2023 & CDSCO regulation; Year 1 cloud/AI credits.
- **12-month KPIs:** 1,000 women onboarded, 50 ASHA workers trained, 40% MAU, +10 pp hygienic method use, 70% enough supplies before period, 80% red flags followed up by doctor/ASHA, 50% anaemia flags → Hb test within 60 days, 70% IFA doses on time, school/college days missed halved, satisfaction ≥4/5.

### Phased Roadmap
| Horizon | Milestones |
|---|---|
| **3 months** | Clinician sign-off on red flags, 50-woman pilot (2–4 wks), ASHA field validation, demo video, trademark filing |
| **6 months** | 1,000 women in 1 district, first live district on Sense, deeper regional hygiene content |
| **12 months** | State partnership, 10,000+ users, Indian-data model validation begins |
| **18–24 months** | **ABHA** (Ayushman Bharat Health Account) & NHM integration, additional Indian languages |

---

## 4. Complete Feature Matrix

### 4.1 Her Mode (Cycles, Period Care & Hormones)
| Feature Area | Exact Capabilities & Mechanics |
|---|---|
| **Adaptive Cycle Engine** | Learns personal cycle/period length using median of last 6 starts (`cyclePhase.ts`). Handles `on-track`, `long-period`, `period-ended-early`, `late`, and `very-late` states with confidence tiers (`high` ≤4d var, `medium` ≤8d, `low` >8d/late). `SAME_PERIOD_DAYS = 14` prevents duplicate period splits. |
| **Bayesian Next-Period Forecast** | Normal-Normal model (`ml/cycleForecast.ts`) combining population prior (30d, SD 3d, weight 2 cycles) with MAD outlier removal to output likely date + **80% predictive interval**. Validated on Marquette real cycles (**2.13d MAE** vs 2.81d fixed 28-day). |
| **Fertility Calendar** | Back-dates past ovulation 14 days from next actual period; dynamically widens forecast window (`ceil(spread/3)`, max ±4d) for irregular cycles; pauses forecast when late (`fertility.ts`). |
| **Health Goals (`track \| ttc \| peri`)** | Switch between *just tracking*, *trying for a baby* (fertile window, folic acid, NICE/FOGSI doctor guidance at 12 mo / 6 mo if ≥35 / immediately if irregular/PCOS), and *nearing menopause* (30-day symptom tracker + red flag for bleeding after ≥365 days without period). |
| **Period Care & Hygiene Module** | Guidance for **pads (6h)**, **cloth (6h)**, **tampons (8h)**, **cups (12h)**, and **period underwear (12h)**. Live change timer (`fresh → soon → due → overdue`), supply stock check & shortfall predictor (4 pads/day, 6 on first 2 heavy days), safe disposal rules, infection/TSS warning signs, daily **myth-busting card** (7 myths), low-cost access (**Jan Aushadhi Suvidha ~₹1/pad**, ASHA/PHC, **Aram Cotton Napkins**). |
| **PBAC Blood-Loss Score** | Higham, Shaw & O’Brien (1990) chart (`hygiene.ts`): light=1, half=5, full=20, large clot=+5; score **>100** flags heavy bleeding and suggests doctor + Hb test. |
| **Intraday Pain Logging & Relief Toolkit** | Multi-event pain log per day (`painLog.ts`, up to 48 events/day across Tummy, Lower back, Legs, Head, Breasts; day peak = worst event). Auto-opens **17 evidence-based relief tips** across 7 categories (`heat`, `position`, `breath`, `touch`, `sip`, `calm`, `info`) with rotation, countdown timer, and helped/didn't-help feedback. |
| **PCOS & Pattern Watching** | Symptom-only logistic regression model (`pcos_symptom`, Kerala n=541, **ROC-AUC 0.88**) + **Rotterdam 2003** clinical rules (`pcos`). Month-by-month pattern table (`herInsights.ts`) flags long (>35d), short (<21d), variable (>9d), severe pain (≥7 across ≥2 cycles), heavy flow, spotting, acne+irregularity, fatigue (≥12d), and low mood (≥14d). |
| **Thyroid Symptom Screen** | Rule-based hypo/hyperthyroid screening (`thyroid`) noting serum TSH test is needed to confirm. |
| **Anaemia Watch** | Combines 120-day heavy flow/fatigue/dizziness + PBAC >100 + 6-month lab Hb (`<12` watch/check, `<8` urgent) & ferritin (`<30`) into `clear \| watch \| check \| low` with iron-rich Indian food ideas (`anaemia.ts`). |
| **Pregnancy Test Card** | Surfaces when period is late or TTC past expected cycle length, guiding timely testing and ectopic red flags. |
| **Menstrual Literacy Quiz** | 5 true/false myth quiz (`literacy.ts`) with paired **before vs after 30-day** tracking (`FOLLOWUP_DAYS = 30`). Only score is saved; aggregate index requires ≥5 paired women. |
| **PMS Forecast & Phase Insights** | Predicts upcoming PMS window from past luteal symptoms; summarizes phase-by-phase energy, mood, sleep, and pain trends (`herInsights.ts`, `phaseTips.ts`). |
| **My ASHA Card** | Join/leave linked ASHA worker via 6-char code, toggle `shareName` privacy, request sanitary pads (`MyAshaCard.tsx`). |

### 4.2 Mom Mode (Pregnancy & Postnatal Care)
| Feature Area | Exact Capabilities & Mechanics |
|---|---|
| **Week-by-Week Gestation** | Naegele's rule (280d from LMP, computed in IST `Asia/Kolkata`), live week auto-advancement, trimester progress ring, due-date countdown, and Indian fruit/produce baby-size analogies (weeks 4–40: poppy seed → watermelon). |
| **Provenance-Aware Vitals** | Tracks **BP**, **fasting/post-meal blood sugar**, **weight gain vs IOM 2009 BMI band**, and **1-hr fetal kick counts**. Every reading tags *who measured it* (`self \| mcp_card \| asha \| health_centre \| lab`). Stale-reading reminders nudge fresh BP checks every **28d** (<28w), **14d** (28–36w), **7d** (≥36w), and sugar every **42d** (`readings.ts`). |
| **Pregnancy Risk Screening** | **Preeclampsia/General Maternal Risk** (`maternal_risk`, UCI n=452, ROC-AUC **0.836**) + **ACOG BP thresholds** (≥130/80 watch, ≥140/90 High, ≥160/110 Emergency). **GDM/Diabetes Tendency Proxy** (`diabetes_risk`, Pima n=768, ROC-AUC **0.833**) + **DIPSI ≥140 mg/dL** / ≥200 mg/dL flags. Full explainability factor accordions. |
| **Late Pregnancy Tools** | **Contraction Timer** with *go to hospital now* pattern detection (`checkPattern`; shown on Today ≥28w, Care <28w) and **Hospital Bag Checklist** (≥28w). |
| **Antenatal Appointments** | Timeline synced to `/api/pregnancy-appointments` with monthly reset prompt and checklist completion. |
| **Nutrition & Meals Card** | 22 everyday Indian foods (IFCT 2017 NIN approx.), 10 FAO MDD-W groups, ICMR-NIN 2020 RDAs across `trimester1/2/3` and `lactating`, water intake tracking, tea/coffee iron-absorption warning (1 hr gap). |
| **Government Schemes Matcher** | Eligibility questionnaire covering **PMMVY**, **JSY**, **JSSK**, and **PMSMA** with state-rule disclaimers, claim steps, and ASHA confirmation prompts (`SchemesCard.tsx`). |
| **Seamless Postnatal Transition** | One-tap *“Baby Arrived”* switches Mom Mode into **Postnatal / Infant / Young Child** stages (`recovery` ≤42d, `infant` ≤182d, `older` ≤730d, `done` >730d; 14-day undo; archives prior baby on new pregnancy). |
| **Newborn, Recovery & Growth Care** | Breastfeeding/feed & nappy tracker with left/right side tracking; daily WHO/MoHFW postnatal & newborn danger-sign recovery check; **WHO 2006 weight-for-age** curves (0–24 mo boys/girls, −3 SD to +2 SD, LBW <2.5kg & curve-drop alerts); **16 developmental milestones** (0–24 mo CDC/AAP 2022 + IAP red flags); preterm corrected age (3–16w early). |
| **UIP Vaccines & HBNC/HBYC Visits** | India’s **Universal Immunisation Programme** schedule (Birth, 6w, 10w, 14w, 9m, 16–24m) and **MoHFW HBNC/HBYC home visits** (Days 3/7/14/21/28/42 + 3/6/9/12/15 mo). |

### 4.3 Shared Features (Both Modes)
- **Sakhi Conversational Chat:** Logs vitals, symptoms, period dates, meals, and tablets from natural sentences (*"BP 121/79"*, *"took my iron tablet after dinner"*). Live animated avatar (`SakhiDoll` / `SakhiAvatar` / `PregnancyAvatar`) with lip-sync. Instant safety escalation, topic firewall, 9-language replies & live translation overlay without mutating stored history.
- **Dual-Tier Voice (In & Out):** Web uses Gemini HD TTS (`gemini-2.5-flash-preview-tts`, 24 kHz PCM Web Audio, sentence-chunked prefetch) with browser `SpeechSynthesis` fallback + Web `SpeechRecognition` STT + barge-in interruption + *girl/woman* voice styles. Mobile uses on-device `expo-speech` TTS.
- **Lab Report Photo OCR & Review:** Upload/photograph reports covering **12 lab tests** (`hb`, `fasting_sugar`, `pp_sugar`, `random_sugar`, `hba1c`, `tsh`, `ferritin`, `platelets`, `vitamin_d`, `b12`, `urine_protein`, `bp`). Gemini vision (`gemini-3.5-flash-lite`) reads values; Web falls back automatically to on-device **`tesseract.js`** OCR. Every reading requires user review before saving and is checked against WHO, IADPSG/DIPSI, and ATA cutoffs.
- **Indian Tablet Ledger:** Prescription slot format (`1-0-1`, `1-1-1`, etc.; `morning/afternoon/evening/night` × `before/after/with/empty/any` food rule linked to meal times). Tracks 90-day history, 14-day on-time/late/missed record (`ON_TIME_MIN = 60`), streaks, and chat auto-logging.
- **Mental Health / Mood Check:** Fortnightly **PHQ-4** + PHQ-9 self-harm safety item (`CHECK_EVERY_DAYS = 14`). Crisis responses immediately surface **Tele-MANAS (`14416`)** and **`112`**.
- **Family Alert & Nearby Help:** Up to 3 emergency contacts. Red-flag banner enables one-tap **WhatsApp or SMS** alert with optional on-the-spot location (location is **never stored**). Nearby Help opens Google Maps searches for government hospital, PHC, Jan Aushadhi store, or blood bank + one-tap **`108`**, **`102`**, **`104`**, **`181`**.
- **Doctor Visit Summary & A4 PDF:** One-page clinician brief (`?mode=her|pregnancy&days=30|90|180`) with vitals, labs, tablet adherence, cycle/PCOS patterns, mood flags, and discussion questions. Web renders multi-page **A4 PDF** via `html2canvas-pro` + `jsPDF` (preserving all 9 Indian scripts) inside an **in-app scrollable `PdfPreviewModal`** (`pdfjs-dist` canvas viewer with live page tracking, zoom, fit-width, and direct download). Mobile uses `expo-print` + `expo-sharing`.
- **Discreet Mode (Shared Phones):** 4-digit PIN (salted SHA-256 hash), auto-locks on launch / 60s hidden / manual hide / double-Escape (web), neutral tab title (`"Notes"`), masked notification text (`"Reminder"`), 5 tries → 30s lockout.
- **Offline Outbox Queue:** Up to 200 queued writes (`localStorage` on web, `AsyncStorage` on mobile); retries automatically on reconnect (`online` event / 60s interval); deduplicates superseded `PUT`s.
- **Privacy Controls & DPDP Consent:** Explicit versioned consent (`CONSENT_VERSION = 1`) separating `aiProcessing` and `privateMode` (disabling AI keeps offline rules working), full JSON export (`sakhi-export-v1`), and complete account/data deletion.
- **Authentication:** Web supports Google OAuth, email/password (`scrypt`), 6-digit hashed email password reset (via Resend), and isolated guest mode. Mobile adds native Google Sign-In (`@react-native-google-signin/google-signin`) and 30-day Bearer JWTs.

### 4.4 Community, ASHA, Sense & Admin Layers
- **ASHA Worker Console (`/asha` & `/api/asha/today`):** Authenticated view for linked community health workers showing today's prioritized visit list (`request → pads → hb → quiet`), carry counts (6-pad packs & Hb slips), shareable **6-char join code** (avoids look-alikes `0/O/1/I/L`), separate count for *private-name* women, and monthly totals. Women's emails are never exposed (uses HMAC-SHA256 `womanId`).
- **ASHA Team Management (`/sense/team` & `/api/asha/team`):** Org staff/admins create, view, and remove ASHA workers; re-adding preserves code; cross-org takeover blocked (`409`).
- **SAKHI Sense District Analytics (`/sense`, `/sense-demo`, `/api/sense`):** Real-time 10s-polling NGO/district dashboard (`range = 7 | 30 | 90`, 13-week trends) tracking hygienic method use, **14-day pad shortfall forecast**, anaemia flags, active users, and paired **Menstrual Literacy Index**. Privacy protection: `MIN_GROUP = 5` suppresses counts `1–4` (`<5` / `null`) and rounds remaining counts to `5` (pads to `10`) to prevent differencing attacks. `/sense-demo` runs a deterministic simulated district (**6 villages, 440 women, 75 running out in 14d, 722 pads short, Village C worst at 187, literacy index 47% → 69%**). Includes UTF-8 BOM CSV export preserving `<5` masks.
- **Platform Admin Panel (`/admin` & `/api/admin`):** Server-guarded (`404` for non-admins/signed-out users). Tabs: `overview`, `organisations`, `users`. Shows aggregate counts/last active/check-in counts (never individual health content) and manages `sense_accounts` organisations.

### 4.5 Public Pages, Contact & Demo Mode
- **Landing Page (`/`):** Animated intro overlay (`sakhi-intro-played`), scroll-linked logo, floating petals, Hero, Modes preview, AhaMoment interactive chart, Programs (live fetch from `/api/sense?source=demo&range=30`), TalkToSakhi, Navigation (with `/contact`), and Footer (Team Sakhi email & WhatsApp with confirmation dialog).
- **Contact Page (`/contact`):** Multilingual page prioritizing **WhatsApp (`+91 94887 10032`)** as the primary contact option, alongside direct phone (`tel:+919488710032`), email (`balajisabk32@gmail.com` with copy & Gmail web compose link), and a *"Send a gentle note"* form that opens pre-filled **Gmail web compose** (not `mailto:`) in a new tab, plus `112`/`108` emergency notice.
- **One-Click Demo Accounts (`DEMO.md`, `/api/demo-seed`):** Seeded deterministic personas **Priya** (Her Mode, 3 mo check-ins, irregular 31–38d cycles) and **Meera** (Mom Mode, week 32, rising BP 130s, glucose 148). Requires `confirm: true` to overwrite signed-in user data (`409` otherwise).

---

## 5. System Architecture & Tech Stack

```mermaid
flowchart TB
    subgraph Clients["Client Tier"]
        Web["Next.js 15 Web App (React 19, Tailwind CSS 4)"]
        Mobile["Expo 58 / React Native 0.88 Mobile App (iOS & Android)"]
        OCR["Browser OCR Fallback (tesseract.js)"]
        Outbox["Offline Outbox (localStorage / AsyncStorage)"]
    end

    subgraph WebAPI["Next.js Serverless API Tier (50 Routes)"]
        Auth["Auth (NextAuth v4 + 30d Native JWT + Google + scrypt)"]
        Chat["Chat Engine: Safety -> Scope -> Auto-log -> Gemini -> Local LLM -> Offline"]
        MLProxy["ML Proxy /api/predict/* (6s timeout -> TS JSON fallback)"]
        Store["Unified Store (lib/store.ts)"]
        DocPDF["Doctor Summary + PdfPreviewModal (pdfjs-dist / jsPDF)"]
    end

    subgraph External["Services & AI"]
        Gemini["Google Gemini Pool (@google/genai: Chat, Vision, Translate, TTS)"]
        LocalLLM["Optional OpenAI-Compatible Local LLM (e.g., Ollama)"]
        FastAPI["FastAPI ML Service (:8000 / /api/ml/*) + risk_models.json"]
        Resend["Resend Email API (Password Reset OTP)"]
        ExpoPush["Expo Push Notification Service"]
    end

    subgraph Data["Persistence Tier (3-Tier Fallback)"]
        PG["Supabase PostgreSQL 15 (11 Tables, RLS Migrations)"]
        File["Local Dev JSON Store (.data/)"]
        Cookie["httpOnly Cookie Fallback (~3.8 KB)"]
    end

    Web --> WebAPI
    Web --> OCR
    Web --> Outbox
    Mobile -->|"Bearer JWT + Outbox"| WebAPI
    WebAPI --> Auth
    WebAPI --> Chat
    WebAPI --> MLProxy
    WebAPI --> Store
    Chat --> Gemini
    Chat --> LocalLLM
    MLProxy --> FastAPI
    Auth --> Resend
    WebAPI --> ExpoPush
    Store --> PG
    Store --> File
    Store --> Cookie
```

### Verified Tech Stack
| Layer | Technologies (Exact Versions from Package Manifests) |
|---|---|
| **Web Frontend** | Next.js `^15.1.6` (App Router), React `^19.0.0`, TypeScript `^5.7.3`, Tailwind CSS `^4.0.0` (`@tailwindcss/postcss`), Framer Motion `^11.18.2`, `motion` `^11.15.0`, Anime.js `^3.2.2`, Lenis `^1.3.27`, Recharts `^3.9.2`, `@phosphor-icons/react` `^2.1.7` |
| **Web PDF & OCR** | `tesseract.js` `^7.0.0`, `html2canvas-pro` `^2.6.6`, `jspdf` `^4.2.1`, `pdfjs-dist` `^6.5.438` |
| **Mobile App** | Expo `~58.0.26`, Expo Router `~58.0.32`, React Native `0.88.1`, React `19.3.0`, TypeScript `~6.0.3`, Reanimated `4.7.1`, TanStack Query `^5.108.2`, `phosphor-react-native` `^3.0.6`, `react-native-svg` `15.16.0`, `@react-native-google-signin/google-signin` `^17.0.0`, `expo-secure-store`, `expo-notifications`, `expo-print`, `expo-sharing`, `expo-speech`, `expo-image-picker`, `expo-location`, `expo-haptics`, `expo-crypto` |
| **Auth & Security** | NextAuth `^4.24.14` (Google OAuth + Credentials), Node `crypto.scrypt`, 30-day Bearer JWT, SHA-256 OTP/PIN hashes, HMAC-SHA256 ASHA IDs, Resend email OTP |
| **AI & Voice** | `@google/genai` `^2.11.0` (multi-key failover pool), optional OpenAI-compatible local LLM, Gemini HD TTS (24 kHz PCM), Web Speech API STT/TTS, `expo-speech` |
| **ML Service** | Python `>=3.11,<3.13`, FastAPI `0.115.6`, Uvicorn `0.34.0`, Pydantic `2.10.4`, NumPy `1.26.4`, scikit-learn `1.3.2`, JSON model weights (`risk_models.json`) |
| **Database** | Supabase PostgreSQL 15 via `pg` `^8.22.0` (transaction pooler `:6543`), file & cookie fallbacks |
| **Testing & CI** | Vitest `^3.2.4` (17 test files), `tsc --noEmit`, GitHub Actions (`android-apk.yml`), `scripts/check_parity.py` |
| **Hosting** | Vercel Services (`vercel.json`: Next.js `frontend/` + FastAPI `ai-health-app/ml-service/` mounted at `/api/ml/*`) |

> **Note:** Legacy docs (`ARCHITECTURE.md`, `ai-health-app/README.md`, `SAKHI_TECH_STACK.txt`) mention Express middleware on `:3001`, `.pkl` RandomForest classifiers, Tailwind v3, and Lucide Icons. None of those exist in the live codebase—actual architecture is 2-tier **Next.js + FastAPI + JSON logistic regression** with **Phosphor Icons** and **Tailwind v4**.

---

## 6. Web Application (`frontend/`)

### 6.1 Configuration, Security Headers & Environment Variables
- **`vercel.json`:** Two Vercel services — `ml-service` (`ai-health-app/ml-service`, FastAPI, rewritten at `/api/ml/(.*)`) and `frontend` (`frontend`, Next.js, catch-all `/(.*)`).
- **`next.config.mjs`:**
  - `reactStrictMode: true`, `poweredByHeader: false`, `compress: true`, `productionBrowserSourceMaps: false`, `images.formats: ["image/avif", "image/webp"]`.
  - `experimental.optimizePackageImports`: `["@phosphor-icons/react", "recharts", "framer-motion", "motion", "animejs"]`.
  - Global security headers: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), geolocation=(), microphone=(self), payment=()`, plus `Strict-Transport-Security` (prod).
  - `/api/:path*` headers: `Cache-Control: no-store, max-age=0` + permissive CORS (`Access-Control-Allow-Origin: *`, `Authorization` allowed for mobile app).
- **Environment variables (names only):**
  - *Core/Auth:* `NEXTAUTH_URL`, `NEXTAUTH_SECRET` (required/fail-closed in prod), `AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_ANDROID_CLIENT_ID`, `GOOGLE_IOS_CLIENT_ID`, `RESEND_API_KEY`, `RESET_EMAIL_FROM`.
  - *AI/ML:* `GEMINI_API_KEY`, `GEMINI_API_KEYS` (CSV pool), `GEMINI_API_KEY_1..20`, `GEMINI_MODEL`, `GEMINI_TTS_MODEL` / `GEMINI_VOICE_MODEL`, `SAKHI_AI_DAILY_LIMIT` (default `50`), `LOCAL_LLM_URL`, `LOCAL_LLM_MODEL`, `LOCAL_LLM_API_KEY`, `ML_SERVICE_URL` (`http://127.0.0.1:8000`), `NEXT_PUBLIC_ML_BACKEND_URL`.
  - *Data/Ops:* `DATABASE_URL`, `SAKHI_DB_SESSION_MODE`, `SAKHI_DB_POOL_MAX` (default `4`), `SAKHI_DB_CONNECT_TIMEOUT_MS` (default `20000`), `SAKHI_DATA_DIR` (`.data`), `SAKHI_DISABLE_FILE_STORE`, `SAKHI_TZ` (default `Asia/Kolkata`), `SAKHI_ADMIN_EMAILS`, `SAKHI_SENSE_EXCLUDE`.

### 6.2 All 16 Web Routes & Pages
| Route | File | Access | Purpose |
|---|---|---|---|
| `/` | `app/page.tsx` | Public | Marketing landing page with `IntroOverlay`, `ScrollLogo`, `PetalWind`, `Hero`, `Modes`, `AhaMoment`, `Programs`, `TalkToSakhi`, `Footer` |
| `/login` | `app/login/page.tsx` | Public | Sign-in (`<AuthScreen initialTab="signin" />`) |
| `/signup` | `app/signup/page.tsx` | Public | Sign-up (`<AuthScreen initialTab="signup" />`) |
| `/reset` | `app/reset/page.tsx` | Public | Full client + server wipe, redirects to `/onboarding` |
| `/contact` | `app/contact/page.tsx` | Public | Multilingual Team Sakhi contact page (WhatsApp `+91 94887 10032`, phone, email copy, Gmail web compose form, `112`/`108` emergency notice) |
| `/onboarding` | `app/onboarding/page.tsx` | Auth-gated | Redirects staff to `staffHome` or onboarded users to mode dashboard (unless `?switch=true`); renders `<UnifiedOnboardingChat />` |
| `/her-mode` | `app/her-mode/page.tsx` | Guest / Auth | Her Mode dashboard — 4 hash-synced tabs: `today`, `cycle`, `insights`, `care`; persistent `<SakhiAvatar />` |
| `/pregnancy-mode` | `app/pregnancy-mode/page.tsx` | Guest / Auth | Mom Mode dashboard — 4 hash-synced tabs: `today`, `vitals`, `plan` (becomes Baby after birth), `care`; persistent `<PregnancyAvatar />` |
| `/dashboard` | `app/dashboard/page.tsx` | Guest / Auth | Legacy/unified preview dashboard toggling `HER MODE` / `MOM MODE` |
| `/portal` | `app/portal/page.tsx` | Auth-gated | Classic PostgreSQL portal (`dashboard`, `log`, `history`, `profile`) with DB status badge |
| `/doctor-summary` | `app/doctor-summary/page.tsx` | Guest / Auth | A4 clinical report (`?mode=her\|pregnancy&days=30\|90\|180`), `html2canvas-pro` + `jsPDF` export, `<PdfPreviewModal />` |
| `/sense` | `app/sense/page.tsx` | Org Staff / Admin | Live NGO/district analytics dashboard (polls every 10s, privacy-masked) |
| `/sense-demo` | `app/sense-demo/page.tsx` | Public | Simulated district analytics demo (6 villages, 440 women) |
| `/sense/team` | `app/sense/team/page.tsx` | Org Staff / Admin | `force-dynamic`; ASHA worker team manager (`<AshaTeam />`) |
| `/asha` | `app/asha/page.tsx` | ASHA Worker | `force-dynamic`; ASHA worker today's visit list, carry counts, join code (`<AshaToday />`) |
| `/admin` | `app/admin/page.tsx` | Admin only (`404` otherwise) | `force-dynamic`; `<AdminPanel />` (`overview`, `organisations`, `users`) |

*(Root layout `app/layout.tsx` loads Google Fonts `Geist`, `Instrument Serif`, `Noto Sans Oriya`, and `Pacifico`; `app/loading.tsx` renders `<SakhiLoadingScreen />`.)*

### 6.3 Complete API Reference (All 50 Routes)

#### Auth & Session (8 routes)
| Route | Methods | Rate Limit / Auth | Summary |
|---|---|---|---|
| `/api/auth/[...nextauth]` | `GET, POST` | NextAuth | Google OAuth + Credentials JWT session handler |
| `/api/auth/register` | `POST` | 10/60s per IP | Creates `scrypt` account, saves language pref, claims guest docs (`201`) |
| `/api/auth/native/login` | `POST, OPTIONS` | 10/60s | Mobile email/password login → 30-day Bearer JWT |
| `/api/auth/native/google` | `POST, OPTIONS` | 20/60s | Verifies Google `idToken` (web/Android/iOS client IDs), upserts user, issues 30d JWT |
| `/api/auth/password-reset/request` | `POST` | 5/10m | Always `{ ok: true }` (no enumeration); sends 6-digit OTP via Resend |
| `/api/auth/password-reset/confirm` | `POST` | 10/10m | Verifies SHA-256 OTP (15m TTL, max 5 tries), updates `scrypt` hash |
| `/api/me` | `GET` | Any | Returns auth state, `userId`, `userUuid`, `hasHerProfile`, `hasMomProfile`, `consent`, `preferences`, `storage`, `staffHome` |
| `/api/sign-out` | `POST` | Any | Clears guest/mode cookies; optional `{ eraseGuest: true }` |

#### AI Chat, Voice & Translation (5 routes)
| Route | Methods | Rate Limit | Summary |
|---|---|---|---|
| `/api/ask-sakhi` | `POST` | 20/60s | Her Mode chat (max 2,000 chars) → `runSakhiChat({ mode: 'her' })` |
| `/api/ask-sakhi-pregnancy` | `POST` | 20/60s | Mom Mode chat (max 2,000 chars) → `runSakhiChat({ mode: 'pregnancy' })` |
| `/api/chat-history` | `GET, DELETE` | Owner | Loads/clears `chat_her` / `chat_mom` (`?mode=her\|pregnancy`) |
| `/api/chat-translate` | `POST` | 40/60s | Batch-translates up to 40 messages via cache → Gemini → local LLM |
| `/api/voice/speak` | `POST` | 90/60s | Gemini HD TTS (24 kHz PCM base64; voices `Kore`, `Aoede`, `Puck`, `Charon`, `Fenrir`); `{ fallback: true }` on miss/error |

#### Admin, Sense & ASHA (5 routes)
| Route | Methods | Auth | Summary |
|---|---|---|---|
| `/api/admin` | `GET, POST, DELETE` | Admin (`404` else) | Aggregate user/guest stats (no health content) + `sense_accounts` CRUD |
| `/api/sense` | `GET` | Open (`demo`), Staff/Admin (`live`) | `?source=demo\|live&range=7\|30\|90`; privacy-protected aggregates (`MIN_GROUP = 5`) + literacy index |
| `/api/asha/link` | `GET, PUT, PATCH, POST, DELETE` | Signed-in (`401` guest) | Join/leave ASHA via 6-char code, toggle `shareName`, request pads (max 1 open) |
| `/api/asha/team` | `GET, POST, DELETE` | `senseAccess()` | Manage org's ASHA workers; re-add keeps code; blocks cross-org takeover (`409`) |
| `/api/asha/today` | `GET, POST` | `ashaAccess()` | Prioritized visit list from linked women; `POST { id }` marks item done |

#### Health Tracking, Logs & Profiles (16 routes)
| Route | Methods | Summary |
|---|---|---|
| `/api/dashboard-data` | `GET` | Her Mode `her_profile`, sorted `daily_logs`, `cycle_history`, `onboarded`, `mode`, `storage` |
| `/api/daily-log` | `POST` | Merges Her daily log + appends pain events + `syncPeriodStartFromLog()` (`503` on store busy) |
| `/api/period-start` | `POST` | Runs `update_period_info` tool (UTC+14h IST tolerance, `correction: true`) |
| `/api/pain-log` | `POST, DELETE` | Adds/removes intraday pain events (`0–10`, `PAIN_WHERE`) |
| `/api/onboarding` | `GET, POST` | Reads/patches `her_profile` |
| `/api/pregnancy-data` | `GET` | Live `gestation(saved)`, monthly appointment reset, profile, logs, nutrition, appointments |
| `/api/pregnancy-log` | `POST` | Merges Mom vitals via `mergePregnancyLog()` (`503` on store busy) |
| `/api/pregnancy-appointments` | `POST` | `action: 'reset' \| 'toggle' \| 'add'` or array overwrite |
| `/api/weight` | `GET, POST, DELETE` | Shared `weight_log` (`entries`, `heightCm` 120–220, `preKg` 25–250) |
| `/api/lab-report` | `GET, POST, DELETE` | Up to 300 validated `LabResult`s; pregnancy mode mirrors `fasting_sugar` & `bp` to `pregnancy_logs` |
| `/api/lab-report/read` | `POST` (`maxDuration=30`) | Rate 8/60s. JPEG/PNG/WebP (max 6 MB) → Gemini vision JSON extraction; `{ fallback: true }` triggers browser Tesseract OCR |
| `/api/relief` | `GET, POST` | Rotating cramp relief picker (`?severity=1-10&peek=1`) + helped feedback |
| `/api/user-doc/[kind]` | `GET, PUT` | Allowlisted 9 docs (`tablets`, `checklists`, `family`, `mood_checks`, `postpartum`, `her_goal`, `meals`, `hygiene`, `literacy`); max `60,000` chars (`413`) |
| `/api/update-profile` | `POST` | Updates `her`, `pregnancy` (archives prior baby on `resetData`), or `restart`; syncs `preferred_name` |
| `/api/profile` | `GET, POST` | **Auth `401`.** Reads/updates `users` table (`age` 5–120, `bmi` 10–80, `name`, `phone_number`) |
| `/api/cycle-logs` | `GET, POST` | **Auth `401`.** Legacy PostgreSQL `cycle_logs`; auto-computes `period_length` & `cycle_length` |

#### ML Predictions & Triage (7 routes)
| Route | Methods | Summary |
|---|---|---|
| `/api/predict/cycle` | `POST` | Proxies FastAPI `/predict/cycle` → TS fallback (`?engine=local` forces local) |
| `/api/predict/pcos` | `POST` | Proxies FastAPI `/predict/pcos` → TS fallback |
| `/api/predict/thyroid` | `POST` | Proxies FastAPI `/predict/thyroid` → TS fallback |
| `/api/predict/preeclampsia` | `POST` | Proxies FastAPI `/predict/preeclampsia` → TS fallback |
| `/api/predict/gdm` | `POST` | Proxies FastAPI `/predict/gdm` → TS fallback |
| `/api/model-info` | `GET` | Returns model cards, datasets, sample counts, CV metrics |
| `/api/triage` | `POST` | **Auth `401`.** Rule-based portal triage + wellness advice logged to `triage_logs` |

#### Settings, Privacy, Data, Status & Push (9 routes)
| Route | Methods | Summary |
|---|---|---|
| `/api/preferences` | `GET, PATCH, POST` | Persists `language`, `bcp47`, `direction`, `voiceName`, `voiceEnabled`, `voiceMode` |
| `/api/consent` | `GET, PATCH, POST` | `CONSENT_VERSION = 1`; tracks `{ accepted, version, aiProcessing, privateMode, at }` |
| `/api/doctor-summary` | `GET` | `?mode=her\|pregnancy&days=7..365` (default 90) → clinician summary JSON |
| `/api/export-data` | `GET` | Downloads `sakhi-data-YYYY-MM-DD.json` (`sakhi-export-v1`) |
| `/api/reset-data` | `POST` (`GET` → `/reset`) | Clears cookies, `user_documents`, and 9 PostgreSQL tables in a transaction |
| `/api/demo-seed` | `POST` | Rate 10/60s. Seeds Priya/Meera demo data (`confirm: true` required for signed-in users) |
| `/api/ai-status` | `GET` (`?ping=1`) | Gemini pool counts (no keys), local LLM ping, daily usage, consent flags, storage mode |
| `/api/db-status` | `GET` | PostgreSQL connection status (sanitized errors in prod) |
| `/api/push-token` | `POST, DELETE` | **Auth `401` (non-guest).** Validates `Expo(nent)PushToken[...]` and upserts/deletes in `push_tokens` |

### 6.4 Domain Libraries & Algorithms (`frontend/lib/`)
Key pure-TS domain modules (32 of which are auto-synced to `mobile/lib/shared/`):
- **Core / Infra:** `db.ts`, `store.ts`, `auth.ts`, `sessionUser.ts`, `userAccounts.ts`, `passwordReset.ts`, `rateLimit.ts`, `push.ts`, `outbox.ts`, `discreet.ts`, `gemini.ts`, `clientSignOut.ts`, `demoData.ts`, `formatDate.ts` (includes custom Odia calendar fallback).
- **Her / Cycle / Hygiene:** `cyclePhase.ts`, `fertility.ts`, `herGoal.ts`, `herInsights.ts`, `painLog.ts`, `hygiene.ts` (includes Aram Cotton Napkins entry + Higham 1990 PBAC), `anaemia.ts`, `literacy.ts`, `reliefTips.ts` (17 tips), `phaseTips.ts`.
- **Mom / Postnatal / Shared Health:** `pregnancyWeeks.ts`, `pregnancyLogs.ts`, `postpartum.ts`, `babyGrowth.ts` (WHO 2006 tables), `milestones.ts` (16 milestones), `meals.ts` (22 IFCT foods, ICMR-NIN 2020), `weight.ts` (IOM 2009), `tablets.ts` (`1-0-1` food-slot ledger), `labs.ts` (12 lab tests), `readings.ts` (provenance + staleness), `mood.ts` (PHQ-4 + safety), `triage.ts`, `wellness.ts`, `doctorSummary.ts`, `pdfReport.ts`.
- **Program / Analytics:** `sense.ts` (`MIN_GROUP = 5`, rounding, simulated district of 440 women), `senseAccess.ts`, `asha.ts`, `ashaAccess.ts`.
- **AI / ML / Voice / Languages:** `languages.ts`, `voice.ts`, `offlineChat.ts`, `sakhiTools.ts`, `tabletChat.ts`, `mealChat.ts`, `chat/*` (12 files), `ml/*` (`client.ts`, `scoring.ts`, `cycleForecast.ts`, `risk_models.json`).

### 6.5 Web Components & Hooks Inventory
- **Hooks (5):** `useSakhiChat.ts`, `useDynamicTranslations.ts` (30ms debounced coalesced batching to `/api/chat-translate`), `useHerNotifications.ts`, `usePregnancyNotifications.ts`, `useUserDoc.ts`.
- **Context:** `LanguageContext.tsx` (syncs `localStorage`, cookie, `documentElement.lang/dir`, `sakhi-language-changed` event, DB prefs, `t()`/`tValue()` with `VOCAB_ALIASES`).
- **Notable Components:** `PdfPreviewModal.tsx` (full-screen `100dvh` `pdfjs-dist` canvas viewer using `/pdf.worker.min.mjs`, live page tracking, zoom, fit-width, Escape, Download), `DiscreetGuard.tsx`, `ConsentGate.tsx`, `OutboxSync.tsx`, `LabReport.tsx`, `TabletsCard.tsx`, `MealsCard.tsx`, `WeightTracker.tsx`, `MoodCheckCard.tsx`, `FamilyAlert.tsx`, `NearbyHelpCard.tsx`, `SchemesCard.tsx`, `ContractionTimer.tsx`, `HospitalBagCard.tsx`, `Postpartum.tsx`, `BabyGrowthCard.tsx`, `MilestonesCard.tsx`, `LanguageSelector.tsx`, `SettingsModal.tsx`, `IntroOverlay.tsx`, `PetalWind.tsx`, `ScrollLogo.tsx`, `SmoothScroll.tsx`.
- **Organized Subfolders:** `admin/` (4 files), `asha/` (2), `auth/` (4), `charts/` (5), `chat/` (3: `ChatMarkdown`, `SakhiChatPanel`, `SakhiDoll`), `her/` (12), `kokonut/` (6 UI primitives), `sections/` (7 landing sections), `sense/` (5 incl. UTF-8 BOM `csv.ts`).

---

## 7. Mobile Application (`mobile/` — Android & iOS)

### 7.1 Configuration, Dependencies & EAS Profiles
- **App Identity (`mobile/app.json`):** `Sakhi` (slug `sakhi`, v`1.0.0`, scheme `sakhi`, portrait, automatic light/dark).
  - Android package: `com.sakhi.health` (`versionCode: 1`)
  - iOS bundle ID: `com.sakhi.health` (`buildNumber: "1"`, camera/photo usage descriptions)
  - EAS Project ID: `082ee139-2e20-4b6b-a5f2-af7cbbd543d3`
- **EAS Profiles (`mobile/eas.json`):** `development` (dev client APK), `preview` (internal APK), `production` (`autoIncrement: true`). All target `EXPO_PUBLIC_API_URL=https://sakhi1.vercel.app` and public `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`.
- **Styling Note:** Uses `StyleSheet` / inline styles backed by `mobile/theme/` tokens (**no NativeWind/Tailwind installed**, contrary to stale `mobile/README.md`).
- **Fonts:** `Geist` (400/500/600) + `Instrument Serif` italic.
- **Scripts:** `start`, `android`, `ios`, `web`, `lint`, `typecheck`, `doctor`, `sync-shared`.

### 7.2 All 23 Mobile Screens (`mobile/app/**/*.tsx`)
| Group | Screens | Key Details |
|---|---|---|
| **Root & Entry** | `_layout.tsx`, `index.tsx` | Font loading, splash hold (8s failsafe), React Query snapshot hydration, global `<DiscreetGuard />` & `<OpenNudge />`, auth/mode entry redirector |
| **Auth `(auth)/`** | `_layout.tsx`, `login.tsx`, `signup.tsx`, `reset.tsx` | Email/password sign-in, 2-step sign-up (language → details), native Google Sign-In, 2-step 6-digit email password reset |
| **Onboarding & Privacy** | `onboarding/index.tsx`, `consent.tsx` | 3-step onboarding (`?mode=her\|pregnancy`), DPDP `aiProcessing` / `privateMode` coupled consent toggles |
| **Her Mode `her/`** | `_layout.tsx`, `today.tsx`, `cycle.tsx`, `insights.tsx`, `care.tsx` | 4-tab mode shell (`ModeTabBar`) + `<FloatingChatButton mode="her" />`, `<ReliefSheet />`, `<PadCheck />`, `<ConsentGate />` |
| **Mom Mode `mom/`** | `_layout.tsx`, `today.tsx`, `vitals.tsx`, `plan.tsx`, `care.tsx` | 4-tab violet shell (`plan` switches to Baby icon/title after birth) + `<FloatingChatButton mode="pregnancy" />`, `<ConsentGate />` |
| **Shared Stacks** | `chat.tsx`, `triage.tsx`, `lab-report.tsx`, `doctor-summary.tsx`, `settings.tsx` | Full chat w/ translation cache & TTS, 2-tab triage/relief timer, camera/gallery Gemini lab reader (manual entry fallback; no Tesseract on native), printable PDF via `expo-print` + `expo-sharing`, settings (9 langs, appearance, voice, PIN, mode switch, JSON export, wipe, sign out) |

### 7.3 All 68 Mobile Components
- **Root primitives (10):** `AlertMessage`, `AppText`, `AuthShell`, `AuthTabs`, `BrandHeader`, `LanguageGrid`, `PrimaryButton`, `ScreenPlaceholder` (legacy), `StateView`, `TextField`.
- **`auth/` (1):** `AuthForm` (email + 2-step signup + native Google ID token).
- **`charts/` (1):** `Charts` (SVG `LineChart`, `BarChart`, `HBarList`, `ChartEmpty`, `Legend`).
- **`her/` (15):** `AnaemiaCard`, `AramCard`, `CheckInChat`, `FertilityCalendar`, `GoalCard`, `HerCharts` (7 wrappers), `HerPanels` (7 panels), `HygieneCard`, `LiteracyQuizCard`, `NextPeriodCard`, `PadCheck`, `PainTodayCard`, `PcosCheckCard`, `PregnancyTestCard`, `ReliefSheet`.
- **`mom/` (10):** `BabyGrowthCard`, `ContractionTimer`, `HospitalBagCard`, `MealsCard`, `MilestonesCard`, `MomCheckIn`, `MomPanels` (4 panels), `Postpartum` (7 postnatal cards), `PregnancyCharts` (8 wrappers), `SchemesCard`.
- **`shared/` (14):** `ConsentGate`, `DiscreetGuard` (launch/60s background PIN lock), `FamilyAlert`, `FloatingChatButton`, `LabResultsCard`, `ModeHeader`, `ModeScroll`, `ModeTabBar` (Reanimated gliding pill), `MoodCheckCard`, `NearbyHelpCard`, `NotificationCenter`, `OpenNudge` (7pm local check-in nudges for 7 days), `TabletsCard`, `WeightTracker`.
- **`ui/` (12):** `Badge`, `Button`, `Card`, `IconButton`, `ListRow`, `PressableScale`, `ProgressRing`, `Screen`, `Section`, `Segmented`, `Skeleton`, `index`.
- **`web/` (5):** `Atoms`, `DateField`, `Panel`, `Sheet`, `TimeField`.

### 7.4 Mobile Libraries & Theme System
- **Key Libraries:** `api.ts` (Bearer token + 401 handler), `auth.tsx`, `google-auth.ts` (lazy-required native SDK), `secure-store.ts` (`expo-secure-store` / web `localStorage`), `storage.ts` (`AsyncStorage`), `outbox.ts` (max 200 queued writes), `push.ts` (registers Expo token only if already granted), `localReminders.ts` (up to 40 scheduled `DAILY`/`DATE` triggers, discreet rewrite), `discreet.ts` (salted SHA-256 PIN), `voice.ts` (`expo-speech` TTS, `girl` pitch 1.15 / `woman` 1.0, rate 0.95), `i18n.tsx` (9 languages, `Intl.PluralRules`), `queryClient.ts` (7-day SWR snapshot `sakhi_query_snapshot_v1`), `mode.tsx`, `events.ts` (`emergencyBus` / `chartBus`), `haptics.ts`, `useUserDoc.ts`, `useHerReminders.ts`, `herData.tsx`, `momData.tsx`, `herUi.tsx`, `momUi.tsx`, `date.ts` (local calendar ISO), `queryKeys.ts`, `labs.ts`, `languages.ts`, `links.ts`, `cycle.ts`, `pregnancy.ts`.
- **Theme (`mobile/theme/`):** Cream/lavender/blush/plum palette (`cream: #FBF6F3`, `plum900: #2A152F`, `pink500: #EC4899`, `lavender500: #8F63C2`, `blush500: #D14D6D`). Automatic 9-point HSL lightness curve for dark mode tinted to plum hue `290` (`scheme.ts`, read synchronously from SecureStore once at launch). Spring motion (`damping: 20, stiffness: 260, mass: 0.9`).

### 7.5 Shared Code Sync (`43/43` Verified Exact Match)
`mobile/scripts/sync-shared.mjs` copies pure-TS domain modules, ML JSON weights, and translations from `frontend/lib/` → `mobile/lib/shared/` (rewriting `@/lib/*` imports to relative paths and preserving CRLF/LF endings).
- **Verified status:** **43 / 43 files match exactly** (0 drifted, 0 missing, 0 extra):
  - **32 TS logic modules:** `anaemia`, `babyGrowth`, `cyclePhase`, `fertility`, `herGoal`, `herInsights`, `hygiene`, `literacy`, `labs`, `languages`, `meals`, `milestones`, `mood`, `painLog`, `phaseTips`, `postpartum`, `pregnancyLogs`, `pregnancyWeeks`, `readings`, `reliefTips`, `tablets`, `triage`, `weight`, `wellness`, `ml/cycleForecast`, `ml/scoring`, `chat/offline/knowledge`, `chat/offline/postnatal`, `chat/offline/extract`, `chat/safety`, `chat/tone`, `chat/clientTranslateCache`.
  - **1 JSON model registry:** `ml/risk_models.json`.
  - **10 translation files:** `en`, `ta`, `hi`, `te`, `ml`, `kn`, `bn`, `mr`, `or`, `index`.

### 7.6 Android APK CI/CD Pipeline
- **Workflow:** `.github/workflows/android-apk.yml` (*Build Android APK*)
- **Triggers:** `workflow_dispatch` OR push to `main` touching `mobile/**` or the workflow file.
- **Steps:** `ubuntu-latest` → Node 20 + Temurin JDK 17 + Gradle setup → `npm ci` → `npx expo prebuild --platform android --no-install` → `./gradlew assembleRelease --no-daemon` → upload artifact `sakhi-android-apk` → on `main`, copy to `sakhi.apk` and publish/clobber release tag **`android-latest`**.
- **Note:** No custom signing keystore secrets are configured in the workflow yet (uses default prebuild release config).

---

## 8. Machine Learning Service (`ai-health-app/ml-service/`) & Statistical Models

### 8.1 Service Runtime & Parity Architecture
- **Pinned dependencies:** `fastapi==0.115.6`, `uvicorn==0.34.0`, `pydantic==2.10.4`, `numpy==1.26.4`, `scikit-learn==1.3.2` (Python `>=3.11,<3.13`).
- **Endpoints:** `POST /predict/cycle`, `POST /predict/pcos`, `POST /predict/thyroid`, `POST /predict/preeclampsia`, `POST /predict/gdm`, `GET /model-info`, `GET /health`. Mounted at `/` locally and `/api/ml` on Vercel.
- **Identical JSON Weights:** `ai-health-app/ml-service/models/risk_models.json` and `frontend/lib/ml/risk_models.json` (7,907 B, **`version: "2026-11-18"`**) are byte-for-byte identical:
  - **SHA-256:** `644B3B45947E7C7DB990CC31BBBA03FE201C7EC5CF83C228D642C9762824666F`
- **Why JSON instead of `.pkl`:** Eliminates unsafe unpickling, makes weights auditable, and enables **exact offline TypeScript execution** (`frontend/lib/ml/scoring.ts`).
- **Fallback (`frontend/lib/ml/client.ts`):** `6,000 ms` timeout; `4xx` throws immediately; network error/`5xx`/timeout seamlessly executes `scoring.ts` and tags response `engine: 'local-fallback'`.
- **Parity Script (`scripts/check_parity.py`):** Tests `40` seeded random cases × `5` tasks = **200 parity checks** (float tolerance `1e-3`).
- **Training methodology (`train_models.py`, `SEED = 42`):** `StratifiedKFold(5, shuffle=True)` + `StandardScaler` + `LogisticRegression(max_iter=2000)`, compared against `HistGradientBoostingClassifier(random_state=42)`. `high_cutoff = 0.5`; `screening_cutoff` = highest threshold achieving OOF sensitivity `>= 0.85`. Missing inputs are imputed with training medians (contribution ≈ 0).

### 8.2 Model 1: `maternal_risk` (BP/Sugar/HR Pregnancy Risk)
- **Endpoint:** `/predict/preeclampsia` | **Dataset:** UCI Maternal Health Risk (Ahmed & Kashem 2020, Bangladesh, CC BY 4.0)
- **Rows:** `1,014` raw → **`452` unique** after deduplication (prevents fold leakage); positive rate `0.248` (`RiskLevel == 'high risk'`).
- **5-Fold OOF Metrics:** **ROC-AUC `0.836`**, **Brier `0.12`**, GBM baseline AUC `0.913`.
  - `high_cutoff` (`0.5`): acc `0.843`, sens `0.455`, spec `0.971`, prec `0.836`
  - `screening_cutoff` (`0.14`): acc `0.631`, **sens `0.866`**, spec `0.553`, prec `0.39`
- **Features & Weights** (intercept `-1.306462`; `BS` converted via `MGDL_PER_MMOL = 18.016`):
  | Feature | Unit | Median | Mean | Scale | Coef |
  |---|---|---|---|---|---|
  | `SystolicBP` | mmHg | `120.0` | `110.5531` | `17.8525` | `0.306191` |
  | `DiastolicBP` | mmHg | `80.0` | `75.4181` | `13.7394` | `0.217057` |
  | `BS` | mmol/L | `7.5` | `8.3462` | `2.8261` | `1.411481` |
  | `Age` | years | `25.0` | `29.1947` | `13.7521` | `-0.309578` |
  | `HeartRate` | bpm | `76.0` | `73.9491` | `8.1479` | `0.420039` |
- **Limitation:** Labels are clinicians' overall maternal risk (not confirmed preeclampsia diagnoses); non-Indian cohort.

### 8.3 Model 2: `diabetes_risk` (Diabetes Tendency Proxy)
- **Endpoint:** `/predict/gdm` | **Dataset:** Pima Indians Diabetes Database (NIDDK, CC0/public domain)
- **Rows:** **`768`** (`0` values in Glucose/BMI treated as `NaN` & median-imputed); positive rate `0.349` (type 2 diabetes within 5 yrs).
- **5-Fold OOF Metrics:** **ROC-AUC `0.833`**, **Brier `0.158`**, GBM baseline AUC `0.799`.
  - `high_cutoff` (`0.5`): acc `0.77`, sens `0.567`, spec `0.878`, prec `0.714`
  - `screening_cutoff` (`0.24`): acc `0.715`, **sens `0.851`**, spec `0.642`, prec `0.56`
- **Features & Weights** (intercept `-0.854576`):
  | Feature | Unit | Median | Mean | Scale | Coef |
  |---|---|---|---|---|---|
  | `Glucose` | mg/dL | `117.0` | `121.6563` | `30.4185` | `1.091281` |
  | `BMI` | kg/m² | `32.3` | `32.4552` | `6.8707` | `0.636005` |
  | `Age` | years | `29.0` | `33.2409` | `11.7526` | `0.138933` |
  | `Pregnancies` | count | `3.0` | `3.8451` | `3.3674` | `0.3876` |
- **Limitation:** Proxy model (type 2 diabetes in Native American women, not GDM); clinical diagnostic test is 24–28w OGTT.

### 8.4 Model 3: `pcos_symptom` (Kerala PCOS Symptom Screen)
- **Endpoint:** `/predict/pcos` | **Dataset:** Kerala PCOS dataset (Prasoon Kottarathil, Kaggle — 10 Indian hospitals, self-reportable columns only; CSV excluded from repo pending Kaggle licence check, trained weights + validation committed).
- **Rows:** **`541`** Indian women; positive rate `0.327`. Dataset's `Cycle length(days)` column holds bleeding days (`1..15`), mapped to `period_days`.
- **5-Fold OOF Metrics:** **ROC-AUC `0.88`**, **Brier `0.118`**, GBM baseline AUC `0.848` (simpler LR outperformed GBDT).
  - `high_cutoff` (`0.5`): acc `0.85`, sens `0.723`, spec `0.912`, prec `0.80`
  - `screening_cutoff` (`0.23`): acc `0.787`, **sens `0.853`**, **spec `0.755`**, prec `0.629`
- **Features & Weights** (intercept `-1.110014`):
  | Feature | Unit | Median | Mean | Scale | Coef |
  |---|---|---|---|---|---|
  | `irregular_cycles` | yes/no | `0.0` | `0.2791` | `0.4486` | `0.570307` |
  | `period_days` | days | `5.0` | `4.9501` | `1.4754` | `-0.228848` |
  | `bmi` | kg/m² | `24.2382` | `24.3113` | `4.0526` | `-0.072319` |
  | `age` | years | `31.0` | `31.4307` | `5.406` | `-0.368837` |
  | `weight_gain` | yes/no | `0.0` | `0.3771` | `0.4847` | `0.606042` |
  | `hair_growth` | yes/no | `0.0` | `0.2736` | `0.4458` | `0.648108` |
  | `skin_darkening` | yes/no | `0.0` | `0.3068` | `0.4612` | `0.681994` |
  | `hair_loss` | yes/no | `0.0` | `0.4529` | `0.4978` | `-0.049976` |
  | `pimples` | yes/no | `0.0` | `0.4898` | `0.4999` | `0.477704` |
- **Robustness Validation (`pcos_validation.json`, 10×5-fold CV, 1,000 bootstraps, seed 42):**
  | Scenario | Unknown Features | ROC-AUC (95% CI) | Brier | Sens @ 0.23 | Spec @ 0.23 |
  |---|---|---|---|---|---|
  | `all_answers` | none | **`0.88`** (`0.847–0.912`) | `0.118` | `0.859` | `0.764` |
  | `no_bmi_or_age` | `bmi`, `age` | **`0.874`** (`0.839–0.905`) | `0.121` | `0.864` | `0.734` |
  | `answers_only` | `bmi`, `age`, `period_days` | **`0.866`** (`0.830–0.901`) | `0.121` | `0.881` | `0.723` |
- **Calibration (`all_answers`):** `0.00–0.10` (`n=205`): 5.0% pred vs 8.3% obs; `0.10–0.25` (`n=107`): 15.7% vs 10.3%; `0.25–0.50` (`n=69`): 36.5% vs 30.4%; `0.50–0.75` (`n=67`): 63.6% vs 68.7%; `0.75–1.00` (`n=93`): 88.1% vs 88.2%.
- **Subgroups (`all_answers`):** `<25` (`n=50`, AUC `0.979`, caution small `n`); `≥25` (`n=491`, AUC `0.867`); `BMI <25` (`n=313`, AUC `0.847`); `BMI ≥25` (`n=228`, AUC `0.909`).

### 8.5 Rule-Based Clinical Screens & Overrides
- **PCOS Rotterdam 2003 (`pcos`):** Combines ovulatory dysfunction (`cycle_regularity==0`, `cycle_length>35`, `missed_periods>=1`) + clinical hyperandrogenism (`hair_growth`, `acne_severity>=6`) + supportive flags (`skin_darkening`, `weight_gain`, `bmi>=25`). When `pcos_symptom` ML is present, takes `max(ml_level, rule_level)` and uses `p_ml`.
- **Thyroid Symptom Screen (`thyroid`):** Tracks hypo signs (fatigue ≥6, heavy/prolonged flow, weight gain, cold intolerance, hair loss) vs hyper signs (light/short flow, weight loss, palpitations/anxiety). `≥3` signs → `High`, `2` → `Moderate`, `≤1` → `Low`. Needs TSH blood test to confirm.
- **Cycle Statistics (`cycle`):** Normal `21–35` days, variation `≤9` days; rolls forward next period, ovulation (`next - 14`), and fertile window (`ovulation - 5..ovulation`).
- **Clinical Overrides on ML Models:**
  - *Preeclampsia:* `BP >= 160/110` → High (urgent); `BP >= 140/90` → High; `BP >= 130/80` or `hypertension_history` → at least Moderate; danger symptoms (`severe headache`, `vision changes`, `swelling`, `upper abdominal pain`) + `BP >= 130/80` → High.
  - *GDM:* `blood_sugar >= 200` → High (possible overt diabetes); `>= 140` → High (DIPSI GDM threshold); `diabetes_history` → at least Moderate.

### 8.6 Bayesian Next-Period Cycle Forecaster
Located in `frontend/lib/ml/cycleForecast.ts` (synced to mobile):
- Normal-Normal conjugate update: `POP_MEAN = 30d` (Bull et al. 2019 ~29d; South Indian cohort 31.8d PubMed 1340049), `POP_SD = 3d`, `PRIOR_CYCLES = 2`, `priorDf = 3`, `Z80 = 1.2816`.
- Uses last 12 valid cycles (`15..90d`); if `≥4` cycles, rejects outliers where `|x - median| > max(8, 3 × MAD × 1.4826)`.
- Confidence tiers: `high` (`n>=4 && sd<=3`), `medium` (`n>=2 && sd<=5`), `low` otherwise.
- **Real-cycle backtest (Marquette University, Fehring 2012; 135 women, 1,358 predictions):**
  - Model MAE: **`2.13 days`** (vs `2.30d` last-3 median, `2.81d` fixed 28-day)
  - 80% interval actual coverage: **`91%`**
  - *(Note: optional Marquette CSV `FedCycleData071012.csv` is not checked into git, so `cycle-forecast-real.test.ts` skips its 3 tests when absent.)*

### 8.7 Clinical Thresholds & Lab Cutoffs (`CLINICAL_REVIEW.md`, `labs.ts`, `readings.ts`)
| Marker | Cutoff / Action | Standard / Reference |
|---|---|---|
| Haemoglobin (Hb) | `<7` urgent; `<10` (preg) / `<11` (non-preg) moderate; `<11` (preg) / `<12` (non-preg) mild | WHO |
| Fasting sugar (pregnant) | `≥92 mg/dL` see doctor | IADPSG |
| 2-hr sugar (pregnant) | `≥140 mg/dL` GDM screen | DIPSI |
| Fasting sugar (non-pregnant) | `≥100` mild; `≥126` diabetes range | ADA / WHO |
| HbA1c | `≥5.7` (`≥6.0` preg) mild; `≥6.5` attention | ADA |
| Blood pressure | `≥140/90` contact doctor today; `≥160/110` emergency | ACOG |
| Urine protein (pregnant) | `1+` or higher urgent (possible PE); trace mention | ACOG |
| Ferritin | `<15` empty stores; `<30` low | WHO |
| Platelets | `<100k` urgent; `<150k` mild | Clinical standard |
| Stale BP age | `28d` (<28w), `14d` (28–36w), `7d` (≥36w) | SAKHI clinical spec |
| PBAC score | `>100` heavy bleeding → Hb test | Higham 1990 |

*(Clinical review checklist in `CLINICAL_REVIEW.md` is currently **unsigned / awaiting gynaecologist sign-off**.)*

---

## 9. Conversational AI Engine, Safety Guardrails & Voice Pipeline

### 9.1 Multi-Stage Chat Orchestration Pipeline (`frontend/lib/chat/engine.ts`)
```mermaid
flowchart LR
    Msg["User Message"] --> Lang["1. Language Resolution (9 langs)"]
    Lang --> Safety["2. Deterministic Safety Check (pre-AI)"]
    Safety -->|"Crisis / Emergency / Urgent"| Esc["Immediate Helpline / Hospital Reply (engine: safety)"]
    Safety -->|"Clear"| Scope["3. Topic / Injection Firewall"]
    Scope -->|"Blocked"| Redir["Localized 9-Lang Redirect (engine: guard)"]
    Scope -->|"Allowed"| PreLog["4. Auto-Loggers: Tablets + Meals"]
    PreLog --> Gate["5. Consent / Private Mode / Key / Daily Limit Gate"]
    Gate -->|"Allowed"| Gem["6. Gemini Pool + 3 Tool Rounds (engine: gemini)"]
    Gem -->|"Error / Unavailable"| Local["7. Optional Local LLM Tone Rewrite (engine: local)"]
    Gate -->|"Skipped"| Local
    Local -->|"Not configured / Error"| Off["8. Deterministic Offline Rule Engine (engine: offline)"]
```
- **Storage & limits:** `KEEP = 200` stored turns (`chat_her` / `chat_mom`), `SEND = 10` turns to Gemini, `SAKHI_AI_DAILY_LIMIT` default **`50`/day** (`ai_usage` doc).
- **Notice codes returned:** `no-consent`, `private`, `no-key`, `daily-limit`, `unavailable`, `english-only`.
- **Privacy note:** Earlier `docs/superpowers/specs/2026-11-12-*` proposed Cactus Compute + browser Gemini Nano/WebLLM. After engineering review, those were rejected as too heavy (~150 MB–2 GB weights, serverless incompatibility); the production pipeline above was built instead.

### 9.2 Gemini Multi-Key Pool & Local LLM Fallback
- **Gemini Key Pool (`lib/gemini.ts`):** Loads deduplicated keys from `GEMINI_API_KEY`, `GEMINI_API_KEYS` (CSV), and `GEMINI_API_KEY_1..20`. Global round-robin state survives hot reloads. Detects HTTP `429`/`403`/`503`/`RESOURCE_EXHAUSTED`/quota errors; applies exponential cooldown backoff (`60s` quota / `30s` other × `min(10, 2^(failures-1))`).
- **Local LLM (`lib/chat/localLlm.ts`):** OpenAI-compatible endpoint (`LOCAL_LLM_URL`, `LOCAL_LLM_MODEL`, optional `LOCAL_LLM_API_KEY`). **Rules always extract/save readings; local LLM only rewrites reply tone.** `15s` timeout, `60s` circuit breaker, strips `<think>...</think>` blocks. Skipped if `no-consent` or draft mentions emergencies.

### 9.3 Gemini Tool Definitions & Auto-Loggers
- **Her Mode (`herSpec.ts`):** 4 declared, **3 wired in `engine.ts`**:
  - Wired: `log_health_entry` (with `addPainEvent` & `syncPeriodStartFromLog`), `update_period_info` (with same-period guard), `analyze_cycle`.
  - *Declared in `herSpec.ts` & implemented in `sakhiTools.ts` but NOT passed to Gemini:* `analyze_pcos_risk`.
- **Mom Mode (`pregSpec.ts`):** 4 declared, **3 wired in `engine.ts`**:
  - Wired: `log_pregnancy_vital_entry`, `update_pregnancy_progress`, `schedule_pregnancy_appointment`.
  - *Declared in `pregSpec.ts` & implemented in `sakhiTools.ts` but NOT passed to Gemini:* `log_pregnancy_nutrition` (auto-logged by `mealChat.ts` instead).
- **Idempotency:** `onceper()` caches tool promises per request so key-failover retries never duplicate writes.
- **Pre-pass auto-loggers:** `tabletChat.ts` (`logTabletsFromChat`, `Asia/Kolkata` timezone) and `mealChat.ts` (`logMealsFromChat`, nutritional progress vs stage RDAs + tea/coffee iron warning).

### 9.4 Deterministic Safety Guardrails (Pre-AI, `lib/chat/safety.ts`)
Negation-aware (20-char lookbehind for `no/not/never/without`). Triggers **before** scope check or LLM:
- **Crisis (all modes):** self-harm / suicidal keywords → **Tele-MANAS `14416`** + **`112`**.
- **Mom Prenatal:** BP `>=160/110`, vaginal bleeding/clots, reduced/stopped fetal movement, waters breaking, seizure/vision changes, severe abdominal/chest pain or trouble breathing → Hospital / **`112`**.
- **Mom Postnatal (WHO/IMNCI):** newborn danger signs (not feeding, fits, fast breathing/blue lips, fever/cold, floppy/unconscious, yellow palms/soles, blood in stool, green vomit) → **`108` / `102`**; BP `>=160/110`; heavy bleeding/soaking pad hourly; PE/seizure/vision/severe headache; clot signs (chest pain, leg swelling) → **`112` / `108`**; infection signs (fever + smelly discharge/wound/breast) → Urgent doctor today.
- **Her Mode:** fainting/blacked out (`emergency`), soaking pad hourly (`urgent`), possible ectopic (missed period/positive test + sharp one-sided pain → `emergency`), fever + pelvic pain/unusual discharge (`urgent`).

### 9.5 Topic / Scope Firewall (`lib/chat/scope.ts`)
- **Blocks prompt injections:** `ignore/override previous instructions`, `system prompt`, `developer mode`, `jailbreak`, `DAN mode`, `act as`, `pretend to be`, `reveal your prompt`.
- **Blocks off-topic:** coding/languages (`python`, `javascript`, `sql`, `react`, loops, regex), creative writing (essays, poems, songs, jokes, resumes), homework/math, sports/entertainment (cricket, IPL, movies, Netflix), politics, finance/crypto/stocks, trivia/weather. Health+off-topic queries pass unless hard-blocked (e.g., *"is cricket safe in pregnancy"* passes; *"write a poem about period pain"* is blocked).
- **Health allowlist:** ~110 English, Tanglish, Hindi-transliterated, and scheme stems; greetings/short Latin replies pass; ambiguous queries optionally go to Gemini yes/no classifier (**fails open** on error).
- **Redirects:** Native-script `scopeRedirect` covering **all 9 languages**.

### 9.6 Offline Extraction & Knowledge Base (`offlineChat.ts`, `chat/offline/*`)
- **Extractor (`extract.ts`):** Number-word normalization, negation-aware (28-char window), question guard. Her Mode extracts cramps (`0–10`), flow, period start/end, sleep, weight (`25–250 kg`), 7 moods, **18 symptoms**. Mom Mode extracts plausible BP (`sys 70..250`, `dia 40..160`), sugar (`40–500`), kicks (`0–200`), weight (`30–200`), sleep, mood, week (`1–42`), **11 symptoms**.
- **Knowledge Bases:**
  - **26 Her topics** (`late-period`, `next-period`, `phase`, `ovulation`, `pregnant-on-period`, `cramps-normal`, `cramps-help`, `pms`, `tired`, `bloating`, `headache`, `acne`, `cravings`, `sleep`, `exercise`, `food`, `spotting`, `heavy`, `hygiene_change`, `hygiene_cloth`, `hygiene_disposal`, `hygiene_cost`, `hygiene_bath`, `irregular`, `pcos`, `stress`, `medicine`).
  - **18 Prenatal topics** (`baby-size`, `avoid`, `food`, `kicks`, `bp`, `sugar`, `nausea`, `heartburn`, `constipation`, `back-pain`, `swelling`, `sleep`, `exercise`, `scans`, `weight`, `labour`, `stress`, `medicine`).
  - **14 Postnatal topics** (`latch`, `pump`, `bleeding`, `stitches`, `jaundice`, `cord`, `crying`, `baby-sleep`, `warm`, `pn-food`, `pn-mood`, `spacing`, `pn-bp`, `vaccines`).
- **Conversational memory:** Handles short follow-up answers (`flow`, `pain`, `sleep`, `mood`, `kicks`), `YES`/`NO` offers, anti-repetition checks across last 3 turns, and small talk.

### 9.7 Voice TTS/STT & Avatar Lip-Sync Pipeline
- **Web TTS (`lib/voice.ts` + `/api/voice/speak`):** Strips markdown/URLs/emojis, splits chunk 0 to 1st sentence for fast time-to-first-audio (then ~280-char chunks, rolling prefetch +2, danda `।` aware). Server calls Gemini TTS (`gemini-2.5-flash-preview-tts`, voice `Kore` default, 24 kHz 16-bit LE PCM base64) → Web Audio `AudioBuffer` + 120 ms `onWord` pulse. Auto-falls back to browser `SpeechSynthesis` (never falls back to English for non-English targets). Supports instant barge-in and single-source `setVoiceEnabled()` syncing via `sakhi-voice-toggled` + `PATCH /api/preferences`.
- **Web STT:** `SpeechRecognition` / `webkitSpeechRecognition` bound to active BCP-47 locale with localized error handling.
- **Avatar Lip-Sync (`SakhiDoll.tsx`, `SakhiAvatar.tsx`, `PregnancyAvatar.tsx`):** Zero-flicker 2-layer preloaded PNG overlay (`/sakhi-doll.png` + `/sakhi-doll-open.png`) animated strictly via CSS opacity on voice word-boundary ticks.
- **Mobile TTS:** `expo-speech` (rate `0.95`, `girl` pitch `1.15` / `woman` `1.0`, <=180-char sentence chunks).

### 9.8 Dynamic & Chat Translation Caching
- **Client cache (`clientTranslateCache.ts`):** `localStorage` key `sakhi_chat_tx_cache_v1` (max **300** entries). Script detection skips already-matching text; handles Hindi/Marathi Devanagari overlap (`sourceLang`).
- **Server cache (`translate.ts`):** In-memory FIFO `Map` (max **500** entries). Primary: Gemini batch JSON (`CHUNK_SIZE = 20`, `temp = 0.1`, `maxOutputTokens = 4096`). Fallback: local LLM. Saved chat history is never mutated; translations overlay at render time.

---

## 10. Multilingual Support (All 9 Languages Including Odia)

All **9 Indian languages** are LTR, `voiceTier: 'live'`, and verified to have **100% parity: `1,413` leaf keys across `42` namespaces** (zero missing keys or mismatched placeholders, enforced by `tests/odia-i18n.test.ts`).

| # | Code | BCP-47 | Language | Native Name | Script | Notes |
|---|---|---|---|---|---|---|
| 1 | `en` | `en-IN` | English | English | Latin | Default fallback |
| 2 | `ta` | `ta-IN` | Tamil | தமிழ் | Tamil | Full UI/chat/voice |
| 3 | `hi` | `hi-IN` | Hindi | हिन्दी | Devanagari | Full UI/chat/voice |
| 4 | `te` | `te-IN` | Telugu | తెలుగు | Telugu | Full UI/chat/voice |
| 5 | `ml` | `ml-IN` | Malayalam | മലയാളം | Malayalam | Full UI/chat/voice |
| 6 | `kn` | `kn-IN` | Kannada | ಕನ್ನಡ | Kannada | Full UI/chat/voice |
| 7 | `bn` | `bn-IN` | Bengali | বাংলা | Bengali | Full UI/chat/voice |
| 8 | `mr` | `mr-IN` | Marathi | मराठी | Devanagari | Detected via `\u0933` (`ळ`) |
| 9 | `or` | `or-IN` | Odia | ଓଡ଼ିଆ | Odia (`\u0B00-\u0B7F`) | Dedicated `Noto Sans Oriya` font, custom Odia weekday/month formatter (`formatDate.ts`), `ନମସ୍କାର` greeting, danda (`।`) voice splitting |

- **42 translation namespaces:** `common`, `auth`, `header`, `tabs`, `cycle`, `pregnancy`, `chat`, `settings`, `menu`, `consent`, `checkin`, `landing`, `relief`, `tips`, `charts`, `weight`, `hygiene`, `anaemia`, `pcos`, `tablets`, `labs`, `moodCheck`, `family`, `nearby`, `notifications`, `goals`, `pregnancyTest`, `mom`, `doctor`, `vocab`, `tableHeaders`, `dashboardLabels`, `onboarding`, `triage`, `mobile`, `padCheck`, `discreet`, `familyExtra`, `tabletsExtra`, `sense`, `quiz`, `asha`.

---

## 11. Database Schema, Storage Tiers & Supabase Security Hardening

### 11.1 Three-Tier Storage Architecture (`frontend/lib/store.ts`)
1. **PostgreSQL (`user_documents`):** Primary production store; automatically mirrors `her_profile`, `daily_logs`, `pregnancy_appointments`, and `tablets` into relational tables. Supabase pooler auto-rewritten `:5432/` → `:6543/` transaction mode (`max: 4`, 15s circuit breaker).
2. **Local JSON file (`.data/sakhi-store.json`):** Development fallback when `DATABASE_URL` is absent (disabled automatically on Vercel).
3. **httpOnly Cookies (~3.8 KB cap):** Last-resort serverless fallback for guests when DB is down.
- `StoreUnavailableError` (`503`) blocks blind overwrites after failed reads (`FAILED_READ_MS = 20_000`) so clients keep data in their offline outbox.

### 11.2 All 11 PostgreSQL Tables & Document Store Kinds
**Relational Tables (`public` schema, Supabase project `tpsolvvwzckdflbdaolu`):**
1. `users` (24 rows at audit; `17/17` passwords verified `crypto.scrypt`, 0 plaintext)
2. `user_documents` (231 rows at audit; JSONB per-owner document store)
3. `user_health_profiles` (16 rows)
4. `daily_health_logs` (53 rows)
5. `appointments` (7 rows)
6. `medications` (4 rows)
7. `cycle_logs` (1 row)
8. `triage_logs` (0 rows)
9. `wellness_logs` (0 rows)
10. `password_resets` (2 rows — hashed `token_hash`)
11. `push_tokens` (0 rows — Expo `token`)

**`user_documents` Kinds:**
- **27 user `DocKind`s** (incl. 9 exposed through `/api/user-doc/[kind]`: `tablets`, `checklists`, `family`, `mood_checks`, `postpartum`, `her_goal`, `meals`, `hygiene`, `literacy`, plus `her_profile`, `daily_logs`, `cycle_history`, `preg_profile`, `pregnancy_logs`, `pregnancy_appointments`, `weight_log`, `lab_reports`, `chat_her`, `chat_mom`, `ai_usage`, `consent`, `preferences`, etc.).
- **3 reserved system kinds** (blocked for non-`system:` owners by `assertAuthorizedDocAccess()`): `sense_accounts`, `asha_accounts`, `asha_actions`.

### 11.3 RLS Migrations & Privilege Hardening (`supabase/migrations/`)
- **`202612110001_sakhi_rls_and_privilege_hardening.sql`** (non-destructive, `BEGIN...COMMIT`):
  - Enables RLS on all **11 SAKHI tables**.
  - Revokes ALL privileges from `PUBLIC`, `anon`, and `authenticated` on all **11 tables** and **8 serial sequences**.
  - Creates **22 policies** (2 per table): `sakhi_deny_client_<table>` (`RESTRICTIVE FOR ALL TO anon, authenticated USING (false) WITH CHECK (false)`) and `sakhi_service_role_<table>` (`(SELECT auth.role()) = 'service_role'`).
  - Explicitly leaves co-hosted tailoring-app tables untouched.
- **`202612110002_sakhi_security_verification.sql`:** Read-only checks confirming `rls_enabled=true`, `policy_count=2`, `0` client grants, non-SAKHI tables untouched, and rolled-back `SET LOCAL ROLE anon` denial test.

### 11.4 Security Audit Results & Remaining Risks
- **Code hardening completed (`SUPABASE_SECURITY_REMEDIATION.md`):** RLS/revokes in `db.ts`/`store.ts`, `assertAuthorizedDocAccess()`, fail-closed prod secrets in `auth.ts`/`sessionUser.ts`/`ashaAccess.ts`, removed `SELECT *`, bounded `profile` age/BMI, `LOWER(email)` scoping & transactional deletes, sanitized `500` responses across `/api/predict/*`, `7/7` new tests in `tests/security-authorization.test.ts`.
- **Remaining Risks (`REMAINING_SECURITY_RISKS.md`):**
  1. **Live Supabase migration NOT yet executed** (pending user approval).
  2. **Co-hosted tailoring app tables untouched:** `tailor_profiles` exposes `invitation_token`/PII to any authenticated role; broad insert policies on `tailor_application*`/`tailor_account_audit_logs`; 18 `SECURITY DEFINER` functions with mutable `search_path`; 4 public storage buckets.
  3. Backend connects as `postgres` (`BYPASSRLS`) — API route checks remain the user-to-user authorization boundary.
  4. `frontend/` lacks an ESLint config (blocks non-interactive `npm run lint`).
  5. Data is **not** encrypted at the application level (transport TLS + DB defaults + RLS + per-user isolation only).

---

## 12. Offline Resilience Matrix

| Capability | Without Gemini API Key | Without FastAPI ML Server | Without Internet |
|---|---|---|---|
| **Chat logging (BP, sugar, kicks, symptoms, tablets, meals)** | Yes (offline rules) | Yes | No (needs server) |
| **Chat replies** | Yes, in English | Yes | No |
| **Non-English chat replies** | Falls back to English w/ notice | Yes | No |
| **Lab report reading** | Yes (`tesseract.js` on web) | Yes | Web OCR runs on device; saving queues |
| **Daily check-ins & card updates** | Yes | Yes | Yes (queued in outbox, auto-synced) |
| **Risk scores (BP, sugar, PCOS, thyroid, cycle)** | Yes | Yes (byte-identical TS JSON copy) | Shown from cached snapshot |
| **Doctor summary, schemes, UIP vaccines, hygiene guides** | Yes | Yes | Shown from cached snapshot |

---

## 13. Automated Testing, Root Scripts & Verification

### Verification Results (`SECURITY_TEST_REPORT.md`, 2026-12-11)
- `tsc --noEmit` (`frontend/`): **Passed (0 errors)**
- `vitest run` (`frontend/`): **14 test files passed, 1 skipped** (`101` passed, `3` skipped / `104` total at report time; **17 test files** now exist on disk)
- `npm run lint` (`frontend/`): Not runnable non-interactively (missing ESLint config)

### All 17 Vitest Test Suites (`frontend/tests/*.test.ts`)
| Test File | What It Verifies |
|---|---|
| `asha.test.ts` | 6-char codes, normalization, Today ordering, pack carry counts, private-name aggregation |
| `chat-hygiene.test.ts` | Offline hygiene Q&A accuracy and non-leakage on unrelated queries |
| `chat-scope.test.ts` | Topic firewall (off-topic, prompt injection, health override, greetings, classifier routing) |
| `chat-sync-and-sound.test.ts` | Script mismatch detection (`en/ta/hi/mr/or`), batch Gemini translation + cache, `setVoiceEnabled()` mute/sync |
| `cycle-forecast.test.ts` | Bayesian prior, convergence, irregularity interval widening, outliers, synthetic backtest |
| `cycle-forecast-real.test.ts` | Real Marquette cycles backtest (skipped if optional `FedCycleData071012.csv` absent) |
| `cycle-tablets.test.ts` | Cycle phase, multi-period, long-period retention, `1-0-1` tablets, anaemia watch |
| `hygiene.test.ts` | Change timer (`fresh`→`overdue`, pad 6h/cup 12h), clock-skew, supply & PBAC |
| `literacy.test.ts` | Menstrual Literacy Index scoring, 30-day followup gate, tamper rejection, ≥5 privacy rule |
| `odia-i18n.test.ts` | 9-language registration, 100% leaf-key/placeholder parity (1,413 keys), Odia script/date/danda |
| `pain-log.test.ts` | Intraday pain preservation, worst-peak rule, migration, delete recalc, 0–10 clamping |
| `pcos-model.test.ts` | Kerala PCOS logistic regression parity with Python + driver explanation |
| `readings.test.ts` | Provenance (`measured_by`), gestation-dependent BP staleness, reminders |
| `safety.test.ts` | Pre-AI safety rules (crisis, pregnancy danger signs, soaking pad hourly, quiet on normal msgs) |
| `security-authorization.test.ts` | RLS migration syntax/scope, `scrypt`/JWT, OTP hash/limits, guest neutralization, User A/B isolation, reserved docs |
| `sense-access.test.ts` | Prod admin allowlist, `staffHome()` routing, org login validation |
| `sense.test.ts` | `<5` suppression, rounding/differencing protection, pad shortfall forecast, simulated district |

### Root Scripts & Hardcoded JSX Audit
- **`scripts/add_vocab_and_keys.js`:** One-off injector for `vocab`, `tableHeaders`, `dashboardLabels` (covers **8 languages only** — omits `or`/Odia).
- **`scripts/audit_translations.js` → `audit_hardcoded_results.json`:** Scans `frontend/**/*.tsx` for hardcoded JSX strings. Current report flags **32 files / 245 potential strings** (top: `app/portal/page.tsx` 44, `app/dashboard/page.tsx` 27, `Postpartum.tsx` 25, `ComprehensiveAssessment.tsx` 20, `app/pregnancy-mode/page.tsx` 19, `UnifiedOnboardingChat.tsx` 15, `LabReport.tsx` 11, `BabyGrowthCard.tsx` 9, `doctor-summary/page.tsx` 8, `FamilyAlert.tsx` 8).

---

## 14. Business Model, Unit Economics & Care Store

### Revenue Streams (`BUSINESS.md`, early estimates)
- **Free Forever:** All safety, period care, tracking, red flags, helplines, schemes, vaccines, offline chat, export/delete, and free govt/Jan Aushadhi option listed first. **Zero ads, zero personal data sales.**
- **B2G (NHM / District):** **₹5–15 lakh/district** setup + **₹10–30/woman/year** (includes ASHA dashboard; 6–18 mo tender cycle).
- **CSR Sponsorship (fastest first revenue):** **₹20–50 lakh/year per district** (2% CSR rule eligible).
- **Private Clinics & Hospitals:** Clinic plan (10–50 beds) **₹1,500–₹3,000/mo** (up to 200 patients; 50 clinics = ₹12 lakh/yr, 200 = ₹48 lakh/yr); per-pregnancy **₹50–₹150**; hospital **₹25,000–₹1 lakh/yr**; white-label **₹2–10 lakh/yr**.
- **Optional Consumer Extras:** Teleconsult ₹199–₹399 (15–20% cut), detailed PDF ₹49–₹99, family plan ₹49/mo, extra AI chat ₹29–₹49/mo.
- **Lab Referrals:** 10–15% commission (free PHC/Anganwadi/Jan Aushadhi always first).
- **SAKHI Care Store:** **5–15%/order** commission on sponsor sales + optional labelled sponsor placement fee + CSR distribution fee. Phase 1 delivery: **ASHA/Anganwadi pickup** (free CSR-sponsored pads, zero payment handling). BIS standards checked; free listings for SHG cloth pads; never shown on emergency/mood/red-flag screens.
- **Anonymised Insights (future only):** Explicit consent + DPDP Act 2023 + ethics review required.

### Estimated Unit Economics (₹85/USD, ~30 AI replies/user/mo)
- **AI alone:** **~₹1.1 / user / month** (Gemini Flash-Lite class pricing)
- **All-in hosting + AI:**
  - `1,000` users: **~₹5 / user / mo**
  - `10,000` users: **~₹1.5 / user / mo**
  - `100,000` users: **~₹1.35–₹1.4 / user / mo**
- **Sustainable B2G/CSR price needed (incl. training, support, team):** **~₹50–60 / woman / year**

---

## 15. Market Landscape, Competitors, Partners & Research Citations

### Market & Competitors
- **India Femtech:** `$1.49B` (2025) → `$5.52B` (2034) (IMARC); women's health apps `$277.1M` (2025, menstrual 46.3%, GVR); Indian funding `$271M` (~2% global, Tracxn).
- **Competitor Comparison:**
  - **Kilkari** (MoHFW/ARMMAN): 53M reached, 4.3M active, 11 languages — one-way pregnancy/baby voice calls only; no tracking, risk, period care, chat, or Tamil.
  - **ARMMAN mMitra:** One-way urban voice calls.
  - **Maya:** Claims 100M downloads; Privacy International criticised Facebook data sharing.
  - **Flo / Clue:** Global, urban/English-first, paid tiers/ads, no Indian schemes or ASHA link.
  - **Veera Health** ($3M seed), **Proactive For Her**, **Gytree**, **Pinky Promise** (350k users, 40k paying): paid urban teleconsult/clinics.
  - **Sirona / Laiqa:** Consumer product brands.
  - **Govt Portals (RKSK / HMIS / RCH / ANMOL / NFHS):** Facility/supply or 4–5 yr survey lag; no home pad stock or pre-shortage forecast.

### Target Partners & Grants
- **Tamil Nadu NGOs/Eval:** Gramalaya (Trichy), Eco Femme / AVAG (Villupuram), TNCDW (SHGs), NHM TN, Gandhigram Trust (Dindigul), IFMR LEAD (Chennai).
- **National:** ARMMAN, Myna Mahila Foundation, Jhpiego India, SEWA.
- **Grants & CSR:** BIRAC BIG (up to ₹50L, 18 mo), Grand Challenges Canada / BIRAC (watch next call), Union Bank of India, Amrutanjan (*Project Disha*), Aditya Birla (*Ujaas*), PNB Housing Finance, StartupTN (TANSEED).

### Key Research Citations (Verified Revised List)
- **Bull et al. (2019)**, *npj Digital Medicine* 2:83 (>600k cycles, 124,648 women; only ~13% have 28d cycles).
- **Fehring (2012)**, Marquette University NFP dataset (~1,665 cycles, 159 women).
- **South Indian Cycle Cohort**, PubMed `1340049` (31.8-day mean).
- **Higham, Shaw & O’Brien (1990)**, PBAC blood-loss chart.
- **Ahmed & Kashem (2020)**, UCI Maternal Health Risk dataset (CC BY 4.0).
- **Prasoon Kottarathil**, Kerala PCOS dataset (Kaggle, 541 women, 10 hospitals).
- **Bharali et al. (2022)**, *Cureus* PMC9826643 (India PCOS ~10% Rotterdam).
- **van Eijk et al. (2016)**, MHM school absence meta-analysis.
- **Poon et al. (2019)** (*Int J Gynecol Obstet* 145 S1:1–33), **Marić et al. (2020)** (*AJOG MFM* 2(2):100100), **Artzi et al. (2020)** (*Nature Medicine* 26(1):71–76).
- **Miner et al. (2016)** (*JAMA Intern Med* 176(5):619–625) — safety-first rule checks before AI.
- *(Note: `SAKHI_RESEARCH_PAPERS_AND_NOVELTY.txt` is explicitly marked outdated / DO NOT SUBMIT due to unverified patent numbers and overclaims; use `SAKHI_NOVELTY_AND_RESEARCH_COMPARISON.txt` instead.)*

---

## 16. Repository Structure & Media/Deck Assets

```text
SAKHI/
├── frontend/                   Next.js 15 web app (16 pages, 50 API routes, 17 Vitest suites)
│   ├── app/                    Pages + /api/* route handlers
│   ├── components/             Dashboards, cards, PDF preview, ASHA, Sense, Admin, chat, charts
│   ├── context/ & hooks/       LanguageContext, useSakhiChat, useDynamicTranslations, notifications, docs
│   ├── lib/                    Domain logic, store, auth, chat/, ml/, translations/ (9 langs, 1,413 keys)
│   ├── public/                 Logos, doll PNGs (lip-sync), previews, pdf.worker.min.mjs
│   └── tests/                  17 Vitest suites
├── mobile/                     Expo 58 / React Native 0.88 app (23 screens, 68 components)
│   ├── app/                    her/, mom/, (auth)/, onboarding/, chat, triage, lab-report, doctor-summary, settings
│   ├── components/ & theme/    Native UI, SVG charts, cream/lavender/plum light+dark theme
│   ├── lib/shared/             43/43 exact auto-synced copies from frontend/lib/
│   └── scripts/sync-shared.mjs Deterministic shared-code sync script
├── ai-health-app/
│   ├── ml-service/             FastAPI service, train_models.py, train_pcos.py, scripts/, data/, models/
│   └── start.sh / start.ps1    Convenience launchers (ports 8000 & 3000)
├── supabase/migrations/        202612110001 (RLS hardening) & 202612110002 (verification)
├── .github/workflows/          android-apk.yml (CI APK build → android-latest release)
├── scripts/                    add_vocab_and_keys.js, audit_translations.js
├── docs/                       Pitch decks, PDFs, review guide, ReFlow template, finale plan, local AI specs
│   ├── FINALE_WIN_PLAN.md, PITCH_SCRIPT.md, ReFlow_2026_Team_Presentation_Template_FOR FINALE.xlsx
│   ├── SAKHI Pitch Deck.pptx, Sakhi_FAB4_Reflow.pptx, SAKHI_FAB4_ReFlow2026.pdf
│   ├── SAKHI_Review_and_Pitch_Guide.html / .pdf
│   └── superpowers/specs/      2026-11-12-cactus-local-ai-design.md, 2026-11-12-hybrid-local-ai-plan.md
├── posters/                    Untracked local visual assets: brochure-1.png, pamphlet-1.png,
│                               poster-1-overview.png, poster-2-architecture.png, poster-3-impact.png
├── vercel.json                 Vercel multi-service config (frontend + ml-service)
└── Root Docs                   README.md, ARCHITECTURE.md, BUSINESS.md, CLINICAL_REVIEW.md,
                                DEMO.md, RESEARCH.md, SUBMISSION.md, SECURITY_TEST_REPORT.md,
                                SUPABASE_SECURITY_REMEDIATION.md, REMAINING_SECURITY_RISKS.md,
                                DATABASE_MIGRATION_PLAN.md, SCORE_IMPROVEMENT_IDEAS.md, project.md
```

---

## 17. Getting Started & Deployment

### Local Web + ML Service
```bash
# 1. Configure frontend
cd frontend
cp .env.example .env.local      # Set NEXTAUTH_SECRET at minimum
npm install
npm run dev                     # http://localhost:3000

# 2. Optional Python ML service (TS fallback works without it)
cd ../ai-health-app/ml-service
pip install -r requirements.txt
uvicorn main:app --port 8000    # Set ML_SERVICE_URL=http://127.0.0.1:8000 in frontend/.env.local

# Or launch both at once:
cd .. && ./start.sh             # macOS/Linux (or .\start.ps1 on Windows)
```

### Local Verification Commands
```bash
cd frontend && npx tsc --noEmit && npm test && npm run build
cd ../mobile && npm run sync-shared && npm run typecheck && npm run lint
python ai-health-app/ml-service/scripts/check_parity.py   # 200 Python vs TS checks
```

### Production Deployment
- **Web + ML Service:** Vercel multi-service (`vercel.json`), setting `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, `DATABASE_URL`, `GEMINI_API_KEY(S)`, optional `GOOGLE_CLIENT_*`, `RESEND_API_KEY`, `SAKHI_ADMIN_EMAILS`, `SAKHI_SENSE_EXCLUDE`.
- **Android APK:** Push changes under `mobile/**` to `main` (or trigger `workflow_dispatch`) to rebuild and publish `sakhi.apk` under GitHub Release tag `android-latest`.

---

## 18. Known Bugs, Legacy-Doc Discrepancies & Pending Items

### Active Code Bugs / Gaps Found During Audit
1. **Mobile PDF template bug (`mobile/app/doctor-summary.tsx`, ~lines 106–170):** Missing `$` before `{t("...")}` inside a template literal causes literal `{t("doctor.cycle")}` strings to appear in generated Her-mode mobile PDFs.
2. **Two unwired Gemini tools:** `analyze_pcos_risk` (`herSpec.ts`) and `log_pregnancy_nutrition` (`pregSpec.ts`) are declared and implemented in `sakhiTools.ts` but **not passed** to Gemini in `engine.ts`.
3. **English-only safety replies (`lib/chat/safety.ts`):** `checkSafety` accepts `opts.lang`, but crisis/emergency/urgent messages are hardcoded in English (unlike `scopeRedirect`, which supports all 9 languages).
4. **Inconsistent default Gemini model names:** `engine.ts` and `translate.ts` default to `gemini-3.5-flash-lite`; `scope.ts` (`classify`) defaults to `gemini-2.5-flash-lite`; `/api/voice/speak` defaults to `gemini-2.5-flash-preview-tts`.
5. **FastAPI `/health` omission:** Reports `pcos: True # rule-based` and omits `pcos_symptom` even though `pcos_symptom` IS loaded and used by `/predict/pcos`.
6. **Date helper minor mismatch:** `main.py` `predict_cycle` uses server `date.today()`, while TS `scoring.ts` uses `todayIso()` (`Asia/Kolkata`).
7. **Missing `frontend/` ESLint config:** `npm run lint` cannot run non-interactively.
8. **Missing mobile native OCR/STT:** Native mobile lacks on-device OCR (`tesseract.js` is web-only; uses Gemini vision + manual entry) and native speech-to-text input (TTS only via `expo-speech`).
9. **Android release signing:** `.github/workflows/android-apk.yml` has no custom release keystore secrets configured.
10. **Missing optional CSVs in repo:** `data/pcos_symptoms.csv` (Kaggle licence check) and `FedCycleData071012.csv` (Marquette real-cycle test fixture; 3 tests skipped).
11. **Stale comments & scripts:** `languages.ts` line 20 & `mobile/lib/i18n.tsx` say "8 languages", `voice.ts` header says "23 Indian languages", and `scripts/add_vocab_and_keys.js` covers only 8 languages (omits `or`).

### Major Contradictions Between Older Docs and Live Code
| Topic | Older Docs Claim | Actual Live Codebase |
|---|---|---|
| **Languages** | 4 (`RESEARCH.md`/`SUBMISSION.md`) or 8 (`PITCH_SCRIPT.md`, Odia "to do") | **9 languages including Odia (`or`)**, 1,413 keys each, 100% parity |
| **ASHA View** | "Not built yet" (`SUBMISSION.md`, `FINALE_WIN_PLAN.md`, `PITCH_SCRIPT.md`) | **Built:** `/asha`, `/sense/team`, `/api/asha/{link,team,today}`, `asha.test.ts` |
| **PCOS Model** | Rule-based only (`SAKHI_NOVELTY_AND_RESEARCH_COMPARISON.txt`) | **Both:** Kerala ML (`pcos_symptom`, AUC `0.88`) + Rotterdam 2003 rules |
| **Architecture & ML files** | Express `:3001`, `.pkl` RandomForest classifiers, Tailwind v3, Lucide | 2-tier Next.js 15 + FastAPI + JSON logistic regression, Tailwind v4, Phosphor Icons |
| **Mobile Docs** | `mobile/README.md` / `PARITY.md` / `AUTH_NOTES.md` list auth, tabs & features as missing | Live Google/email/reset auth, `her/` & `mom/` shells, 23 screens, 68 components |
| **Test Count** | 60 (`SUBMISSION.md`) or 85 (`PITCH_SCRIPT.md`) or 104 (`SECURITY_TEST_REPORT.md`) | **17 Vitest test files** present in `frontend/tests/` |
| **DB Encryption** | Older drafts claim "encrypted PostgreSQL / local DB" | **Not encrypted at app level** (transport TLS + RLS + isolation) |
| **Pending Live Items** | — | Apply `supabase/migrations/202612110001_*.sql` (pending approval); gynaecologist sign-off on `CLINICAL_REVIEW.md`; real-user pilot |

---

*Built by Team FAB4 (`DDMHS-14`) — Chennai Institute of Technology, Tamil Nadu.*
