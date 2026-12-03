# SAKHI · ReFlow 2026 Finale Win Plan (Team FAB4, DDMHS-14)

**Track:** Data Analytics (Data-Driven Menstrual Health Systems)
**Finale:** 4 December 2026, IIT Bhubaneswar. Finalist presentations from 12:30.

> **Our story:** "Every other team shows you data. SAKHI shows you tomorrow's problem."
> SAKHI collects each woman's data with her consent and predicts what a district will need: stock-outs, anaemia hotspots, girls likely to miss school. The prediction comes before the shortage, not after it.

## The 10 moves

- [x] **1. Build the district dashboard** (shipped as **SAKHI Sense**, `/sense`). It covers product availability, access, usage trends, awareness and outcomes. Live data shows totals only: groups under 5 are hidden and counts are rounded to 5. It works in 8 languages and has a profile menu, 7/30/90-day ranges, village filtering, CSV export and printing. *Why:* it answers the track brief word for word.
- [x] **2. Predict stock-outs.** Each woman's cycle forecast plus her pad count gives the pads short and the women who will run out in the next 14 days, by village. *Why:* we forecast, using a model tested on 1,358 real cycles.
- [ ] **3. The live two-screen moment.** *Done:* live mode refreshes every 10 s. *To do:* rehearse with the phone and the laptop, record a backup video, ~~set `SAKHI_ADMIN_EMAILS` on Vercel and add the demo organisation login~~ (done).
- [x] **4. The Menstrual Literacy Index.** A before/after card on Sense, and the five-question myth quiz in the web and mobile apps (Her Mode, Care), taken before use and again after 30 days. Only the score is saved. Live Sense shows paired before/after once 5 women have taken both.
- [ ] **5. Make it local to Odisha.** Odia on the demo screens (marked as a draft) and the link to Odisha's KHUSHI free-pad scheme (check the current details).
- [ ] **6. Show real traction, honestly.** "21 early users, 18 active in the last 30 days" and Aram's acceptance screenshot. First remove team and test accounts (`SAKHI_SENSE_EXCLUDE`).
- [x] **7. A privacy-by-design slide.** Consent, totals only, groups under 5 hidden, she can delete everything, no ads, no data selling.
- [x] **8. One slide linking all five tracks.** Sense (data), the literacy index (awareness), cloth, cups and Aram's pads (reusable products), disposal advice (waste), the app (digital health).
- [x] **9. A tailored ask.** IIT Bhubaneswar REP incubation, a UNICEF or Sulabh pilot district, AIIMS Bhubaneswar validation, ₹14 lakh.
- [ ] **10. A leave-behind and a Q&A drill.** A printed A4 page with QR codes; drill the 5 hardest questions with one owner each.

## Tonight's order
- [x] #1 and #2: Sense with the stock-out forecast.
- [x] #4: the literacy index card on Sense and the quiz on web and mobile.
- [ ] #3: rehearse the live two-screen moment and record a backup video.
- [x] #7–#9: deck rebuilt on the official 7-slide finale template (Problem, Solution, Innovation, Evidence, Market, Sustainability, Impact) plus 2 supplementary slides (Sense demo, stock-out forecast), Data Analytics track. #6 traction numbers still to add once test accounts are excluded.
- [ ] #5: Odia, if time allows.
- [ ] #10: print the leave-behind and run the Q&A drill.
- [ ] Commit and push the Sense work (not committed yet).

## Answer to "Why pay if it's free for women?"
She gets **her own** data free and can show it to any doctor. Institutions pay for **everyone's** data (with consent, totals only) and for **alerts before problems happen**:
- **NHM / district:** 1,000 women on one screen, and the numbers it already reports on.
- **Clinic:** all its patients between visits; danger usually happens when the patient isn't in the room.
- **CSR sponsor:** audited impact numbers.

> "Her app is free forever. Institutions don't pay for her report. They pay to see a thousand women at once, between visits, and to act before something goes wrong."

## Rules
- Label any simulated data as a "simulated demo district". Never present it as real.
- Stop building at 2 am. A broken live demo costs more than a missing feature.
- Network at the 2:30 pm open dialogue, and bring the leave-behind.
