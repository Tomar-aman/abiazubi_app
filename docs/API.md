# UniRegional API (used by the app)

Two parts:

1. **Public API** (user area, screens 01–09): `${EXPO_PUBLIC_API_URL}/api/public`. Read-only, no login.
2. **Employer API** (screens 10–21): `${EXPO_PUBLIC_API_URL}/api/...` with `Authorization: Bearer <token>`.
   See the second half of this file.

The examples below are real responses from the backend (IDs and dates will differ).

# Part 1: Public API

## Common rules

- Every response is JSON. IDs are MongoDB ObjectIds: 24 hex characters (`/^[a-f0-9]{24}$/i`).
- Only **active** companies and jobs are returned. Jobs of inactive companies are hidden too.
- File and image `url`s are **absolute** already. Use them as they are.
- Optional text fields are an **empty string** `""` when not filled, never `null`.
  `logo` is `null` when there is no logo. Arrays are `[]` when empty.
- `description` is **sanitized HTML** (tags: p, br, strong, b, em, i, u, ul, ol, li, h3, h4, a).
- Dates are ISO strings in UTC.

### Paging (lists of companies and jobs)

| Query | Default | Notes |
|---|---|---|
| `page` | `1` | 1-based |
| `limit` | `20` | max `100` |
| `search` | – | case-insensitive, matches the company **name** or the job **title** |
| `sortBy` | `createdAt` | companies: `createdAt` or `name`; jobs: `createdAt` or `title` |
| `sortDir` | `desc` | `asc` or `desc` |

Response: `{ items: T[], total: number, page: number, limit: number }`.
There are more pages while `page * limit < total`.

### Errors

```json
{ "message": "Company not found" }
```

| Status | When |
|---|---|
| `404` | Unknown id, inactive/deleted item, or an id that is not a valid ObjectId (`"Resource not found"`) |
| `429` | Too many requests (only if rate limiting is enabled on the server) |
| `500` | Server error |

Network failure (no internet, server down) throws in `fetch`: show the error state with "Try again".

---

## Types (TypeScript)

```ts
export interface StoredFile { url: string; name: string; size: number; mimeType: string }
export interface City { _id: string; name: string; zip: string }        // zip may be ""
export interface JobType { _id: string; name: string }
export interface Address { street: string; zip: string; city: string }

export interface Company {
  _id: string;
  name: string;
  logo: StoredFile | null;
  cities: City[];                 // cities the company is listed in (can be several)
  status: "active";
  email: string;
  phone: string;
  mobile: string;
  website: string;                // may lack "https://": add it before opening
  address: Address;               // the company's own postal address (not the same as cities)
  description: string;            // sanitized HTML
  images: StoredFile[];
  documents: StoredFile[];        // PDF, DOC, DOCX
  videos: string[];               // YouTube links
  createdAt: string;
  updatedAt: string;
}

export interface CompanyJobSummary { _id: string; title: string; jobTypes: JobType[]; createdAt: string }
export interface CompanyDetail extends Company { jobs: CompanyJobSummary[] }   // active jobs, newest first

export interface JobCompany {     // company data embedded in a job
  _id: string; name: string; logo: StoredFile | null; cities: City[];
  email: string; phone: string; address: Address;
  mobile?: string; website?: string;                 // only in GET /jobs/:id
}

export interface Job {
  _id: string;
  company: JobCompany;
  title: string;
  jobTypes: JobType[];
  status: "active";
  applicationEmail: string;       // where to send applications
  phone: string;                  // job contact phone, may be ""
  website: string;                // job page, may be ""
  description?: string;           // only in GET /jobs/:id (lists omit it)
  images: StoredFile[];
  documents: StoredFile[];
  createdAt: string;
  updatedAt: string;
}

export interface Page<T> { items: T[]; total: number; page: number; limit: number }
```

---

## GET `/cities`

All active cities, sorted by name (German collation). No paging.

```json
{
  "items": [
    { "_id": "6b20550c3cac9505f423ebd6", "name": "Dresden", "zip": "01067" },
    { "_id": "6b20550c3cac9505f423ebd5", "name": "Halle (Saale)", "zip": "06108" },
    { "_id": "6b20550c3cac9505f423ebd4", "name": "Leipzig", "zip": "04109" }
  ]
}
```

## GET `/job-types`

All active job types, sorted by name. Used for the filter chips on the jobs list.

