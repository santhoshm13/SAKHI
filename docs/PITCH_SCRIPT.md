# SAKHI · Finale pitch script, judge edition

Team FAB4 · ReFlow 2026 Finale · Data Analytics track · Deck: `docs/SAKHI_FAB4_ReFlow2026.pptx` (11 slides)

This file has four parts:
1. **The pitch script**, slide by slide (full version about 8 minutes; cut marks for a 5–6 minute slot).
2. **Every model and dataset**, with exact sources and numbers, so any technical question can be answered.
3. **How ASHA workers will onboard women**: what exists today and the flow we will build.
4. **Q&A bank**: technology, competitors, business, privacy, operations.

Everything here is checked against the code in this repo. Where something is planned and not built, it says so. Never claim more on stage than this file does.

---

## How to win the room

**The one line every judge should repeat afterwards:**
> "Every other dashboard shows you data. SAKHI shows you tomorrow's problem."

**Three things the panel must remember:**
1. We **forecast** shortages and health risks village by village, 14 days ahead. We don't just report.
2. Our models are **validated on real, named datasets**, and we tell you exactly where they are weak.
3. The woman **gets care back every day**, so the data keeps flowing. That is why our dashboard stays live when survey data goes stale.

**Who is on the panel, and what each one listens for:**

| Panel member | What they want to hear | Where we give it to them |
|---|---|---|
| Public health / government (NHM, district) | Village-level, monthly, fits ASHA and NHM workflows | Slides 2, 3, 10; ASHA flow (part 3) |
| Technical / ML faculty | Real datasets, honest validation, explainable models | Slides 5, 7; part 2 |
| NGO / UNICEF / development sector | Consent, privacy, women's agency, measurable outcomes | Slides 3, 4, 10 |
| Investors / incubators (IIT Bhubaneswar) | Who pays, cost to serve, scale path, team honesty | Slides 8, 9, 10 |

**Delivery rules**
- Look at the judges, not the screen. Point at one number per slide, not every number.
- Pause two seconds after each **bold** line.
- Say "validated" only for things marked validated. Say "simulated" every time the demo district is on screen. Judges reward honesty and punish one caught exaggeration.
- Keep `sakhi1.vercel.app/sense-demo` open in a browser tab as a backup.
- Speaker A takes slides 1–5, speaker B takes 6–11, and both stay for Q&A. Agree in advance who answers which Q&A topic (part 4).

---

## Part 1 · The pitch script

`[CUT]` marks lines to drop when you have only 5–6 minutes.

### Slide 1 · Title (about 20 s)

Good afternoon. We are Team FAB4 from Chennai Institute of Technology, and we're in the Data Analytics track.

Every month, somewhere in India, a girl stays home from school because the pads ran out, and nobody knew they would. Every month, a woman bleeds heavily for a year before anyone thinks of an Hb test.

**Every other dashboard shows you data. SAKHI shows you tomorrow's problem.**

### Slide 2 · Problem & target beneficiaries (about 55 s)

Let me start with the numbers. According to NFHS-5, one in five women aged 15 to 24 still doesn't use a hygienic method. Fifty-seven percent of women aged 15 to 49 are anaemic, and heavy menstrual bleeding is one of the common causes. A meta-analysis of Indian studies, van Eijk and colleagues in 2016, found that about one in four girls misses school during her period.

`[CUT]` And it isn't only about access to pads. In Tamil Nadu, where 98 percent of young women use a hygienic method, a study of 393 girls found that one in three still lacked good hygiene practice.

But here is the real problem, and the reason we're in the Data Analytics track: **no one can see this in time.**
- Supply records tell a district how many pads were sent out, not how many are left in a girl's home.
- A woman with months of heavy bleeding and fatigue is never flagged for a blood test, because nobody records it.
- Awareness sessions are run, but almost never measured before and after.
- The best data we have, NFHS, arrives every four to five years, at district level.

**So India plans menstrual health on data that is years old.**

We serve girls and women aged 12 to 49 in rural and small-town India, often on a shared phone and a patchy network, starting with a pilot in rural Tamil Nadu. And we serve the people who serve them: ASHA workers, NGOs, school programmes and district health officers.

### Slide 3 · Solution & value proposition (about 60 s)

