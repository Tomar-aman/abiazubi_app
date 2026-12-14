# UniRegional App (React Native / Expo)

Mobile app with two areas:
- **User area (no login):** choose a city, browse companies and jobs, call / e-mail / visit them,
  save favourites.
- **Employer area (login):** edit the own company profile and manage the own jobs.

The design is the approved Azubi.App design with only the name changed to UniRegional
(`design/uniregional-app-screens.html`, 21 screens). Build it exactly as drawn.

This folder is the **starting pack** for building the app. It contains no code yet: only the spec and the
design, so the app can be built on any machine (by a developer or an AI coding agent).

```
uniregional_app/
  AGENTS.md                              ← start here (AI agents and developers)
  CLAUDE.md                              ← points Claude Code to AGENTS.md
  docs/API.md                            ← public + employer endpoints with JSON examples
  docs/SCREENS.md                        ← what each of the 21 screens does
  docs/DESIGN.md                         ← colours, fonts, sizes, components from the design
  design/uniregional-app-screens.html    ← visual design (open in a browser, DE/EN switch top right)
  .env.example                           ← EXPO_PUBLIC_API_URL
```

## How to build it on another machine

1. Copy this folder to the new machine.
2. Install Node.js (LTS), Git, and for Android: JDK 17 + Android Studio (or use Expo Go on a phone).
3. Open the folder in your editor with an AI agent and say, for example:

   > Read AGENTS.md and the docs, then build the app step by step as described.
   > Create the Expo project in this folder.

4. Copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_URL` to the backend address
   (on a real phone: the PC's Wi-Fi IP, e.g. `http://192.168.1.5:4000`, not `localhost`).
5. Start the backend (`uniregional_backend`: `npm run dev`, or `npm run dev:memory` for demo data).
6. `npx expo start`, then scan the Expo QR code with Expo Go (Android / iPhone).

## Backend facts the app relies on

- Public API base: `/api/public` (no login). Only active companies and jobs are returned. File URLs are
  absolute, built from the backend's `API_URL` env value: for phone testing set it to the PC's Wi-Fi IP,
  or images will not load.
- Employer API (`/api/auth`, `/api/companies`, `/api/jobs`, `/api/uploads`) needs a company account token.
  Company accounts are created by the super admin in the web admin panel (`uniregional_admin`); there is
  no registration in the app.

## Decisions already made

- The design is fixed: no extra screens, fields or buttons (see AGENTS.md §0 and §7).
- Applying = e-mail (`mailto:`); calling and websites open the phone's apps.
- No industry shown in the app (admin only). No QR scanner.
- Languages: German (default) and English (when the device language is English).
- Favourites are stored on the device only.