```json
{
  "items": [
    { "_id": "6b20550c3cac9505f423ebda", "name": "Ausbildung" },
    { "_id": "6b20550c3cac9505f423ebdb", "name": "Duales Studium" },
    { "_id": "6b20550c3cac9505f423ebdc", "name": "Praktikum" },
    { "_id": "6b20550c3cac9505f423ebdd", "name": "Vollzeit" }
  ]
}
```

## GET `/companies?city=&search=&page=&limit=&sortBy=&sortDir=`

Companies listed in a city (`city` = city id). Without `city`, all companies.
The app always sends `city`. For an A–Z list send `sortBy=name&sortDir=asc`.

Example: `GET /api/public/companies?city=6b20550c3cac9505f423ebd5&limit=20&sortBy=name&sortDir=asc`

```json
{
  "items": [
    {
      "_id": "6b2055133cac9505f423ebde",
      "name": "Müller Logistik GmbH",
      "logo": { "url": "http://192.168.1.5:4000/uploads/2026/12/logo.png", "name": "logo.png", "size": 20480, "mimeType": "image/png" },
      "cities": [ { "_id": "6b20550c3cac9505f423ebd5", "name": "Halle (Saale)", "zip": "06108" } ],
      "status": "active",
      "email": "info@mueller-logistik.de",
      "phone": "+49 341 123456",
      "mobile": "+49 171 2345678",
      "website": "https://mueller-logistik.de",
      "address": { "street": "Hauptstraße 12", "zip": "04109", "city": "Leipzig" },
      "description": "<p>Wir sind ein <strong>Familienunternehmen</strong> mit 120 Mitarbeitenden.</p>",
      "images": [ { "url": "http://192.168.1.5:4000/uploads/2026/12/team.jpg", "name": "team.jpg", "size": 312000, "mimeType": "image/jpeg" } ],
      "documents": [ { "url": "http://192.168.1.5:4000/uploads/2026/12/flyer.pdf", "name": "Flyer.pdf", "size": 820000, "mimeType": "application/pdf" } ],
      "videos": [ "https://www.youtube.com/watch?v=dQw4w9WgXcQ" ],
      "createdAt": "2026-12-14T20:44:03.090Z",
      "updatedAt": "2026-12-14T20:44:03.090Z"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 20
}
```

The list does not include the number of jobs per company. Do not show a job count on company cards.

Letter filter (screen 03, "Nach Buchstabe filtern"): send `letter=A` … `letter=Z` (omit for "Alle").
**Not supported by the backend yet** (see AGENTS.md §7 gap 1): the backend ignores it until it is added.

## GET `/companies/:id`

One company plus its active jobs. **This is also the QR-code target**: the QR contains only the company id.

```json
{
  "_id": "6b2055133cac9505f423ebde",
  "name": "Müller Logistik GmbH",
  "logo": { "url": "http://192.168.1.5:4000/uploads/2026/12/logo.png", "name": "logo.png", "size": 20480, "mimeType": "image/png" },
  "cities": [ { "_id": "6b20550c3cac9505f423ebd5", "name": "Halle (Saale)", "zip": "06108" } ],
  "status": "active",
  "email": "info@mueller-logistik.de",
  "phone": "+49 341 123456",
  "mobile": "+49 171 2345678",
  "website": "https://mueller-logistik.de",
  "address": { "street": "Hauptstraße 12", "zip": "04109", "city": "Leipzig" },
  "description": "<p>Wir sind ein <strong>Familienunternehmen</strong> mit 120 Mitarbeitenden.</p>",
  "images": [ { "url": "http://192.168.1.5:4000/uploads/2026/12/team.jpg", "name": "team.jpg", "size": 312000, "mimeType": "image/jpeg" } ],
  "documents": [ { "url": "http://192.168.1.5:4000/uploads/2026/12/flyer.pdf", "name": "Flyer.pdf", "size": 820000, "mimeType": "application/pdf" } ],
  "videos": [ "https://www.youtube.com/watch?v=dQw4w9WgXcQ" ],
  "createdAt": "2026-12-14T20:44:03.090Z",
  "updatedAt": "2026-12-14T20:44:03.090Z",
  "jobs": [
    {
      "_id": "6b2055133cac9505f423ebdf",
      "title": "Kaufmann/-frau für Büromanagement",
      "jobTypes": [ { "_id": "6b20550c3cac9505f423ebda", "name": "Ausbildung" } ],
      "createdAt": "2026-12-14T20:44:03.117Z"
    }
  ]
}
```

404: `{ "message": "Company not found" }` (unknown or inactive) or `{ "message": "Resource not found" }` (not an ObjectId).

## GET `/jobs?city=&jobType=&company=&search=&page=&limit=&sortBy=&sortDir=`

