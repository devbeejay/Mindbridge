# Testing MindBridge on a real phone

## Get the app onto an Android phone

1. Open the latest **Android test build** run under the repository's Actions tab
   (it runs on every push to `main`, and can be started by hand with "Run workflow").
2. Download the `mindbridge-android-test-…` artifact, unzip it, and copy the `.apk` to the phone
   (or open the download on the phone directly).
3. Open the `.apk` on the phone. Android asks to allow installs from that app (Files, Chrome, Drive): allow it once.
4. If Play Protect warns that the app is unknown, choose "Install anyway". It is signed with a test key.

This build is for testing only. It shows extra **Device test tools** at the bottom of
Profile > Notifications, and it can't be uploaded to the Play Store.

The mock sign-in code is `123456`. Nothing leaves the phone: accounts, sync and payments are mocks.

iPhone: an installable iOS build needs an Apple Developer account and an EAS build
(`npx eas-cli@latest build --profile preview --platform ios`). Until then, use the Android build.

## Notifications (the main reason for this build)

Before you start, on budget Android phones (Tecno, Infinix, itel, Xiaomi, Samsung with battery saver), go to
Settings > Apps > MindBridge > Battery and pick "Unrestricted" or "No restrictions" for one round of testing,
then repeat the key checks with the default setting. Note which phone and Android version you used.

| # | Do this | Expect |
|---|---------|--------|
| 1 | Do the first check-in and accept the reminder offer, then allow notifications | Android's permission prompt appears once |
| 2 | Profile > Notifications > Device test tools: "Send a test reminder in 10 seconds", stay in the app | A banner appears with no sound, and no red badge on the icon |
| 3 | "Send one in 2 minutes", then close the app and lock the phone | It arrives on the lock screen within a few minutes |
| 4 | Tap the test reminder | The app opens on Notifications settings |
| 5 | Pick a daily time 2 or 3 minutes ahead (change the phone clock if needed) | "Scheduled on this phone" shows it; it arrives near that time and tapping opens Today |
| 6 | Set quiet hours to cover the daily time | The note says it moves; the list shows the new time |
| 7 | Turn the daily reminder off | It disappears from "Scheduled on this phone" |
| 8 | Restart the phone | The scheduled list is the same after reopening the app, and reminders still arrive |
| 9 | Turn on airplane mode before a reminder is due | It still arrives (reminders are scheduled on the phone) |
| 10 | In Android settings, turn MindBridge notifications off and go back | The warning with "Open settings" shows, and after "Refresh list" the list is empty |
| 11 | Check in today, with streak nudge on | Today's streak nudge leaves the list |
| 12 | Weekly reflection on | The list shows "Every Sun at 18:00" (or later, if inside quiet hours) |

Android may deliver daily and weekly reminders a few minutes late to save battery. That is expected.
Anything later than about 15 minutes, or a reminder that never arrives, is a bug worth reporting
with the phone model.

## Screens against Figma

Walk each flow and note anything that differs from Figma, with a screenshot:

- Onboarding: welcome carousel, sign-up, code, age and guardian consent, privacy choices
- Mood check-in and the saved screen, including the reminder offer
- Journal: prompts, safety check-in, reflection
- Breathe: breathing and grounding exercises
- Insights and streaks, and the MindBridge+ paywall
- Crisis support and "Need help now"
- Profile: notifications, quiet hours, data and sync, export, delete account
- Offline: turn on airplane mode, then check in and write a journal entry

Also check:

- Large text: set the phone's font size to the largest. Nothing should be cut off or overlap.
- The Android back gesture and back button go where you expect.
- The keyboard never covers the field you are typing in.
- Status bar and notch areas are not covering content.