SAKHI turns **one daily check-in into care for her and data for her district.**

Here is how it works. She checks in on her phone, by chat, voice or a tap, in one of eight Indian languages: Hindi, Tamil, Telugu, Kannada, Malayalam, Marathi, Bengali or English. It works offline; entries wait on the phone and sync when the signal returns.

Nothing leaves her record until she consents. Even then, only totals leave, and any group smaller than five women is hidden.

Organisations see those totals in **SAKHI Sense**, our district dashboard. It answers the five things this track asks for, one by one:
- **Availability:** how many women have enough pads at home, are running low, or have none, and **how many pads each village will be short in the next 14 days**.
- **Access:** which products women actually use (pads, cloth, cups) and who is running out.
- **Usage trends:** active women and check-ins per week, compared with the previous period.
- **Awareness:** our Menstrual Literacy Index, a five-question myth quiz taken before use and again after 30 days.
- **Outcomes:** anaemia follow-up, from Hb tests advised to tests done to tests still pending.

The value is different for each user. **She** gets a private cycle forecast, period-care tips for the product she really uses, and red-flag alerts, all free. **ASHA workers and NGOs** know which village to restock, test or teach this week. **Districts** get monthly, village-level evidence instead of five-year-old surveys.

### Slide 4 · Innovation & differentiation (about 60 s)

Look at what exists today.
- **NFHS** is excellent, but it comes every four to five years and stops at district level.
- **HMIS** reports are monthly, but they count what facilities issued, not what happens at home.
- **Period apps** like Flo and Maya collect daily data, but it stays locked inside one woman's phone and helps no programme.

**SAKHI is the only one on this table that updates daily, shows each village, forecasts the shortage before it happens, measures whether awareness changed, and still gives the woman free care in her language.**

Three things are genuinely new.

**First, forecasts, not reports.** We don't count past shortages. We take each woman's personal cycle forecast, the pads her own past periods needed, and the stock she logged, and add them up by village 14 days ahead.

**Second, awareness you can measure.** Our literacy index compares the *same* women before and after 30 days. That's a paired measurement, not two different crowds, so the change means something.

**Third, privacy by design.** Consent first, totals only, groups under five hidden, counts rounded to five. Even our own admin panel shows engagement, never health data.

`[CUT]` On IP: nothing is filed yet. A trademark filing is planned. The models are deliberately simple and explainable, so a government can audit and reuse them.

### Slide 5 · Prototype, validation & evidence (about 75 s)

Where are we? SAKHI is a working prototype at about TRL 5 to 6. The web app, the Android app, SAKHI Sense and the admin panel all run end to end today.

Now the evidence, with sources.

**The cycle forecast.** It's a small Bayesian model of her own cycle. It starts from a population prior of 30 days, because a South Indian cohort averaged 31.8 days and global app data about 29, then learns her personal length and variability, and sets aside outlier cycles. We back-tested it on real cycles from the Marquette University Menstrual Cycle Data, published by Fehring in 2012: **1,358 predictions from 135 women. Average error 2.13 days**, against 2.30 for averaging her last three cycles and 2.81 for a fixed 28-day calendar. Its 80 percent range contained the real date 91 percent of the time.

**The PCOS check.** A logistic regression on nine things a woman can answer herself, like irregular cycles, weight gain, hair growth and acne, with no lab test. It was trained on the Kerala PCOS dataset by Kottarathil: **541 Indian women. Cross-validated AUC 0.88, 95 percent confidence interval 0.85 to 0.91.** It still holds at 0.87 when she doesn't know her BMI or age.

`[CUT]` **The pregnancy screens.** A blood-pressure risk model on the UCI Maternal Health Risk dataset, 1,014 records from rural Bangladesh, AUC 0.84, and a blood-sugar model on the Pima Indians Diabetes dataset, 768 women, AUC 0.83. Those are not Indian data, so we label them as screening support to revalidate in India.

**The blood-loss score** is the published PBAC chart by Higham, 1990, built into pad logging. A score above 100 means heavy bleeding.

Eighty-five automated tests cover the forecast, the dashboard totals, the privacy thresholds, the safety rules and the quiz.

