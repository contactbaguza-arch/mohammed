# School Readiness (IQ) Test Site — Morocco MVP

A Next.js 14 App Router MVP for Moroccan schools to create and run timed cognitive readiness tests, with pass/fail recommendations and CSV export.

## Local development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy the environment variables:
   ```bash
   cp .env.example .env.local
   ```
3. Fill in the Supabase credentials in `.env.local`.
4. Run the development server:
   ```bash
   npm run dev
   ```
5. Visit `http://localhost:3000`.

## Supabase setup

1. Create a Supabase project.
2. Open **SQL Editor** and run the SQL in `supabase/migrations/001_init.sql`.
3. (Optional) Run the seed SQL in `supabase/migrations/002_seed.sql` for demo data.
4. Create an admin account:
   - Sign up a user in Supabase Auth.
   - Update the profile row to mark them as `school_admin`:
     ```sql
     update profiles set role = 'school_admin' where id = '<auth_user_id>';
     ```

## Notes

- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are used by the browser and server clients.
- `SUPABASE_SERVICE_ROLE_KEY` is server-only and must never be exposed to the browser.

## Manual testing checklist

- Admin: create a test, add questions, publish.
- Admin: create a student, assign the test.
- Student: log in, start the test, answer questions, refresh mid-test, submit.
- Timer: let the timer expire and confirm auto-submit path.
- Admin: view results and export CSV.
- RLS: verify students cannot access other schools’ data or correct answers.
