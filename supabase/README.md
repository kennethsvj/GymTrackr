# Supabase

Denne mappe indeholder database-artefakter.

## Filer

- **`schema.sql`** — Komplet database-schema med tabeller, indekser, Row Level Security-policies og triggere. Kør denne fil én gang i Supabase SQL Editor når projektet oprettes.

## Fremtidige filer (kommende faser)

- `seed_exercises.sql` (Fase 2) — Importerer ~800 øvelser fra free-exercise-db plus CrossFit-supplement
- `seed_wods.sql` (Fase 2) — Seeder ~150 klassiske WODs (Girls, Heroes, Opens)
- `migrations/` — Senere ændringer til schema gemmes som nummererede migration-filer

## Kør schema

Se hoved-README, **Trin 3: Kør database-schema**.

Kort version: SQL Editor i Supabase → New query → paste indholdet af `schema.sql` → Run.
