# Qlarity — Step 2 CK QBank (Refactor)

## What changed
- **Auth-first flow**: `/auth` is the entry. A client guard prevents access when not signed in (mocked locally), ready for Supabase.
- **Test runner UX**: Global timer removed. A **per-test timer** now lives **bottom-right**. **Suspend/End** bottom-left. **Fullscreen, Labs, Calculator** top-left.
- **File-path fix**: Windows-style `\` paths in the original ZIP were normalized to real folders.
- **Admin (stub)**: `/admin/users` shows a local demo list; wire it to Supabase to see real users.
- **Supabase schema**: See `supabase/schema.sql` to create tables & RLS.

## Wiring Supabase (quick)
1. Create a Supabase project. Get `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and service role key.
2. Run the SQL in `supabase/schema.sql` in the SQL editor.
3. Add `.env.local` with:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   SUPABASE_SERVICE_ROLE_KEY=...
   ```
4. Install deps:
   ```bash
   npm i @supabase/supabase-js
   ```
5. Create `lib/supabase.ts` with server & client helpers (see docs).
6. Replace the local user mock with Supabase auth (email link or password) and read the session in a `middleware.ts`.

## Dev
```bash
npm i
npm run dev
```