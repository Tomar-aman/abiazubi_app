# Screens (01–21)

Numbers and names match the boards in `design/abiazubi-app-screens.html`. **Look, texts and order
come from the design**; this file adds what the picture cannot show: data source, actions, navigation,
states. Endpoints are described in `docs/API.md`.

## Navigation

```
01 Splash
 ├─ first launch ─────────────► 10 Welcome ─┬─ "Jetzt entdecken" ─► user area (02)
 │                                          └─ "Hier anmelden" ───► 11 Login ─► 12 Dashboard
 ├─ employer token saved ──────► 12 Dashboard
 └─ otherwise ─────────────────► 02 Start

User tab bar (02–09):     Start │ Unternehmen │ Jobs │ Favoriten │ Mehr
Employer tab bar (12–21): Dashboard │ Unternehmen │ Jobs │ Mehr
```

"Weiter als Nutzer" on 11 and the welcome choice lead to the user area. Save "welcome seen" so 10 shows
only on the first launch. In the employer "Mehr" tab add "Abmelden / Log out" at the end of the 07 layout
(logout → user area 02).

---

## User area

### 01 Splash
Static. Keep it while fonts, saved city, favourites and token load (`expo-splash-screen`), max ~1.5 s.
The three dots are a pager indicator (decorative).

### 02 Start – Stadt wählen (tab "Start")
- City dropdown "Stadt auswählen (A–Z)": `GET /api/public/cities`, sorted A–Z. Show the saved city.
- "SUCHE STARTEN": saves the city and opens tab "Unternehmen" (03) filtered by that city.
  Without a city: the button opens the list for all cities.

### 03 Unternehmen – Liste
- Search field "Unternehmen hier eingeben …" → `search` (debounce 300 ms).
- City dropdown (prefilled with the saved city) → `city`.
- "Nach Buchstabe filtern": Alle, A–Z keys (horizontal scroll) → `letter` (see AGENTS.md §7 gap 1).
- Sort button "A–Z": `sortBy=name&sortDir=asc`; tapping switches to Z–A (`sortDir=desc`).
- Result count from `total`.
- Card: logo (or initials), name, city line (company `cities` names joined with ", "),
  favourite heart, buttons "Anrufen" (`tel:` phone, fallback mobile), "E-Mail" (`mailto:` email),
  "Profil ansehen" → 04. Hide a button when its value is empty.
- Infinite scroll (`limit=20`), pull to refresh.

### 04 Unternehmen – Detail
`GET /api/public/companies/:id`. Sections in the design order; hide a section without data:
- Header with "Zurück", logo, name (max 2 lines), address `street, zip city`, favourite heart.
- **Kontakt**: E-Mail, Telefon, Mobil, Website, Adresse. Each row tappable (mail, dialer, browser; address
  only shown).
- **Über uns**: description HTML.
- **Videos** ("2 Videos"): YouTube thumbnail + title from oEmbed; tap opens YouTube. No duration (gap 2).
- **Galerie** ("7 Bilder"): grid as in the design, "+3" tile when there are more; tap opens a full-screen
  viewer with swipe.
- **Dokumente** ("3 Dateien"): name + type badge (PDF / Word); tap opens the URL.
- **Offene Stellen**: the `jobs` of the response as job cards (type chip, title, cities, Anrufen, E-Mail,
  Details → 06).
- 404 → message "Dieses Unternehmen ist nicht mehr verfügbar." / "This company is no longer available." + back.

### 05 Jobs – Liste
- Search "Jobtitel oder Stichwort …" → `search`; city dropdown "Stadt auswählen" → `city`;
  sort "Neueste" → `sortBy=createdAt&sortDir=desc`.
- Card: logo, first job type as chip, title, company name, company cities, buttons "Anrufen"
  (job `phone`, fallback company `phone`), "E-Mail" (`applicationEmail`, fallback company `email`),
  "Details" → 06. Heart = favourite.
- `GET /api/public/jobs`, infinite scroll, pull to refresh.

### 06 Job – Detail
`GET /api/public/jobs/:id`.
- Header: "Zurück", job type chips, logo, title, company name, favourite heart.
- **Adresse**: company address.
- **Kontakt**: E-Mail (`applicationEmail`, fallback company `email`), Telefon (job `phone`, fallback
  company `phone`), Website (job `website`, fallback company `website`).
- **Beschreibung**: description HTML (headings and lists as in the design come from the HTML).
- **Galerie**, **Dokumente** like 04.
- **Unternehmen** card → "Profil" opens 04.
- Sticky button "Jetzt bewerben": `mailto:<application e-mail>?subject=<job title>`.
- 404 → "Diese Stelle ist nicht mehr verfügbar." / "This job is no longer available."

### 07 Mehr – Menü
- Teaser card "Du bist ein Unternehmen?" with "Preise ansehen" → link from `src/config/links.ts`.
- Rows: Kontakt, Preise, Datenschutz & AGB, Impressum → links from `src/config/links.ts` (gap 3).
- Footer logo and "Abi Azubi | Alle Rechte vorbehalten."
- The employer version of this tab adds "Abmelden".

### 08 Favoriten – Jobs / 09 Favoriten – Unternehmen
- Segmented control Unternehmen | Jobs, Unternehmen selected first. Jobs sorted "Zuletzt" (last saved first), companies "A–Z".
- Stored locally (AsyncStorage) as snapshots so the list works offline:
  `{ type, id, title, subtitle, cities, logoUrl, phone, email, jobType, savedAt }`.
