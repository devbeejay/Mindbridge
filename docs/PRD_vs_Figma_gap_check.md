# MindBridge: PRD vs Figma gap check

Date: 6 Dec 2026
Sources: `docs/MindBridge_PRD_v1_1.docx` (labelled v1.0, May 2026, draft) and the Figma file "MindBridge", Page 5 (node 107:47121). The "Archive · Superseded screens" section was ignored.

## Summary

The designs and the PRD describe two different Phase 1 products. The Figma Phase 1 is a self-care app (check-ins, journal, breathing, insights, offline, payments, privacy) and is well designed with good states. The PRD Phase 1 also promises an AI chat companion, therapist messaging, a 30-exercise CBT library, a clinical intake and a full crisis toolkit, and none of those have Phase 1 screens. The designs add things the PRD never asks for, mainly under-18 guardian consent, burnout risk scoring and a different pricing model. Five decisions need to be made before build (see the end).

## 1. PRD Phase 1 "Must have" features with no Phase 1 screens

| PRD feature (Phase 1, Must) | What the designs show |
|---|---|
| AI chat companion (Claude, CBT/DBT) | One chat screen, in Flow 10, labelled **Phase 2**. Branded "Pulse Reflection". |
| Therapist directory, async text therapy, session history | Nothing. No therapist screens at all. |
| CBT exercise library (30+, text and audio) | 6 breathing and relaxation exercises (Flow 4). No CBT exercises (for example thought records) and no generic exercise player. |
| Personalised daily plan (AI, 10 min) | Only a "Suggested for you" card on Home. |
| PHQ-9 / GAD-7 intake in onboarding | Not in onboarding. A "Later · after day 7" section has optional questions, but they are not PHQ-9 or GAD-7 items ("how often have you woken up feeling drained?"). The PRD's clinical metrics (20% PHQ-9 and 18% GAD-7 drop) cannot be measured without a validated baseline. |
| Personalisation quiz (culture, language, content format) | Only "What best describes you?" (Student, Professional, Freelancer) and goals. No language, culture or format questions. |
| Anonymous mode | A "Stay anonymous" button only. No screens for what anonymous users can do, or for turning an anonymous account into a full one. |
| 2FA on login | Not designed. Sign-in is phone OTP first, with an email and password option. |
| Crisis detection in journal | No safety check-in prompt designed. |
| Safety plan builder (offline) | Not designed. |
| Crisis hotline routing | "Need help now" exists, but in Flow 10 (**Phase 2**). Yet a "Get help" button sits on every Phase 1 screen, and the a11y notes say it must work offline. Helpline numbers are placeholders. |
| Emergency contact alert | "Message a trusted contact" row and a "Trusted contact · Not set" row in Profile, but no screen to set up the contact or the pre-agreed message, and no "sent" state. |
| App store billing (Apple IAP / Google Play) | Checkout shows only Paystack and Flutterwave. There is a "Restore purchase" link but no store billing path. |

## 2. Screens with no PRD requirement

- **Age check and guardian consent** (Flow 1): 16+ only, guardian consent for 16 to 17, limited access while waiting, under-16 block. Sensible for NDPA, but not in the PRD at all. The PRD's persona Adaeze is 22, so no conflict there.
- **NDPA consent screen** with per-purpose toggles. Covered in spirit by the PRD's NDPA requirement.
- **Burnout risk score, energy, sleep, trigger analysis** (Flow 5, frames "insight" and "Trigger analysis"). The PRD puts trigger identification in **Phase 2** and has no burnout score. These two screens use the old "Pulse" brand.
- **Flow 9 Burnout and recovery plan** (beyond Phase 1). Not in the PRD in any phase. It fits the Emeka persona, but needs a PRD line if it stays.
- **Weekly reflection** in the journal ("made on your device from your own entries").
- **Reminder settings** with quiet hours and a streak nudge; **Data and sync** with Wi-Fi-only and low-data mode. Both reasonable extensions of the PRD's push and offline requirements.
- **Yearly plan, student plan, 7-day free trial, USSD and mobile money.** Not in the PRD.
- **14-day account recovery after deletion.** PRD only says deletion within 30 days. Compatible, but should be written down.

