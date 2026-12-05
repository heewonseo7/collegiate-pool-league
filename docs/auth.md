# Authentication

Staff sign in with Google through Supabase Auth. Spectators never sign in. Admin rights come from the `admins` table, not from Google claims. See [Architecture](architecture.md) and [Database](database.md).

## App routes

| Route            | Purpose                               |
| ---------------- | ------------------------------------- |
| `/login`         | Start Google OAuth (staff)            |
| `/auth/callback` | Exchange the PKCE code for a session  |
| `/auth/error`    | Shown when sign-in fails              |
| `/admin`         | Admin shell; requires an `admins` row |
| `/unauthorized`  | Signed in, but not an admin           |

Sign-in and sign-out run as Server Actions in `src/features/auth/actions.ts`. `/admin` calls `requireAdmin()` so Google sign-in alone is not enough.

## Hosted project setup

Do this once in Google Cloud and the Supabase dashboard. Do not put the Google client secret in the Next.js app or in git.

1. In [Google Auth Platform](https://console.cloud.google.com/auth/clients), create a **Web application** OAuth client.
2. Authorized JavaScript origins: your app origin (for local work, `http://127.0.0.1:3000` and `http://localhost:3000`).
3. Authorized redirect URIs: the Supabase Auth callback for your project (from **Authentication → Sign In / Providers → Google** in the dashboard). It looks like `https://<project-ref>.supabase.co/auth/v1/callback`.
4. Copy the Client ID and Client Secret into the Supabase Google provider settings and enable the provider.
5. In **Authentication → URL Configuration**, set the Site URL to your app origin and add redirect allow-list entries for `http://127.0.0.1:3000/auth/callback` and `http://localhost:3000/auth/callback` (plus the production callback when you have a deploy URL).

After a staff member signs in once, grant admin by inserting into `public.admins` as described in [Provision an admin](database.md#provision-an-admin).

## Local Supabase stack

The app can use either the local stack or the hosted project via `.env.local`. Google on the local stack is optional.

1. Create the same Google OAuth client as above. For the Google redirect URI while using local Auth, use `http://127.0.0.1:55321/auth/v1/callback` (this project's local API port).
2. Export (do not commit):

   ```bash
   export SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID=...
   export SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_SECRET=...
   ```

3. In `supabase/config.jsonc`, set `auth.external.google.enabled` to `true`, then run `pnpm db:start` (or restart if already running).

## Smoke check

1. Fill `.env.local` with the project URL and publishable key.
2. `pnpm dev` → open `/login` → **Sign in with Google**.
3. After consent, you should land on `/` with a session cookie. `/auth/error` means the callback or provider config is wrong.