- Same cards as 03 / 05. The heart removes the item.
- Empty state as in 09: "Tippe auf das Herz bei einem Unternehmen, um es hier zu speichern." +
  button "Unternehmen entdecken" (→ 03). Jobs tab: same pattern with the job texts
  ("… bei einem Job …", "Jobs entdecken" → 05).
- Opening an item loads fresh data; on 404 remove it from favourites.

---

## Employer area

### 10 Willkommen – Rolle wählen
First launch only. "Jetzt entdecken" → user area 02. "Hier anmelden" → 11.

### 11 Arbeitgeber – Login
- E-Mail, Passwort (eye toggle), "Angemeldet bleiben" checkbox, "Passwort vergessen?", "Anmelden".
- `POST /api/auth/login`. Reject accounts whose `role` is not `company`.
- Stay logged in: on → token in SecureStore; off → token in memory only.
- "Passwort vergessen?": small dialog asking for the e-mail → `POST /api/auth/forgot-password` →
  confirmation text (the reset happens on the web page from the e-mail).
- "Weiter als Nutzer" → user area. Show API errors above the button.

### 12 Arbeitgeber – Dashboard
Header with the company logo and "Willkommen zurück, <company name>" (`GET /api/companies/me`).
Menu card "Verwaltung" with three rows (icon tile, title, subtitle, chevron):
"Mein Unternehmen" → 13, "Jobs verwalten" → 16, "Mein Profil" → 20.

### 13 Unternehmen bearbeiten (+ 14 pop-up)
Load `GET /api/companies/me`, save `PATCH /api/companies/:id`.
- **Logo**: "Logo ändern" → image picker → upload (`kind=image`, max 2 MB, PNG/JPG, square crop) → set `logo`.
- **Allgemein**: Firmenname *, status switch "Status: Aktiv / Inaktiv" with the hint text.
- **Kontakt**: E-Mail *, Telefon, Mobil (optional), Website.
- **Adresse**: Adresse (street), PLZ, Stadt.
- **Beschreibung**: shows the text; "Beschreibung bearbeiten" opens **14** (bottom sheet with rich-text
  toolbar B / I / U / • / 1., counter "x / 2000", "Abbrechen" / "Übernehmen"). "Übernehmen" puts the HTML
  into the form (not saved yet).
- **Bilder**: grid + "Hochladen" (multi-select, `kind=image`); each image has a remove (×) control as in the design.
- **Dokumente**: list + "Dokument hochladen (PDF, Word)" (`kind=document`); remove per file.
- **YouTube-Videos**: list of links + "Video-Link hinzufügen"; remove per link.
- Bottom bar: "Vorschau" → 15, "Speichern" → PATCH, toast "Gespeichert / Saved", field errors from `details`.
- Leaving with unsaved changes asks to discard.

### 15 Unternehmen – Vorschau
Exactly screen 04 rendered from the **form data** (not from the API). Bottom bar "Bearbeiten" (back to 13)
and "Speichern" (same as 13).

### 16 Jobs verwalten (+ 21 dialog)
- Search "Jobs suchen …" → `search`; chips "Alle" + job types (`GET /api/public/job-types`) → `jobType`.
- `GET /api/jobs` (own jobs, active and inactive). Card: type chips, title, company name, company cities,
  status chip "Aktiv" / "Inaktiv", "Bearbeiten" → 17, "Löschen" → **21**.
- 21: dialog "Job löschen?" with the title in the text, "Abbrechen" / "Löschen" → `DELETE /api/jobs/:id`,
  then refresh the list.
- Orange "+" FAB (bottom right, as on board 16) → 17 with id `new` (create a job).

### 17 Job bearbeiten (+ 18 pop-up)
- **Allgemein**: Unternehmen (read-only, company name), Jobtitel *, Jobart chips (selected ones removable) +
  "+ Jobart" (picker from job types), status switch with hint "Job ist in der App sichtbar".
- **Bewerbung per E-Mail**: E-Mail * → `applicationEmail`.
- **Beschreibung** *: preview + "Beschreibung bearbeiten" → **18** (same sheet as 14, max 2000).
- **Dokumente**, **Bilder**: like 13.
- Bottom bar: "Vorschau" → 19, "Speichern" → `POST /api/jobs` (new) or `PATCH /api/jobs/:id`.

### 19 Job – Vorschau
Screen 06 rendered from the form data. "Bearbeiten" / "Speichern".

### 20 Mein Profil
- Header with the company logo and name.
- "Persönliche Daten": E-Mail (read-only, hint "E-Mail kann nicht geändert werden").
- "Passwort ändern": Aktuelles Passwort, Neues Passwort, Passwort bestätigen, hint "Mindestens 8 Zeichen".
- "Speichern" → `POST /api/auth/change-password`; store the returned token; clear the fields; toast.
- Check in the app: new = confirm, length ≥ 8.

### 21 Löschen bestätigen
See 16.

---

## States (all data screens)

| State | What to show |
|---|---|
| First load | Skeletons in the shape of the cards of that screen |
| Refresh | Pull-to-refresh spinner, old data stays |
| Load more | Small spinner at the end of the list |
| Empty | Short text + the screen's main action (pattern of board 09) |
| Error / offline | "Etwas ist schiefgelaufen" / "Something went wrong" + "Erneut versuchen" / "Try again" |
| Saving | Button shows a spinner and is disabled |

These states are not drawn in the design: build them with the same colours, fonts and card styles.

## Formatting

- Address: `street, zip city` (skip empty parts).
- Cities: names joined with ", ".
- File type badge: PDF for `application/pdf`, Word for DOC/DOCX.
- Website: add `https://` before opening when the value has no scheme; show it without the scheme.
- Phone: show as stored; for `tel:` remove spaces.