Active jobs. `city` filters by the cities of the job's company. `jobType` = one job-type id.
`company` = one company id. The list **omits `description`**.

Example: `GET /api/public/jobs?city=6b20550c3cac9505f423ebd5&jobType=6b20550c3cac9505f423ebda&limit=20`

```json
{
  "items": [
    {
      "_id": "6b2055133cac9505f423ebdf",
      "company": {
        "_id": "6b2055133cac9505f423ebde",
        "name": "Müller Logistik GmbH",
        "logo": { "url": "http://192.168.1.5:4000/uploads/2026/12/logo.png", "name": "logo.png", "size": 20480, "mimeType": "image/png" },
        "cities": [ { "_id": "6b20550c3cac9505f423ebd5", "name": "Halle (Saale)", "zip": "06108" } ],
        "email": "info@mueller-logistik.de",
        "phone": "+49 341 123456",
        "address": { "street": "Hauptstraße 12", "zip": "04109", "city": "Leipzig" }
      },
      "title": "Kaufmann/-frau für Büromanagement",
      "jobTypes": [ { "_id": "6b20550c3cac9505f423ebda", "name": "Ausbildung" } ],
      "status": "active",
      "applicationEmail": "bewerbung@mueller-logistik.de",
      "phone": "+49 341 123456",
      "website": "https://mueller-logistik.de/karriere",
      "images": [],
      "documents": [ { "url": "http://192.168.1.5:4000/uploads/2026/12/stelle.pdf", "name": "Stellenanzeige.pdf", "size": 120000, "mimeType": "application/pdf" } ],
      "createdAt": "2026-12-14T20:44:03.117Z",
      "updatedAt": "2026-12-14T20:44:03.117Z"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 20
}
```

## GET `/jobs/:id`

One job with `description` and more company fields (`mobile`, `website`).

```json
{
  "_id": "6b2055133cac9505f423ebdf",
  "company": {
    "_id": "6b2055133cac9505f423ebde",
    "name": "Müller Logistik GmbH",
    "logo": { "url": "http://192.168.1.5:4000/uploads/2026/12/logo.png", "name": "logo.png", "size": 20480, "mimeType": "image/png" },
    "cities": [ { "_id": "6b20550c3cac9505f423ebd5", "name": "Halle (Saale)", "zip": "06108" } ],
    "email": "info@mueller-logistik.de",
    "phone": "+49 341 123456",
    "mobile": "+49 171 2345678",
    "website": "https://mueller-logistik.de",
    "address": { "street": "Hauptstraße 12", "zip": "04109", "city": "Leipzig" }
  },
  "title": "Kaufmann/-frau für Büromanagement",
  "jobTypes": [ { "_id": "6b20550c3cac9505f423ebda", "name": "Ausbildung" } ],
  "status": "active",
  "applicationEmail": "bewerbung@mueller-logistik.de",
  "phone": "+49 341 123456",
  "website": "https://mueller-logistik.de/karriere",
  "description": "<p>Start: 1. August 2027</p><ul><li>3 Jahre</li></ul>",
  "images": [],
  "documents": [ { "url": "http://192.168.1.5:4000/uploads/2026/12/stelle.pdf", "name": "Stellenanzeige.pdf", "size": 120000, "mimeType": "application/pdf" } ],
  "createdAt": "2026-12-14T20:44:03.117Z",
  "updatedAt": "2026-12-14T20:44:03.117Z"
}
```

404: `{ "message": "Job not found" }`.

---

## Client sketch

```ts
const BASE = process.env.EXPO_PUBLIC_API_URL!.replace(/\/$/, "") + "/api/public";

export class ApiError extends Error { constructor(public status: number, message: string) { super(message); } }

export async function get<T>(path: string, query?: Record<string, string | number | undefined>): Promise<T> {
  const qs = query ? "?" + new URLSearchParams(Object.entries(query).filter(([, v]) => v !== undefined && v !== "").map(([k, v]) => [k, String(v)])) : "";
  const res = await fetch(BASE + path + qs, { headers: { Accept: "application/json" } });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, body.message || "Request failed");
  return body as T;
}
```

React Query keys: `["cities"]`, `["jobTypes"]`, `["companies", cityId, search]`, `["company", id]`,
`["jobs", cityId, jobTypeId, search]`, `["job", id]`. Use `useInfiniteQuery` for the two lists.
Do not retry 404s.

---

# Part 2: Employer API (screens 10–21)

