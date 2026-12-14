# UniRegional App: build instructions for AI agents

Read this file first, then the files it points to. Together they hold everything needed to build the
app without access to the rest of the project.

| File | What it contains |
|---|---|
| `AGENTS.md` (this file) | Goal, stack, rules, folder layout, build order, known gaps, acceptance checks |
| `design/uniregional-app-screens.html` | **The design. Build it exactly like this.** 21 screens. Open it in a browser; the DE/EN switch (top right) shows both languages. |
| `docs/SCREENS.md` | What each of the 21 screens does: data source, actions, navigation, states |
| `docs/API.md` | Every endpoint the app uses, with request/response examples |
| `docs/DESIGN.md` | Colours, fonts, sizes, radii and shadows taken from the design file |
| `.env.example` | The one environment variable the app needs |

## 0. The most important rule: the design is fixed

`design/uniregional-app-screens.html` is the approved design. **Build every screen exactly as it is there**:
same layout, order of sections, texts, colours, sizes, icons, buttons and tab bars.
Do not add screens, fields, buttons or sections that are not in the design, and do not leave any out.
Do not "improve" or restyle it. If something in the design cannot work with the API, follow §7 (Known gaps)
and ask the product owner instead of inventing a solution.

The UI texts in German are the visible texts in the HTML. The English texts are in the `const EN = {...}`
dictionary inside the HTML's `<script>` (German text → English text). Copy both into the app's i18n files
word for word.

---

## 1. What the app is

UniRegional is a regional job and company directory (Germany, e.g. Leipzig, Halle, Dresden).
It has two areas:

**User area (no login), screens 01–09**
- Splash → Start: pick a city → browse **companies** (search, A–Z letter filter) and **jobs**
  (search, city, newest first).
- Company and job detail pages with contact actions: **call, e-mail, website**.
- **Favourites** (jobs and companies), saved on the device.
- **More** menu: employer teaser, contact, prices, privacy & terms, imprint.

**Employer area (login), screens 10–21**
- Welcome screen to choose "continue as user" or "employer login".
- Employer login with "stay logged in" and "forgot password".
- Dashboard → edit **my company** (logo, name, status, contact, address, description, images,
  documents, YouTube videos) with preview, **manage jobs** (list, create, edit, preview, delete),
  **my profile** (change password).
- Employer accounts are created by the UniRegional super admin in the web admin panel. There is
  **no registration** in the app.

Only **active** companies and jobs appear in the user area (the public API filters this).

## 2. Tech stack (use exactly this unless told otherwise)

- **Expo** (latest stable SDK), **TypeScript** (strict), **Expo Router** (file-based routes).
- **@tanstack/react-query** for all server data (caching, infinite lists, pull-to-refresh, mutations).
- **@react-native-async-storage/async-storage**: city, favourites, "welcome seen".
- **expo-secure-store**: the employer token (only when "Angemeldet bleiben / Stay logged in" is on).
- **expo-image-picker** (logo, images) and **expo-document-picker** (PDF / Word) for uploads.
- **expo-image** for logos and photos.
- A rich-text editor for the description pop-ups (bold, italic, underline, bullet list, numbered list):
  **@10play/tentap-editor** (Tiptap-based, outputs HTML). Output must stay simple HTML (p, br, strong, em,
  u, ul, ol, li).
- **react-native-render-html** to show descriptions.
- **expo-linking** (`tel:`, `mailto:`) and **expo-web-browser** (websites, PDFs, YouTube).
- **react-native-svg** if you need the exact icons from the design (they are inline SVG paths in the HTML:
  copy the `<path d="...">` values).
- Fonts: **Poppins** via `@expo-google-fonts/poppins` (400, 500, 600, 700, 800).

Check each package's current docs before use (APIs change between Expo SDKs) and install with
`npx expo install <pkg>`. Do not add Redux, a UI kit, or Axios.

## 3. Environment

```
EXPO_PUBLIC_API_URL=http://192.168.1.5:4000
```

- No trailing slash. On a real phone `localhost` is the phone: use the PC's Wi-Fi IP while developing,
  the real domain (e.g. `https://api.uniregional.de`) in production.
- Public endpoints return **absolute** file URLs. Employer endpoints return **relative** ones
  (`/uploads/...`): prefix them with `EXPO_PUBLIC_API_URL` to display them, but send them back to the API
  unchanged (relative).

## 4. Folder layout

```
app/
  _layout.tsx                    # providers: QueryClient, Auth, i18n, fonts, SafeArea
  index.tsx                      # decides: welcome (first launch) / employer dashboard (logged in) / user start
  welcome.tsx                    # 10
  (user)/_layout.tsx             # user tab bar: Start, Unternehmen, Jobs, Favoriten, Mehr
  (user)/index.tsx               # 02 Start
  (user)/companies.tsx           # 03
  (user)/jobs.tsx                # 05
  (user)/favourites.tsx          # 08 + 09 (segmented: Jobs | Unternehmen)
  (user)/more.tsx                # 07
  company/[id].tsx               # 04
  job/[id].tsx                   # 06
  employer/login.tsx             # 11
  employer/(tabs)/_layout.tsx    # employer tab bar: Dashboard, Unternehmen, Jobs, Mehr
  employer/(tabs)/index.tsx      # 12 Dashboard
  employer/(tabs)/company.tsx    # 13 (+ 14 pop-up)
  employer/(tabs)/jobs.tsx       # 16 (+ 21 dialog)
  employer/(tabs)/more.tsx       # 07 layout + "Abmelden / Log out"
  employer/company-preview.tsx   # 15
  employer/job/[id].tsx          # 17 (+ 18 pop-up); id "new" = create
  employer/job-preview.tsx       # 19
  employer/profile.tsx           # 20
src/
  api/        client.ts (fetch, token, ApiError), public.ts, employer.ts, types.ts
  auth/       AuthProvider (token, user, login, logout, stayLoggedIn)
  hooks/      react-query hooks per endpoint
  store/      city, favourites
  i18n/       de.ts, en.ts (copied from the design), useT()
  theme/      tokens from docs/DESIGN.md
  components/ one component per repeated block in the design (CompanyCard, JobCard, ContactBlock,
              LetterFilter, SortButton, Gallery, DocumentList, VideoList, RichTextModal, StatusSwitch,
              ConfirmDialog, TabBar, TealHeader, SearchCard, ...)
```

