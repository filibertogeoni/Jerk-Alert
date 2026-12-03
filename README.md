# Jerk Alert

Detects the jerk (the rate of change of acceleration, in m/s³). Stops the jerks.

A frontend-only web app: arm it, put the phone in your pocket, and it sounds an alarm when the phone is yanked. There is no build step and no backend.

The interface is in Italian (default) and English, switched with the toggle in the top-right corner. The choice is saved on the device. All text lives in the `STRINGS` table at the top of `app.js`.

## Files

| File | Purpose |
|---|---|
| `index.html` | The single screen |
| `style.css` | Styles |
| `app.js` | Motion detection, alarm, sound picker, wake lock |
| `sw.js`, `manifest.webmanifest`, `icon.svg` | Offline support and "Add to Home screen" |

## Running it on a phone

Browsers expose motion sensors only on secure pages, so the app must be served over **HTTPS**. Any static host works:

- **Netlify Drop**: drag this folder onto https://app.netlify.com/drop
- **GitHub Pages**: push the folder to a repo and enable Pages
- **Android over USB** (for development): run `python -m http.server 8765`, then in desktop Chrome open `chrome://inspect`, set up port forwarding `8765 → localhost:8765`, and open `http://localhost:8765` on the phone

Then use "Add to Home screen" / "Install app" so it opens full-screen.

## How detection works

1. Read `accelerationIncludingGravity` from `devicemotion` events (about 60 Hz).
2. Low-pass filter it at 8 Hz so that sensor noise doesn't dominate.
3. Differentiate: jerk = |Δa| / Δt.
4. If jerk is above the threshold while armed, the alarm sounds.

The Sensitivity slider (1–10) maps to a threshold from 800 down to 30 m/s³, on a log scale. The default is 6, which is about 130 m/s³. Use the live meter to calibrate: a yank should cross the white line, and normal handling should stay below it.

## Limitations

- **No background monitoring.** Browsers stop sending motion events when the page is hidden or the screen is off. The app keeps the screen on with the Screen Wake Lock API and shows a black screen while armed. If you lock the phone or switch apps, monitoring pauses until you come back. True background detection would need a native app.
- **Taking the phone out yourself also triggers the alarm.** Press STOP when that happens.
- **The app can't change the system volume.** Turn the volume up yourself.
- **iOS** also works (Safari 16.4+): it asks for motion permission when you tap Arm.