Base: `${EXPO_PUBLIC_API_URL}/api`. Every request except login and forgot-password needs
`Authorization: Bearer <token>`. Send JSON with `Content-Type: application/json`.

Rules:
- An employer (role `company`) can only see and change **its own** company and jobs. The backend enforces it.
- File URLs in these responses are **relative** (`/uploads/2026/12/abc.png`). Show them with
  `EXPO_PUBLIC_API_URL + url`; send them back unchanged.
- Validation errors (400):
  ```json
  { "message": "Validation failed", "details": [ { "path": "email", "message": "Invalid e-mail" } ] }
  ```
  Show `details[].message` under the field named by `path` (`address.zip`, `videos.0` …).
- **401** (`"Not logged in"`, `"Session expired"`, `"Account not active"`): delete the token, go to login (11).
- 403 `"Not allowed"`, 404 `"Job not found"`, 429 `"Too many attempts, try again later"` (login: 20 tries / 15 min).

## Auth

### POST `/api/auth/login`  (screen 11)

```json
{ "email": "hr@mueller-logistik.de", "password": "Company123!" }
```
200:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9…",
  "user": {
    "_id": "6b204d6f0642057d34cc38b1", "name": "", "email": "hr@mueller-logistik.de",
    "role": "company", "status": "active",
    "company": { "_id": "6b204d6e0642057d34cc38b0", "name": "Müller Logistik GmbH", "logo": null, "status": "active" },
    "lastLoginAt": "2026-12-15T09:12:00.000Z", "createdAt": "…", "updatedAt": "…"
  }
}
```
Errors: 401 `"Wrong e-mail or password"`, 403 `"Your account is inactive"`, 403 `"No company linked to this account"`.
**If `user.role` is not `"company"`** (a super admin), do not log in: show "Not allowed in the app".
The token is valid for 7 days (backend `JWT_EXPIRES_IN`). "Angemeldet bleiben" on → save it in SecureStore;
off → keep it in memory only.

### GET `/api/auth/me`
Same `user` object as above. Call it on app start when a token is saved.

### POST `/api/auth/forgot-password`  (screen 11, "Passwort vergessen?")
```json
{ "email": "hr@mueller-logistik.de" }
```
200 (always the same, whether the e-mail exists or not): `{ "message": "If the e-mail exists, a reset link has been sent" }`.
The link in the e-mail opens the web admin page; the app does nothing more.

### POST `/api/auth/change-password`  (screen 20)
```json
{ "currentPassword": "old-one", "newPassword": "at-least-8-chars" }
```
200: `{ "token": "<new token>", "message": "Password changed" }`. **Replace the stored token**: old tokens stop working.
400 `"Current password is wrong"` or validation `"At least 8 characters"`.

## My company (screens 12, 13, 15)

### GET `/api/companies/me`
```json
{
  "_id": "6b204d6e0642057d34cc38b0",
  "name": "Müller Logistik GmbH",
  "logo": { "url": "/uploads/2026/12/logo.png", "name": "logo.png", "size": 20480, "mimeType": "image/png" },
  "industry": { "_id": "…", "name": "Logistik" },
  "cities": [ { "_id": "…", "name": "Leipzig", "zip": "04109" } ],
  "status": "active",
  "email": "ausbildung@mueller-logistik.de",
  "phone": "0341 123 456 78",
  "mobile": "0171 234 56 78",
  "website": "www.mueller-logistik.de",
  "address": { "street": "Hauptstraße 12", "zip": "04109", "city": "Leipzig" },
  "description": "<p>Als familiengeführtes Logistikunternehmen …</p>",
  "images": [ { "url": "/uploads/2026/12/a.jpg", "name": "a.jpg", "size": 312000, "mimeType": "image/jpeg" } ],
  "documents": [ { "url": "/uploads/2026/12/b.pdf", "name": "Ausbildungsbroschüre_2027.pdf", "size": 820000, "mimeType": "application/pdf" } ],
  "videos": [ "https://www.youtube.com/watch?v=a1B2c3D4e5F" ],
  "createdAt": "…", "updatedAt": "…"
}
```
Never show `industry` or `cities` (not in the design).

### PATCH `/api/companies/:id`  (screen 13 "Speichern")
`:id` = `user.company._id`. Send only the fields of the form (all optional in the API):
```json
{
  "name": "Müller Logistik GmbH",
  "logo": { "url": "/uploads/2026/12/logo.png", "name": "logo.png", "size": 20480, "mimeType": "image/png" },
  "status": "active",
  "email": "ausbildung@mueller-logistik.de",
  "phone": "0341 123 456 78",
  "mobile": "0171 234 56 78",
  "website": "www.mueller-logistik.de",
  "address": { "street": "Hauptstraße 12", "zip": "04109", "city": "Leipzig" },
  "description": "<p>…</p>",
  "images": [ { "url": "…", "name": "…", "size": 1, "mimeType": "image/jpeg" } ],
  "documents": [ { "url": "…", "name": "…", "size": 1, "mimeType": "application/pdf" } ],
  "videos": [ "https://www.youtube.com/watch?v=a1B2c3D4e5F" ]
}
```
- `logo: null` removes the logo. Arrays replace the old list (send the full list).
- Limits: name ≤ 150 (required), phone/mobile ≤ 40, website ≤ 300, street ≤ 150, zip ≤ 20, city ≤ 100,
  images ≤ 20, documents ≤ 20, videos ≤ 10 and **only YouTube links** (`"Only YouTube links"`).
- `status: "inactive"` hides the company and all its jobs in the user area ("Status: Aktiv – Unternehmen ist in der App sichtbar").
- The design marks company **E-Mail** as required (`*`): check it in the app.
- 200: the updated company (same shape as GET /me).

## Uploads (logo, images, documents)

### POST `/api/uploads?kind=image` or `?kind=document`
`multipart/form-data`, field name **`files`** (1–10 files). Do not set the Content-Type header yourself.

| kind | Types | Max size |
|---|---|---|
| `image` | JPG, PNG, WEBP | 5 MB (logo: 2 MB, checked in the app) |
| `document` | PDF, DOC, DOCX | 10 MB |

201:
```json
{ "files": [ { "url": "/uploads/2026/12/4f1c…e2.png", "name": "logo.png", "size": 20480, "mimeType": "image/png" } ] }
```
Put the returned objects into `logo` / `images` / `documents` and save with PATCH (company) or POST/PATCH (job).
Errors 400: `"Only JPG, PNG or WEBP images are allowed"`, `"Only PDF or Word documents are allowed"`, `"<name>: max 5 MB"`.

## Job types (chips in 16 and 17)

Use the public `GET /api/public/job-types` (Part 1).

## My jobs (screens 16–19, 21)

### GET `/api/jobs?search=&status=&jobType=&page=&limit=&sortBy=&sortDir=`
Only the employer's own jobs (active **and** inactive). `status` = `active` | `inactive`; `jobType` = id;
`sortBy` = `createdAt` | `updatedAt` | `title`.
```json
{
  "items": [
    {
      "_id": "6b2055133cac9505f423ebdf",
      "company": { "_id": "6b204d6e0642057d34cc38b0", "name": "Müller Logistik GmbH", "logo": null, "status": "active" },
      "title": "Kaufmann/-frau für Büromanagement",
      "jobTypes": [ { "_id": "…", "name": "Ausbildung" }, { "_id": "…", "name": "Vollzeit" } ],
      "status": "active",
      "applicationEmail": "bewerbung@mueller-logistik.de",
      "phone": "", "website": "",
      "description": "<p>…</p>",
      "images": [], "documents": [],
      "createdBy": "…", "createdAt": "…", "updatedAt": "…"
    }
  ],
  "total": 3, "page": 1, "limit": 20
}
```
The card in 16 shows the company cities ("Leipzig, Halle"): take them from `GET /api/companies/me` → `cities`.

### GET `/api/jobs/:id`
One job (same shape as an item above).

### POST `/api/jobs`  (17, id "new")
```json
{
  "title": "Kaufmann/-frau für Büromanagement",
  "jobTypes": [ "<jobTypeId>", "<jobTypeId>" ],
  "status": "active",
  "applicationEmail": "bewerbung@mueller-logistik.de",
  "description": "<p>…</p>",
  "images": [],
  "documents": []
}
```
Do not send `company`: the backend uses the employer's company. 201: the new job.
Required by the API: `title` (≤ 150). The design also marks **E-Mail** and **Beschreibung** as required (`*`):
check them in the app. `jobTypes` ≤ 20, images ≤ 20, documents ≤ 20.

### PATCH `/api/jobs/:id`  (17 "Speichern")
Same body, all fields optional. 200: the updated job.

### DELETE `/api/jobs/:id`  (21 "Löschen")
200: `{ "message": "Job deleted" }`. It is a soft delete ("moved to the trash"); the super admin can restore it.

## Previews (15, 19)

Previews are built **locally** from the form data with the same components as screens 04 and 06.
No API call. "Bearbeiten" goes back to the form, "Speichern" saves (same request as the form).