Outside validation: **Aram Cotton Napkins**, a women-led pad maker in Erode, reviewed SAKHI and joined as our first collaborator. Six NGOs are reviewing it, and a gynaecologist is checking every red-flag rule.

**And the honest gap:** real women have not used it at scale yet. Next is a 2 to 4 week pilot with 20 to 50 women, measuring retention, task completion and usability, and then a district pilot with an NGO.

### Slide 6 · Demo: SAKHI Sense (about 30 s)

This is the real dashboard, running on a **simulated** district of six villages, and it's labelled as simulated on screen.

At the top are women enrolled, active women, check-ins, periods due, pads short and Hb tests pending, each compared with the previous period. On the left is the action list: the villages that need something in the next 14 days. Staff switch between 7, 30 and 90 days, click into one village, and export a CSV or print it for the monthly review meeting. It works in all eight languages.

### Slide 7 · Evidence: the stock-out forecast (about 35 s)

This is the moment that makes SAKHI different. For every woman, we predict when her next period starts, estimate how many pads she'll need from her own past periods and flow, and subtract what she has at home. Then we add it up by village.

In this simulated district, **75 women will run out within 14 days, and the villages are 722 pads short**, with Village C worst at 187.

**So the NGO restocks Village C before the shortage, not after the girl has already missed school.**

### Slide 8 · Market, adoption & scalability (about 45 s)

Women use SAKHI free. The paying adopters are NGOs, NHM district teams, CSR sponsors and clinics.

We don't depend on app-store marketing. We go through the people women already trust:
- **10.4 lakh ASHA workers** sign women up on home visits.
- **Schools** use the literacy quiz in period-health sessions.
- **Self-help groups and NGOs** bring it to meetings.
- **Clinics** print a QR code on antenatal cards.

The market is real: India's femtech market was about 1.49 billion dollars in 2025, by IMARC's estimate, and menstrual health is the largest share of women's health apps.

`[CUT]` Aram Cotton Napkins is confirmed. We're approaching Gramalaya, Eco Femme, IFMR LEAD and NHM Tamil Nadu; none of those have signed yet.

We scale from one district with 1,000 women and 50 ASHA workers in year one, to all of Tamil Nadu, then other states, and eventually a dashboard for every district.

### Slide 9 · Business model & sustainability (about 45 s)

**Free for every woman. Institutions pay for the district view.**
- A **state health mission** pays 10 to 30 rupees per woman a year, or a district licence.
- **NGOs and CSR sponsors** pay 20 to 50 lakh rupees a year to sponsor a district and get audited impact reports.
- **Clinics** pay 1,500 to 3,000 rupees a month for patient tracking between visits.
- `[CUT]` A **Care Store** earns a 5 to 15 percent margin on partner pads, always showing free and one-rupee pads first.

These prices are estimates we will test with partners. It is cheap to run: about **₹1.5 per user a month at 10,000 users**, because most answers come from our offline engine and AI use is capped.

The pilot year needs about **14 lakh rupees**, mostly for people on the ground. In the early years, grants like BIRAC BIG, CSR and public programmes fund the work. No ads, and no selling of data, ever.

### Slide 10 · Impact, roadmap & support required (about 60 s)

We'll measure our impact **on the dashboard itself**, so you never have to take our word for it.

In 12 months:
- 1,000 women and 50 ASHA workers onboarded.
- Stock-outs flagged 14 days ahead in every pilot village.
- Half of all anaemia flags followed by an Hb test.
- A measurable rise in the literacy index.
- Safe use of reusables tracked by village.

The reach targets are ours; the health targets will be set against the pilot partner's baseline.

We've planned for the risks:
- **Privacy:** consent, totals only, a DPDP Act review.
- **Low uptake:** ASHA-assisted sign-up and self-help-group champions.
- **Low literacy:** voice in eight languages.
- **Unsafe advice:** red-flag rules that run before any AI, plus gynaecologist review.
- **Regulation:** we position it as screening support, not diagnosis.

Milestones:
- **Next 3 months:** clinician sign-off, a 50-woman pilot and the ASHA view.
- **6 months:** 1,000 women and the first real district on SAKHI Sense.
- **12 months:** a state partnership and 10,000+ women.