## 5. Rules

1. **Design first.** Before coding a screen, open its board in the HTML and copy the structure 1:1.
2. **Types first.** Write `src/api/types.ts` from `docs/API.md` before any screen.
3. **All texts through i18n**, German and English, copied from the HTML. Default language: German;
   English when the device language is English. (The design has no language switch inside the app.)
   Data from the API (names, descriptions) is shown as it is, never translated.
4. **Hide what is empty.** No phone → no "Anrufen" button and no phone row. No images → no "Galerie"
   section. Same for every optional field and section.
5. **Industry is never shown** in the app (it exists only in the admin panel).
6. **Loading, empty and error states** on every data screen (skeletons in the card shape, an empty message,
   an error with "Erneut versuchen / Try again").
7. **Theme tokens only**, no hard-coded colours in screens.
8. Lists: `FlatList`, `limit=20`, infinite scroll, pull to refresh. Search debounce 300 ms.
9. Employer API calls send `Authorization: Bearer <token>`. On **401** log out and go to 11.
10. Show API validation errors under the matching field (`details[].path`).
11. Accessibility: labels on icon-only buttons, touch targets ≥ 44×44, text scales.
12. Keep files small: no screen over ~250 lines; repeated blocks become components.

## 6. Build order

1. Project, fonts, theme, i18n (both dictionaries), API client and types.
2. User area: 01 Splash → 02 Start (cities) → 03 Companies → 04 Company detail → 05 Jobs → 06 Job detail.
3. Favourites 08/09, More 07.
4. Welcome 10, Login 11 (with stay logged in, forgot password), auth provider, 401 handling.
5. Employer: 12 Dashboard, 20 My profile, 13/14 Edit company + uploads, 15 Preview.
6. Employer jobs: 16 list, 17/18 edit + create, 19 preview, 21 delete dialog.
7. Compare every screen side by side with the HTML board and fix differences.

## 7. Known gaps between the design and the current backend

Do these exactly as written here; do not invent anything else.

| # | Design element | Backend today | What to do |
|---|---|---|---|
| 1 | 03: letter filter "Nach Buchstabe filtern" (Alle, A, B, …) | No "starts with" filter. `search` matches anywhere in the name. | Ask the backend team to add `letter=<A-Z>` to `GET /api/public/companies` (name starts with). Until then, build the UI and send `letter`; the backend ignores unknown params. |
| 2 | 04/15: video title and duration ("Ein Tag bei Müller Logistik", "2:45") | The API stores only the YouTube URL. | Title + thumbnail from YouTube oEmbed (`https://www.youtube.com/oembed?url=<url>&format=json`, no key). Duration is not available: leave the duration badge out. |
| 3 | 07: "Preise ansehen", Kontakt, Preise, Datenschutz & AGB, Impressum | No content in the API. | Open web URLs from a config file (`src/config/links.ts`) with placeholders until the client sends them. |
| 4 | 13: logo "max. 2 MB" | Backend allows images up to 5 MB. | Check 2 MB in the app for the logo; other images 5 MB, documents 10 MB. |
| 5 | 14/18: "412 / 2000" character counter | Backend allows 20 000 characters of HTML. | Count the plain text (tags removed) and block "Übernehmen" above 2000. |
| 6 | 13: no field for cities; 17: no phone / website fields | The API has them (admin sets them). | Follow the design: do not show them, do not send them. |
| 7 | 11: "Passwort vergessen?" | `POST /api/auth/forgot-password` e-mails a link to the **web** admin page. | Ask for the e-mail, call the endpoint, show "If the e-mail exists, a link has been sent". The reset itself happens on the web page. |
| 8 | Company QR codes (printed from the admin panel) | `GET /api/public/companies/:id` works with the id from the QR. | There is no scanner in the design: do not build one. |

## 8. Acceptance checks

- [ ] Every screen matches its board in the HTML (layout, texts in DE and EN, colours, icons).
- [ ] First launch shows 10; "Jetzt entdecken" opens the user area; "Hier anmelden" opens 11.
- [ ] Start (02): city dropdown A–Z, "SUCHE STARTEN" opens the companies list for that city.
- [ ] Companies list: search, city, letter filter, A–Z sort, infinite scroll, call / e-mail / profile actions.
- [ ] Jobs list: search, city, newest first, call / e-mail / details.
- [ ] Details show all sections of the design, hide empty ones, and the actions open dialer / mail / browser.
- [ ] Favourites survive a restart; removed items (404) disappear quietly.
- [ ] Employer login works only for company accounts (super admin accounts get "Not allowed in the app").
- [ ] "Angemeldet bleiben" on → still logged in after restart; off → logged out after restart.
- [ ] Edit company / job saves, uploads work, preview shows exactly what the user area will show.
- [ ] Deleting a job asks first (21) and removes it from the list.
- [ ] Change password works; the new token replaces the old one.
- [ ] Network off → error state with retry; 401 → back to login.
- [ ] `npx tsc --noEmit` passes; the app runs on Android and on iPhone (Expo Go).
