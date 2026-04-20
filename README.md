# Workout Tracker

PWA til styrketræning og CrossFit WODs. Vanilla JS + Vite + Supabase.

Dette er **Fase 1 – fundamentet**. App-skelettet, datamodellen og build/deploy-pipelinen. Selve træning-screenen, øvelsesbiblioteket og WODs bygges i næste faser.

---

## Indhold

1. [Hvad der er med i Fase 1](#hvad-der-er-med-i-fase-1)
2. [Forudsætninger](#forudsætninger)
3. [Trin 1: Lokalt setup](#trin-1-lokalt-setup)
4. [Trin 2: Opret Supabase-projekt](#trin-2-opret-supabase-projekt)
5. [Trin 3: Kør database-schema](#trin-3-kør-database-schema)
6. [Trin 4: Hent dine Supabase-keys](#trin-4-hent-dine-supabase-keys)
7. [Trin 5: Kør lokalt](#trin-5-kør-lokalt)
8. [Trin 6: Push til GitHub](#trin-6-push-til-github)
9. [Trin 7: Deploy til Netlify](#trin-7-deploy-til-netlify)
10. [Test på telefon](#test-på-telefon)
11. [Projekt-struktur](#projekt-struktur)
12. [Næste faser](#næste-faser)

---

## Hvad der er med i Fase 1

- Vite + Vanilla JS byggemiljø
- PWA-plugin (manifest, service worker, offline-cache, "Add to Home Screen")
- Supabase-client med magic link-login
- Hash-baseret router + bottom tab-navigation
- Screen Wake Lock utility (holder skærmen tændt)
- Timestamp-baseret timer utility (workout + rest)
- Session persistence via localStorage (workout overlever app-lukning)
- Dark/light mode via system-indstilling
- **Komplet database-schema** (alle tabeller til sets, WODs, equipment, osv.)
- Row Level Security så brugere kun ser egne data
- Auto-oprettelse af default equipment ved ny bruger
- Netlify config til automatisk deploy

---

## Forudsætninger

Installeret på din Mac:

- **Node.js 20+** — `node -v` for at tjekke. Hvis ikke: hent fra nodejs.org eller brug `brew install node`.
- **Git** — `git --version`. Kommer med Xcode Command Line Tools (`xcode-select --install`).

Konti (alle gratis til vores brug):

- **GitHub** — github.com
- **Supabase** — supabase.com
- **Netlify** — netlify.com

---

## Trin 1: Lokalt setup

Læg zip-filen et sted (f.eks. `~/projekter/`) og udpak den.

```bash
cd ~/projekter/workout-tracker
npm install
```

Det tager 30-60 sekunder. Du ender med en `node_modules/` mappe og en `package-lock.json` fil.

---

## Trin 2: Opret Supabase-projekt

Dette er **et nyt, separat projekt** fra madplan — vi holder de to apps adskilt.

1. Gå til **[supabase.com](https://supabase.com)** og log ind
2. Klik **"New project"** (i din organisation)
3. Udfyld:
   - **Name:** `workout-tracker`
   - **Database Password:** generer et stærkt og gem det i 1Password / Apple Keychain. Du får aldrig vist det igen.
   - **Region:** `Central EU (Frankfurt)` — tæt på Danmark
   - **Pricing Plan:** Free
4. Klik **"Create new project"**
5. Vent 1-2 minutter mens Supabase provisioner databasen. Du kan se en progress-indikator.

Når det er færdigt lander du på projekt-dashboardet.

---

## Trin 3: Kør database-schema

Dette opretter alle tabeller, indekser og sikkerheds-regler på én gang.

1. I Supabase-dashboardet: venstre sidebar → **SQL Editor** (ikonet der ligner `>_`)
2. Klik **"+ New query"** (øverst til højre)
3. Åbn filen `supabase/schema.sql` fra projektet i en texteditor
4. Kopier **hele indholdet** (Cmd+A → Cmd+C)
5. Indsæt i SQL Editor i browseren (Cmd+V)
6. Klik **"Run"** (eller Cmd+Enter)
7. I bunden af editoren skulle du se grønt **"Success. No rows returned"**

Hvis du ser fejl: kopier fejlteksten og lad mig se.

**Verificér**: venstre sidebar → **Table Editor**. Du bør se tabellerne: `exercises`, `favorite_wods`, `routines`, `routine_exercises`, `sets`, `user_equipment`, `wods`, `wod_attempts`, `workouts`, `workout_exercises`.

---

## Trin 4: Hent dine Supabase-keys

1. I Supabase-dashboardet: venstre sidebar → **Project Settings** (tandhjulet nederst)
2. Klik **API** i undermenuen
3. Du ser to ting du skal bruge:
   - **Project URL** — f.eks. `https://abcdefghijk.supabase.co`
   - **Project API keys → anon public** — lang streng der starter med `eyJ...`

Tilbage i terminalen i projekt-mappen:

```bash
cp .env.example .env.local
```

Åbn `.env.local` i en texteditor og indsæt de to værdier:

```
VITE_SUPABASE_URL=https://abcdefghijk.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...din-lange-key...
```

**Vigtigt**: `.env.local` er i `.gitignore` — den bliver aldrig committet til GitHub. Det skal den ikke.

---

## Trin 5: Kør lokalt

```bash
npm run dev
```

Du bør se noget lignende:

```
VITE v5.4.x  ready in 400 ms
➜  Local:   http://localhost:5173/
➜  Network: http://192.168.1.45:5173/
```

Åbn `http://localhost:5173/` i Safari/Chrome. Du bør se:

- Dark theme
- "Workout Tracker" titel
- Et login-kort der beder om din email
- Bottom nav med Hjem / Træn / Historik / Øvelser / WODs

**Test login**: indtast din email → klik "Send magic link" → tjek din indbakke → klik link → du skulle ryge tilbage til appen som logget ind.

Hvis magic link ikke virker: i Supabase dashboardet, **Authentication → URL Configuration** → tilføj `http://localhost:5173` til "Site URL" og "Redirect URLs".

---

## Trin 6: Push til GitHub

### Opret et nyt repo på GitHub

1. Gå til **[github.com/new](https://github.com/new)**
2. **Repository name:** `workout-tracker` (eller hvad du vil)
3. **Visibility:** **Private** (anbefales — det bliver dit produkt)
4. **Ikke** krydse af "Add a README" / "Add .gitignore" / "Choose a license" — vi har dem allerede
5. Klik **"Create repository"**

### Push din lokale mappe

GitHub viser dig kommandoerne, men her er dem du skal bruge (udskift `DIT-BRUGERNAVN` med dit GitHub-username):

```bash
cd ~/projekter/workout-tracker
git init
git add .
git commit -m "Fase 1: projekt-skelet, auth, schema"
git branch -M main
git remote add origin git@github.com:DIT-BRUGERNAVN/workout-tracker.git
git push -u origin main
```

Hvis du aldrig har brugt SSH med GitHub, brug HTTPS-varianten i stedet:

```bash
git remote add origin https://github.com/DIT-BRUGERNAVN/workout-tracker.git
git push -u origin main
```

Refresh GitHub-siden — du bør se alle filer i repoet.

---

## Trin 7: Deploy til Netlify

### Tilslut repoet

1. Gå til **[app.netlify.com](https://app.netlify.com)** og log ind
2. Klik **"Add new site" → "Import an existing project"**
3. Vælg **GitHub**
4. Autoriser Netlify til at se dine repos (første gang)
5. Find og vælg `workout-tracker`
6. Build-settings udfyldes automatisk fra `netlify.toml`:
   - Build command: `npm run build`
   - Publish directory: `dist`
7. **Vent** med at klikke "Deploy" — vi skal tilføje env vars først

### Tilføj environment variables

1. Under "Environment variables" på samme side, klik **"Add environment variable"**
2. Tilføj to:
   - Key: `VITE_SUPABASE_URL` — Value: din Supabase URL
   - Key: `VITE_SUPABASE_ANON_KEY` — Value: din anon key
3. Klik **"Deploy workout-tracker"**

Første build tager ca. 1-2 minutter. Når det er færdigt får du en URL som `amazing-pony-12345.netlify.app`.

### Ret site URL i Supabase

Tilbage i Supabase dashboardet:

1. **Authentication → URL Configuration**
2. **Site URL:** indsæt din Netlify-URL
3. **Redirect URLs:** tilføj både `http://localhost:5173` og din Netlify-URL (med `*` suffix er ok: `https://amazing-pony-12345.netlify.app/*`)

Ellers virker magic links ikke i production.

### (Valgfrit) Pænere URL

I Netlify: **Site settings → Change site name** → skriv `workout-tracker-kenneth` eller noget lignende. Din URL bliver så `workout-tracker-kenneth.netlify.app`.

---

## Test på telefon

### Med dev-server (lokalt, på samme wifi)

```bash
npm run dev
```

Den viser en "Network" URL som `http://192.168.1.45:5173`. Åbn den i Safari på iPhone. Du kan se ændringer live mens du koder.

### Med production build (Netlify)

Gå til din Netlify-URL i Safari på iPhone → del-knappen → "Føj til hjemmeskærm". Nu ligger appen på hjemmeskærmen og åbner i standalone-mode uden Safari-chrome.

Wake Lock virker først når appen er åbnet fra hjemmeskærmen eller når der er en aktiv session — det er en sikkerhedsforanstaltning fra browserens side.

---

## Projekt-struktur

```
workout-tracker/
├── .env.example              Template til miljøvariable
├── .gitignore
├── index.html                HTML-entry
├── netlify.toml              Netlify build-config
├── package.json
├── vite.config.js            Vite + PWA plugin-config
├── README.md                 Denne fil
│
├── public/                   Statiske filer kopieret direkte til dist/
│   ├── favicon.svg
│   ├── icon-192.png          PWA-ikon
│   └── icon-512.png
│
├── src/
│   ├── main.js               App entry (bootstrap)
│   ├── style.css             Globale styles (mobile-first, dark/light)
│   │
│   ├── lib/
│   │   ├── supabase.js       Supabase client singleton
│   │   ├── wakeLock.js       Screen Wake Lock API wrapper
│   │   ├── timer.js          Stopwatch + countdown (timestamp-baseret)
│   │   └── session.js        localStorage persistence
│   │
│   ├── router/
│   │   └── router.js         Hash-baseret SPA-router
│   │
│   ├── components/
│   │   └── nav.js            Bottom tab-nav
│   │
│   ├── stores/
│   │   └── auth.js           Auth state + magic link helpers
│   │
│   └── screens/
│       ├── home.js           Dashboard + login
│       ├── train.js          (placeholder, Fase 3)
│       ├── history.js        (placeholder)
│       ├── exercises.js      (placeholder, Fase 2)
│       ├── wods.js           (placeholder, Fase 5)
│       └── settings.js       (placeholder, Fase 4)
│
└── supabase/
    └── schema.sql            Komplet database-schema
```

---

## Næste faser

- **Fase 2** – Database + øvelsesbibliotek: import af free-exercise-db, CrossFit-seed, dansk oversættelse, søge/filter-UI, WOD-seed med ~150 klassikere.
- **Fase 3** – Aktiv workout: sæt-logging (warmup / working / drop / failure), rest-timer, workout-timer, wake lock, session-banner, gem til Supabase.
- **Fase 4** – Plate calculator + equipment settings: greedy-algoritme, visuel stang med plader, brugerens bars og plates.
- **Fase 5** – Historik + stats + WOD-modul: exercise history bottom sheet, PR-tracking, Epley 1RM, grafer, WOD-timer (AMRAP / EMOM / For Time / Tabata) med lyd, WOD-attempts og favoritter.
- **Fase 6** – Similar exercises, iOS swipe-gestures, animations, empty states, polish.
- **Senere** – Capacitor-migrering til native iOS/Android.

---

## Fejlfinding

**"Missing Supabase env vars" i konsollen efter `npm run dev`:**
Tjek at `.env.local` findes i projekt-roden og er udfyldt med de rigtige værdier. Genstart `npm run dev` efter ændringer.

**Magic link-email ankommer ikke:**
Tjek spam-mappen først. I Supabase dashboardet: **Authentication → Logs** viser om emailen blev sendt. I free tier sendes emails via Supabase's SMTP — det virker men ser mindre pænt ud. Kan senere erstattes med f.eks. Resend.

**Magic link virker ikke efter klik:**
Supabase → Authentication → URL Configuration. Tjek at både Site URL og Redirect URLs matcher hvor du åbner appen (localhost:5173 *og* Netlify-URL).

**PWA-ikon vises ikke korrekt:**
Browsere cacher manifest aggressivt. Under udvikling: Chrome DevTools → Application → Manifest → "Update on reload". Eller bare slet og re-install på hjemmeskærmen.

**Build fejler i Netlify med "command not found":**
Tjek at `netlify.toml` er committet og at Node-version i den matcher hvad du kører lokalt.
