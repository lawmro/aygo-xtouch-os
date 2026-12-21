# Toyota Aygo II Phase 2 (`AB40` · 2018 · 89 CV · 5-Door · `x-shift`) Custom `x-touch` OS

> **Live Interactive Demo:** **[https://aygo-xtouch-os.vercel.app](https://aygo-xtouch-os.vercel.app)** — test-drive inside the simulated 7" Pioneer `x-touch` bezel (`W`/`S` pedals, `A`/`D` paddles, `R/N/E/M` gears, or click **IN-CAR FULLSCREEN MODE**).

![Toyota Aygo x-touch Custom OS Cockpit](screenshots/cockpit-preview.png)

A custom 7-inch (800×480 / responsive fullscreen) infotainment, DAB+ Web Radio, Night Radar GPS, and live OBD2 telemetry **Progressive Web App (PWA)** built specifically for the **2018 Toyota Aygo II Phase 2 (89 CV, 5-door, `x-shift` automated manual)** — designed to work **in-car for €0 to €30 total**.

---

## Quick Start (Desktop & Local Wi-Fi Phone Test)

```bash
cd aygo-xtouch-os
npm run dev
```

- **On Desktop:** Open `http://localhost:5173` to test-drive inside the piano-black **Pioneer 7" x-touch bezel** with interactive `x-shift` steering paddles (`A` / `D` or `[` / `]`), `R · N · E · M` gear modes, and `W` / `S` pedals.
- **In Fullscreen Car Mode:** Click **IN-CAR FULLSCREEN MODE** (or open `/?kiosk=1`) to strip the bezel and fill 100% of your phone, tablet, or mirrored `x-touch` screen.

---

## How to Run This in Your 2018 Aygo for **Under €50**

> **Why not flash the stock board?** The factory 7" Pioneer `x-touch` runs a closed, cryptographically signed embedded OS (flashing unofficial firmware bricks it), and standalone "CarPlay Android AI Boxes" cost €95–€150+. Here are the **two best ways under €50**:

### Option A — €0 to €30 (Works on *every* 2018 Aygo, iPhone or Android)
1. **Free HTTPS Hosting (€0):** Deploy this folder free to Vercel (`npx vercel --prod`) or GitHub Pages so your phone can use **Live GPS**, **Screen Wake Lock**, and **Web Bluetooth** over HTTPS, then tap **Add to Home Screen**.
2. **Bluetooth Steering-Wheel Sync (€0):** Pair your phone audio to your stock Aygo `x-touch` Bluetooth. Because this OS implements the browser `MediaSession` API, pressing **Next / Prev / Play** on your **real Aygo steering wheel** switches DAB+ stations and tracks!
3. **Live Engine RPM, Coolant & `x-shift` Gear (€18–€22):** Plug a **Bluetooth LE 4.0 OBD2** adapter (e.g. *Vgate iCar Pro BLE 4.0* or *Viecar BLE 4.0*) into the white OBD2 port above your pedals, tap **OBD2** in the top bar (Chrome on Android, or the free *Bluefy* WebBLE browser on iPhone), and get live CAN-bus RPM, speed, coolant temp, battery voltage, and automatic `x-shift` gear (`1–5`) deduction!
4. **Low-Profile Mount (€8–€10):** Add a slim MagSafe or CD/vent mount right beside the `x-touch` screen.

### Option B — €0 USB Cable Mirror onto the Stock 7" Pioneer Screen (Android + Wired AA)
- If your late-2018 Phase 2 `x-touch` has wired **Android Auto** enabled and you have an Android phone, you can use open-source **ScreenOnAuto** (enabled via Android Auto Developer Options) over a standard USB cable to mirror this fullscreen Kiosk PWA directly onto your **factory 7-inch `x-touch` touchscreen** with touch forwarding!