**What we're asking you for:** about 14 lakh rupees of pilot funding, incubation at IIT Bhubaneswar, a pilot district with UNICEF, Sulabh or an NGO partner, clinical validation with AIIMS Bhubaneswar, and mentoring on health-data law.

### Slide 11 · Thank you (about 20 s)

Today, a district finds out about a shortage when a girl has already missed school.

**With SAKHI, it finds out 14 days earlier. Every other dashboard shows you data. SAKHI shows you tomorrow's problem.**

Help us put a real district on this dashboard. You can open it right now at sakhi1.vercel.app/sense-demo.

Thank you. We'd love your questions.

---

## Part 2 · Every model and dataset

Say "validated" only for rows marked **Validated**.

| What it does | Method | Data and source | Result | Status and limits |
|---|---|---|---|---|
| **Next-period forecast** (Her Mode, and the base of the stock-out forecast) | Bayesian normal-normal model of her own cycle length and variability. Population prior 30 days (worth 2 cycles), spread 3 days. Outlier cycles set aside. Gives an 80% date range, not one date. | Prior: Bull et al. 2019, *npj Digital Medicine* 2:83 (about 29 days); South Indian cohort, 31.8 days (PubMed 1340049). Back-test: **Marquette University Menstrual Cycle Data** (Fehring 2012; about 1,665 cycles from 159 women). | **1,358 predictions, 135 women. Average error 2.13 days** (last-3 average 2.30, fixed 28-day calendar 2.81). 80% range held 91%. | **Validated** on real cycles. The Marquette women are US women using fertility awareness, so we will re-check on Indian pilot data. |
| **Pad shortfall, 14 days** (SAKHI Sense) | Deterministic: forecast × pads needed (from her own pad log and flow) − stock at home, summed by village. | Her own logs. | Shown on the simulated district: 75 women, 722 pads short. | Arithmetic on the validated forecast. Accuracy on real stock data is untested until the pilot. |
| **PCOS check** | Logistic regression on 9 self-reportable answers: irregular cycles, period days, BMI, age, weight gain, hair growth, skin darkening, hair loss, pimples. | **PCOS dataset, Kerala, India** (Kottarathil, Kaggle), 541 women, 32.7% PCOS. | **AUC 0.88** (95% CI 0.85–0.91, bootstrap), 5-fold stratified cross-validation, Brier 0.118. Sensitivity 86% / specificity 76% at threshold 0.23. Without BMI and age: AUC 0.874. Gradient boosting was 0.848, so the simpler model won. | **Validated** internally on Indian data. No independent external dataset yet. |
| **Pregnancy blood-pressure risk** | Standardised logistic regression: systolic BP, diastolic BP, blood sugar, age, heart rate. | **UCI Maternal Health Risk** (Ahmed & Kashem 2020), 1,014 records, rural Bangladesh; duplicate rows removed to stop leakage. | AUC 0.836 (gradient boosting 0.913, kept only for comparison). | Screening support only. The labels are overall maternal risk, not a preeclampsia diagnosis; data is from one region. |
| **Pregnancy blood-sugar risk** | Logistic regression: glucose, BMI, age, pregnancies. | **Pima Indians Diabetes Database** (NIDDK), 768 women aged 21+. | AUC 0.833, 5-fold cross-validation. | Screening support only. Not Indian data. |
| **Blood-loss score** | **PBAC**, the pictorial blood loss assessment chart (Higham, Shaw & O'Brien 1990). | Published clinical chart. | Above 100 means heavy menstrual bleeding. | Clinical standard, built into pad logging. |
| **Anaemia watch** | Rules over the last 4 months: heavy-flow days, periods over 7 days, tiredness on 3+ days, dizziness or breathlessness, PBAC above 100, recent Hb or ferritin results, iron tablets. | Her own logs and lab results. | Raises "Hb test advised", tracked until a result is recorded. | Rule-based and explainable. Will be reviewed by our gynaecologist. |
| **Menstrual Literacy Index** | Five true/false myth statements. Paired before/after (same women), shown only when 5+ women took both. Only the score is saved. | In-app quiz (web and Android, live). | Simulated district: 47% → 69%. | Quiz live; real scores need the pilot. |
| **Safety red flags** | Deterministic rules that run **before any AI**, with negation handling ("no bleeding" is not a hit). | Clinical danger signs. | Emergency answers with 112, 108, the nearest hospital and a family alert. | Under gynaecologist review. |
| **Chat assistant** | Gemini 3.5 Flash-Lite (configurable), with a fully offline rule-based answer engine, or an optional self-hosted small model such as Gemma 3 1B. | Rule-based extractor decides what is saved; the AI never does. | Daily AI cap per user keeps cost at about ₹1.1 per user a month. | Not locked to one vendor; works with no AI at all. |
| **Lab report reader** | Gemini reads a photo of a lab report or MCP card. | Her photo. | Fills Hb and other values for her to confirm. | She confirms before saving. |
| **Privacy aggregation** | Groups under 5 hidden; counts rounded to 5, pads to 10; totals only. | All Sense numbers. | Tested in the 85-test suite. | Applies to live data, not the simulated demo. |

**Engineering points technical judges like:**
- **The models run on the phone.** The trained models are exported as plain JSON and scored in TypeScript, in the browser and the Android app, so screening works offline. A parity script (`check_parity.py`) checks that the Python and TypeScript outputs match.
- **We chose explainable models on purpose.** Gradient boosting scored higher on two of the three tasks. We deploy logistic regression because every factor's weight can be shown to a doctor or a government auditor.
- **We tell the truth about bad data.** The Kerala dataset's "cycle length" column actually holds bleeding days, so we use it as period length. That note is in the model card.

---

## Part 3 · How ASHA workers will onboard women

### What exists today (built)
1. The SAKHI master admin creates **organisation staff logins** (organisation name, area, staff email) in `/admin`.
2. Staff sign in on the normal SAKHI sign-in page, with Google or email and password, and land straight in SAKHI Sense.
3. Women sign up themselves in the app, in their language, and consent there.
4. Shortcut today: every organisation sees totals for **all** SAKHI users. Women are not yet linked to an organisation, a village or an ASHA.

**So yes:** to run a real programme, organisations must be able to create accounts for their ASHA workers, and women must be linked to an ASHA and a village. **That part is not built yet.** It's our next milestone ("ASHA view", next 3 months). Say exactly that if asked.

### The flow we will build

**Who creates whom:**

```
SAKHI master admin
  └─ creates an Organisation (NGO / district team) and its organisation admin
       └─ Organisation admin adds supervisors and ASHA workers
            (bulk upload: name, phone, village; no email needed)
            └─ Each ASHA gets a login and her own 6-character ASHA code + QR card
                 └─ Women join under that ASHA
```

**1. The organisation adds its ASHA workers.** The organisation admin uploads a list (name, mobile number, village) or adds them one by one. Each ASHA signs in with her **mobile number and a one-time code (OTP)**, because most ASHAs have phones but not email. She gets a personal ASHA code and a printed QR card.

**2. The ASHA onboards a woman on a home visit.** There are two ways, and both keep the woman in control:
- **On the woman's own phone (preferred):** the woman installs SAKHI, and during sign-up scans the ASHA's QR or types her code. That links her to the ASHA and the village. The consent screen is shown, and read aloud by voice, in her language, and **she** taps agree.
- **On a shared or no phone (assisted):** the ASHA opens "Add a woman" in her own app, enters the woman's mobile number, and the woman confirms with the one-time code sent to her phone. The consent screen is read to her; the ASHA cannot tick it for her. A household phone can hold more than one woman's profile, each behind its own PIN.

**3. Two separate consents, so data sharing stays her choice:**
- **Consent A (required to use the app):** her anonymous totals may count in her village's numbers.
- **Consent B (optional):** her ASHA may see her *name* on a follow-up list, but only for actions (Hb test pending, red flag, about to run out of pads), never her full diary.
- She can withdraw either consent, change ASHA or delete everything at any time.

**4. What each role sees:**

| Role | Sees | Never sees |
|---|---|---|
| Woman | Everything she logged; her forecast and care | Anyone else's data |
| ASHA worker | Her own follow-up list (only women who gave Consent B) and her village totals | Diaries, chats, women of other ASHAs |
| Supervisor / NGO staff | Totals for their villages in SAKHI Sense | Any name or single record |
| District / NHM | Totals across villages and organisations | Any name or single record |
| SAKHI master admin | Accounts and engagement counts | Any health data |

**5. What it looks like in a day:** an ASHA opens her list in the morning. It shows "4 women short of pads before their period, 2 Hb tests pending". She carries pads from the Menstrual Hygiene Scheme stock to those four homes, and reminds the two women about the Hb camp. Her supervisor sees in Sense that her village's shortfall dropped. That loop is the product.

---

## Part 4 · Q&A bank

### Technology and data

**Q: Is the dashboard data real?**
The district on screen is simulated: six made-up villages, labelled on every view. Live mode runs on real users behind a staff sign-in, with the same privacy rules. We won't show live totals publicly until a pilot partner agrees.

**Q: How accurate is the forecast, and on whose data?**
An average error of 2.13 days on 1,358 real predictions from 135 women in the Marquette University cycle dataset (Fehring 2012), against 2.81 for a 28-day calendar. That is US data, so the first thing the pilot does is re-measure it on Indian women. Our prior is set from a South Indian cohort that averaged 31.8 days.

**Q: Why not deep learning or an LSTM for the cycle forecast?**
With 3 to 12 cycles per woman, a Bayesian model that learns her own mean and spread beats a big model and gives an honest range. Deep models need thousands of cycles per user group and can't explain themselves to a doctor.

**Q: Your PCOS AUC is 0.88. Isn't that overfitted?**
It's out-of-fold: 5-fold stratified cross-validation repeated 10 times, with a bootstrap 95% CI of 0.85 to 0.91. It uses only nine answers a woman can give herself. We have no independent external dataset yet, so we call it a screening nudge to see a doctor, never a diagnosis.

**Q: The maternal and diabetes models use Bangladesh and Pima data. Is that valid for India?**
Not fully, and our model cards say so. They are screening support for a woman with no BP machine, shown with every factor's contribution. Revalidating them on Indian antenatal data, ideally with AIIMS Bhubaneswar, is part of our ask.

**Q: What happens with no internet?**
Check-ins are saved on the phone and sync later. The risk models are exported to JSON and run on the phone. The chat falls back to an offline answer engine. Red-flag safety rules work without any network.

**Q: What if the AI gives dangerous advice?**
The AI never answers danger signs first. A deterministic rule engine checks every message first and returns emergency guidance with 112, 108, the nearest hospital and a family alert. The AI also never decides what is saved to her record; a rule-based extractor does.

**Q: How do you stop someone identifying a woman from the dashboard?**
Totals only; groups under 5 are hidden; counts rounded to 5 and pads to 10; literacy shown only when 5+ women took both quizzes. Organisations never receive names or single records. These rules are covered by automated tests.

**Q: Garbage in, garbage out: what if women log wrongly or stop logging?**
Every number shows how many women it is based on, and the forecast widens its range when data is thin. Women only count as "active" if they actually checked in. Women keep logging because they get something back each day, and ASHA follow-up adds a human reminder.

**Q: What is the tech stack?**
Next.js web app, an Expo React Native Android app, Postgres document storage, a Python scikit-learn service for training, models exported to JSON for on-device scoring, Gemini 3.5 Flash-Lite for chat with an offline engine, and Vercel hosting. Eight languages throughout.

**Q: Can it scale to a state?**
The dashboard is aggregation over small per-user documents, the AI is capped per user, and the models run on the phone. Cost falls from about ₹5 per user a month at 1,000 users to about ₹1.35 at 1 lakh users.

**Q: Why should we trust a student team with health data?**
Because we built the safeguards before the features: consent first, totals only, a master admin who sees no health data, deletion on request, no ads, no data selling, and a DPDP Act review in our plan. We are also asking for a clinical and a legal partner, not just money.

**Q: Will you add a smartwatch?**
We won't make hardware. Our users can't afford a ₹3,000 watch, and that breaks the free-for-every-woman model. Later we may read from watches women already own, through Android Health Connect (temperature and resting heart rate shift across the cycle), but only if it measurably beats our 2.13-day error. A watch can't measure haemoglobin, so the Hb test stays.

### Competitors and alternatives

**Q: How are you different from Flo, Clue or Maya?**
They are personal trackers. The data stays inside one woman's phone (or the company), helps no programme, and is built for urban English-first users. SAKHI gives her the same personal value, free and in eight Indian languages, and with consent turns it into village-level planning data for the people who supply pads and run Hb camps.

**Q: The government already has HMIS, the RCH portal and the ANMOL app.**
We don't replace them. They record services delivered at facilities and by ANMs. SAKHI captures what happens at home between visits: pads left, symptoms, awareness. That's the gap the track brief is about. Our village totals can be shared alongside HMIS reports.

**Q: What about NFHS?**
NFHS is the gold standard for national estimates, but it comes every 4–5 years and stops at district level. SAKHI is monthly and village-level. We use NFHS numbers as our baseline, not as competition.

**Q: What about Kilkari?**
Kilkari sends one-way voice messages during pregnancy to about 5 crore listeners. It is not two-way, not menstrual, and doesn't collect data back. SAKHI is two-way and covers periods, hygiene and anaemia as well as pregnancy.

**Q: Free-pad schemes already exist (the Menstrual Hygiene Scheme and state schemes).**
Those schemes supply pads; SAKHI tells them where the pads are about to run out. Our dashboard makes their distribution smarter, and the app always shows free and ₹1 options first.

**Q: What stops a big company copying you?**
Three things a big tracker app can't easily copy: distribution through ASHAs and NGOs; the trust and privacy model that lets a government use the data; and a validated, explainable model stack built for Indian languages and low-end phones. Our moat is the programme relationships, not the code.

### Business and sustainability

**Q: Why would anyone pay if it's free for women?**
She gets her own data free and can show it to any doctor. Institutions pay to see a thousand women at once, between visits, and to act before something goes wrong. The NHM pays for planning, a CSR sponsor pays for audited impact, a clinic pays for patient follow-up.

**Q: How did you arrive at ₹10–30 per woman a year?**
It's an estimate we will test. It's far below the cost of one stock-out or one missed anaemia case, and in line with per-beneficiary costs of digital health programmes. We say clearly that prices are to be tested with partners.

**Q: Where does the ₹14 lakh go?**
Mostly people: a field coordinator, ASHA incentives, training, local-language content and an independent evaluation. Hosting and AI are a small part, at about ₹1.5 per user a month.

**Q: What if a government partner never pays?**
NGO and CSR sponsorship of districts and clinic subscriptions don't depend on government. Grants like BIRAC BIG fund the early years.

**Q: How will you make money from the Care Store without exploiting women?**
A 5–15% margin on partner pads such as Aram Cotton Napkins, with free and ₹1 Jan Aushadhi pads always listed first. It's optional and never the main revenue.

**Q: What is your traction?**
A working product, validated models, Aram Cotton Napkins as our first collaborator, six NGOs and a gynaecologist reviewing. We haven't run a public pilot yet, and that's exactly what we're asking for.

### Operations, ASHA and impact

**Q: Do ASHAs have time for another app?**
SAKHI saves them time: one list shows who needs pads, an Hb test or a visit, instead of door-to-door guessing. We budget ASHA incentives in the pilot, and onboarding takes one home visit.

**Q: How do organisations get ASHA accounts?**
Today the master admin creates organisation staff logins. Next, the organisation admin bulk-adds ASHAs by phone number with OTP sign-in, and each ASHA gets a QR code women scan to join. That ASHA view is our next milestone (part 3 has the full flow).

**Q: What about women without smartphones?**
Assisted sign-up on a shared household phone, with separate profiles behind PINs. Voice input for low literacy. A feature-phone or IVR channel is a later option.

**Q: How will you prove impact?**
On the dashboard itself: shortfalls flagged before they happen, Hb tests completed after a flag, literacy before and after. These are measured against the pilot partner's baseline survey, with an independent evaluation partner such as IFMR LEAD.

**Q: Why Tamil Nadu if you're pitching in Odisha?**
Our team and first partner, Aram Cotton Napkins, are in Tamil Nadu, so the pilot starts there. The product already works in eight languages, and Odia is next. We would welcome an Odisha pilot district through IIT Bhubaneswar.

**Q: Is this regulated as a medical device?**
We position SAKHI as screening support and health education, not diagnosis. Every risk result tells her to see a doctor. We'll take early CDSCO advice before any diagnostic claim, and a gynaecologist is reviewing every rule.