## 3. Phase and priority mismatches

| Item | PRD | Figma |
|---|---|---|
| AI chat companion | Phase 1, Must | Phase 2 |
| Crisis support (hotline, trusted contact) | Phase 1, Must | Phase 2 (but "Get help" is on every Phase 1 screen) |
| Trigger identification | Phase 2, Should | Phase 1 (Flow 5 trigger analysis) |
| Flutterwave | Phase 2 | Phase 1 checkout (mobile money) |
| Pidgin language | Phase 2 | Phase 1 welcome screen says "in English or Pidgin"; Profile shows only English |
| Streaks | Phase 2 (badges) | Phase 1 (streaks, no badges). Fine, the PRD's retention section calls for streaks. |
| Premium price | ₦2,500 a month | ₦3,500 a month, ₦29,900 a year (marked placeholders) |
| Free tier | Unlimited mood tracking, 5 CBT exercises a month, 10 AI chats a month | Check-ins, journal, all breathing exercises and 7-day trends free; 3 AI reflections a week; 30 and 90-day trends paid |
| Premium value | Full library, unlimited AI chat, therapist messaging | Unlimited AI reflection, full recovery library, early burnout alerts (the last two are Flow 9, beyond Phase 1) |

The paywall sells features that are not in Phase 1. "AI reflection" is metered in Phase 1, but the only AI screen is Phase 2, so it is unclear what a Phase 1 user is paying for beyond weekly reflections and longer trends.

## 4. Missing states in the Phase 1 designs

The designs already cover many states well (OTP wrong or expired, no connection at sign-up, journal empty, loading, load error, save failed, insights warming up, payment pending, failed and success, offline home and sync). Still missing:

- **Flow 1:** anonymous path; forgot password; email OTP; guardian declines or the request expires; resend to guardian.
- **Flow 2:** OS notification permission denied.
- **Flow 4:** audio loading or not yet downloaded; paused player; exercise exited early.
- **Flow 5:** insights loading and error; export in progress and done.
- **Flow 7:** manage or cancel subscription; trial ending reminder; restore purchase result; pending payment expired.
- **Flow 8:** language picker; trusted contact setup; export done; delete confirmed; sign-out confirmation; reminders "Off" state reached from Profile.
- **Crisis:** helpline call failed or no signal; trusted contact message sent.
- **Responsive:** only Home, two check-in screens and Need help now were checked at 360 and 320 wide.
- **Accessibility:** PRD requires high contrast mode and minimum 16sp text. The design notes allow 12 px text and 14 px body, and no high contrast mode is shown.

## 5. Outdated or inconsistent items

- **AI model.** PRD names `claude-sonnet-4-6` twice (sections 2.4 and 7). The current Sonnet model is Claude Sonnet 5.5 (`claude-sonnet-5-5`). Pin the model in config, not in the PRD, and check again at build time.
- **Where AI runs.** The design says weekly reflection is made "on your device" and the chat header says "on-device · 0 data shared". The PRD uses the Claude API, which is a cloud service. One of them has to change, and the privacy copy must match.
- **Data residency.** The NDPA screen says data is "kept in Nigeria". The PRD says "AWS (Lagos ap-south-1 or closest)". ap-south-1 is Mumbai, and AWS has no full Lagos region (af-south-1 Cape Town is the nearest region; Lagos has only a Local Zone). Confirm hosting before that copy ships.
- **Brand leftovers.** "Pulse" appears in the chat, trigger analysis and burnout screens and in a layer name ("Create your Pulse account").
- **Feature IDs.** Figma sections use codes F01 to F11 (F09 appears twice). The PRD has no such codes. If another feature list exists, it should be merged into the PRD.
- **PRD housekeeping.** File is v1.1 but the cover says v1.0, May 2026. Stack still lists open choices (React Native or Flutter; Daily.co or Twilio; Firebase Auth plus optional Supabase; Mixpanel and Amplitude both).
- **Payments.** Selling a digital subscription inside the app usually has to go through Apple and Google billing, with limited exceptions. Paystack or Flutterwave-only checkout in the app needs a store policy check.

## Recommended Phase 1 scope

Build Flows 1 to 8 as designed, with these changes:

1. **Pull crisis support into Phase 1.** Build "Need help now" (it is already linked from every screen), add a trusted contact setup screen and a simple offline safety plan builder, and verify the helpline numbers. Keep journal keyword detection to a gentle safety check-in prompt. Have a clinical psychologist review all of it before launch, as the PRD requires.
2. **Remove the burnout and trigger screens from Flow 5** (the "insight" and "Trigger analysis" frames). Ship the mood chart, streaks and the 7/30/90-day timeline only. Burnout and triggers move to Phase 2 with Flow 9.
3. **Move the AI chat companion to Phase 2** in the PRD, to match the designs. In Phase 1, the only AI feature is the weekly journal reflection. Decide whether it runs on the device or via the Claude API, and fix the privacy copy to match.
4. **Move therapist connect to Phase 2** in the PRD. It has no designs and needs a therapist verification pipeline and a therapist-side tool.
5. **CBT content:** ship the 6 breathing and grounding exercises plus CBT journal prompts. Design one generic text and audio exercise player so CBT content can be added without new screens. Change the PRD's "30+" to a realistic launch number.
6. **Intake:** keep onboarding short as designed. Use real PHQ-9 and GAD-7 items in the optional day-7 questions, so the clinical metrics can be measured.
7. **Payments:** settle one price and free tier, and update both sources. Use Paystack (card, transfer, USSD) plus Apple and Google billing. Keep Flutterwave and mobile money in Phase 2 as the PRD says, unless there is a reason to launch with it. Remove "early burnout alerts" and "full recovery library" from the Phase 1 paywall.
8. **Add to the PRD:** age gate and guardian consent, the NDPA consent screen, reminders and quiet hours, the 14-day recovery window.
9. **Fill the missing states** in section 4, and settle the text size and high contrast requirement.

### Decisions needed

- Is the AI chat companion Phase 1 (PRD) or Phase 2 (designs)?
- Is therapist access Phase 1 (PRD) or Phase 2?
- Is crisis support Phase 1? (Recommended: yes.)
- Which price and free tier are final?
- Will AI features run on the device or through the Claude API?

---

## Appendix A. Screen-by-screen comparison

Each Figma screen in flows 1 to 10 (archive skipped, responsive copies skipped), with the PRD Phase 1 requirement it covers. **Fit:** ✅ covers a Phase 1 requirement · ◐ partly covers one, or differs from it · ✖ not in PRD Phase 1 (PRD phase given).

### Flow 1 · Onboarding, consent and set-up (Figma: Phase 1)

| Screen | PRD Phase 1 requirement | Fit | Notes |
|---|---|---|---|
| Splash | Guided onboarding | ✅ | |
| Welcome carousel | Guided onboarding (3-screen welcome) | ◐ | Says "English or Pidgin". Pidgin is Phase 2. |
| Sign up ("Create your safe space") | Secure sign-up; Anonymous mode | ◐ | Google, Apple, email, "Stay anonymous". The anonymous path has no screens. |
| Sign in | Secure sign-up | ◐ | Phone OTP, email and password, SSO. No 2FA. |
| Verify code (OTP) | Secure sign-up | ✅ | |
| Verify code · wrong or expired | Secure sign-up | ✅ | Error state. |
| Sign up · no connection | Secure sign-up; Offline (NFR) | ✅ | |
| Privacy and consent (NDPA) | Privacy compliance (NFR, no feature row) | ◐ | Says data is "kept in Nigeria". See section 5. |
| Age check | None | ✖ | Not in the PRD in any phase. |
| Age check · under 16 | None | ✖ | Not in the PRD in any phase. |
| Guardian consent request | None | ✖ | Not in the PRD in any phase. |
| Waiting for consent | None | ✖ | Not in the PRD in any phase. |
| Waiting for consent · limited access | None | ✖ | Not in the PRD in any phase. |
| User type | Personalisation quiz | ◐ | Asks only Student, Professional or Freelancer. No language, culture or format questions. |

### Flow 2 · Daily mood check-in (Figma: Phase 1)

| Screen | PRD Phase 1 requirement | Fit | Notes |
|---|---|---|---|
| Home · one-tap check-in | Daily mood check-in | ✅ | "Suggested for you" card is a small part of the Personalised daily plan. |
| Check-in 1 · Saved | Daily mood check-in | ✅ | Shows a streak (PRD badges are Phase 2). |
| Notification permission | Daily mood check-in (push trigger) | ✅ | |
| Check-in 2 · Add detail | Daily mood check-in (optional note) | ◐ | Adds energy, sleep and workload, which the PRD does not ask for. |
| Check-in 3 · Rough day follow-up | Daily mood check-in | ◐ | Not in the PRD. Close to the crisis safety check-in, but it only offers breathing and journal. |
| Check-in 4 · Detail saved | Daily mood check-in | ✅ | |
| Home · after check-in | Daily mood check-in | ✅ | |

### Flow 3 · Guided journal (Figma: Phase 1)

| Screen | PRD Phase 1 requirement | Fit | Notes |
|---|---|---|---|
| Journal · empty | Guided journal | ✅ | |
| Journal · loading | Guided journal | ✅ | |
| Journal · load error | Guided journal | ✅ | |
| Journal list | Guided journal | ✅ | |
| Journal entry | Guided journal; Offline (NFR) | ✅ | CBT prompts, works offline. |
| Journal entry · save failed | Guided journal | ✅ | |
| Weekly reflection | None (closest: Trigger identification, Phase 2) | ✖ | AI analysis of journal entries is Phase 2 in the PRD. |

### Flow 4 · Breathing and grounding (Figma: Phase 1)

| Screen | PRD Phase 1 requirement | Fit | Notes |
|---|---|---|---|
| Exercises library | Breathing & grounding tools; CBT exercise library | ◐ | 6 exercises, none of them CBT. PRD asks for 30+. |
| Breathing player | Breathing & grounding tools (4-7-8) | ✅ | |
| Grounding 5-4-3-2-1 | Breathing & grounding tools | ✅ | |
| Body scan (audio) | Breathing & grounding tools | ✅ | |
| Muscle relaxation (PMR) | CBT exercise library (not named) | ◐ | |
| Session complete | Breathing & grounding tools | ✅ | |

### Flow 5 · Insights and streaks (Figma: Phase 1)

| Screen | PRD Phase 1 requirement | Fit | Notes |
|---|---|---|---|
| Insights · first week | Mood timeline | ✅ | |
| Insights (30 days, streak) | Mood timeline; Data export (NFR) | ✅ | Streak card is close to Progress badges, which are Phase 2. |
| Streak detail | None (closest: Progress badges, Phase 2) | ✖ | The PRD risk section does call streaks critical. |
| insight (burnout risk) | None | ✖ | Burnout score is not in the PRD. Trigger card is Phase 2. "Pulse" branding. |
| Trigger analysis | Trigger identification (Phase 2) | ✖ | "Pulse" branding. |

### Flow 6 · Reminders, offline and sync (Figma: Phase 1)

| Screen | PRD Phase 1 requirement | Fit | Notes |
|---|---|---|---|
| Reminder settings | Daily mood check-in (push) | ◐ | Quiet hours and a weekly reflection reminder are extras. |
| Home (offline) | Offline capability (NFR) | ✅ | |
| Saved offline (sheet) | Offline capability (NFR) | ✅ | |
| Data and sync | Offline capability (NFR) | ✅ | Wi-Fi-only and low-data mode are extras. |
| Check-in 1 · Saved (offline) | Daily mood check-in; Offline (NFR) | ✅ | |

### Flow 7 · Free limit and upgrade (Figma: Phase 1)

| Screen | PRD Phase 1 requirement | Fit | Notes |
|---|---|---|---|
| Free limit reached | Freemium tier | ◐ | 3 AI reflections a week, against the PRD's 10 AI chats and 5 CBT exercises a month. |
| Paywall (Naira) | Premium subscription | ◐ | ₦3,500 a month or ₦29,900 a year against ₦2,500. Sells Flow 9 features. |
| Checkout (Paystack / Flutterwave) | Paystack integration | ◐ | Flutterwave and mobile money are Phase 2. No App store billing. |
| Payment pending (bank transfer / USSD) | Paystack integration | ✅ | |
| Payment failed | Paystack integration | ✅ | |
| Payment success | Premium subscription | ✅ | |

### Flow 8 · Account, privacy and deletion (Figma: Phase 1)

| Screen | PRD Phase 1 requirement | Fit | Notes |
|---|---|---|---|
| Profile and settings | Data retention (NFR); Emergency contact alert | ◐ | Trusted contact row only, with no setup screen. The language row is Phase 2 localisation. |
| Delete account | Data retention (NFR) | ✅ | Adds a 14-day recovery window. |
| Signed out | Secure sign-up | ✅ | |

### Flow 9 · Burnout and recovery plan (Figma: beyond Phase 1)

| Screen | PRD Phase 1 requirement | Fit | Notes |
|---|---|---|---|
| burnout | None | ✖ | Not in the PRD in any phase. |
| recovery hub | None | ✖ | Not in the PRD in any phase. |
| Recovery plan | None | ✖ | Not in the PRD in any phase. Placeholder text only. |

### Flow 10 · Crisis support and AI chat (Figma: Phase 2)

| Screen | PRD Phase 1 requirement | Fit | Notes |
|---|---|---|---|
| Need help now | Crisis hotline routing; Emergency contact alert | ◐ | The PRD says Phase 1 Must, but Figma labels it Phase 2. Helpline number is a placeholder. |
| chat | AI chat companion | ◐ | The PRD says Phase 1 Must, but Figma labels it Phase 2. "Pulse" branding, "on-device" copy. |

Outside flows 1 to 10, the "Later · Optional profile questions" section has 2 screens: a wellbeing question and goal selection. Together they cover part of Guided onboarding and the Personalisation quiz. They are not PHQ-9 or GAD-7 items.

**Totals for the 58 screens:** 30 ✅, 16 ◐, 12 ✖. Of the 12 ✖, 5 are guardian consent screens (not in the PRD), 3 are Flow 9 (not in the PRD), and 4 are Phase 2 in the PRD or not in it at all (weekly reflection, streak detail, burnout insight, trigger analysis).

## Appendix B. PRD Phase 1 requirements with no Phase 1 screen

| PRD Phase 1 requirement | Priority | Closest Figma screen | Status |
|---|---|---|---|
| Guided onboarding: PHQ-9 / GAD-7 intake | Must | "Later" optional questions (not PHQ/GAD items) | Missing |
| Secure sign-up: 2FA on login | Must | None | Missing |
| Anonymous mode | Must | "Stay anonymous" button on Sign up | Entry point only |
| Personalisation quiz: language, culture, content format | Must | User type | Partial |
| CBT exercise library (30+, text and audio) | Must | Exercises library (6 breathing and relaxation) | Partial |
| AI chat companion | Must | chat (Flow 10, Phase 2) | Phase 2 screen only |
| Personalised daily plan | Must | "Suggested for you" card on Home | Partial |
| Therapist directory | Must | None | Missing |
| Async text therapy | Must | None | Missing |
| Session history | Must | None | Missing |
| Crisis detection (journal) | Must | None | Missing |
| Safety plan builder (offline) | Must | None | Missing |
| Crisis hotline routing | Must | Need help now (Flow 10, Phase 2) | Phase 2 screen only |
| Emergency contact alert | Must | Need help now row; Profile "Trusted contact" row | No setup or sent screens |
| App store billing (Apple IAP / Google Play) | Must | "Restore purchase" link | Missing |
| Accessibility: high contrast mode (NFR) | — | None | Missing |
| Data export (NFR) | — | Export button, Profile row | No progress or done state |
