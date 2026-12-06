# RAGEMODE : CINEMATIC — Private Album Radio

This is the first website build with the supplied album artwork and all 13 supplied MP3 files.

## Included
- Minimal black / luxury album landing page
- Responsive custom player, 13-track list, next/previous, shuffle, progress and volume
- Supabase integration hook for one-time access-code redemption
- SQL schema for access codes

## Important status
The player and supplied media are included. **Do not publish this as a secure paid-access site yet.**
The included browser demo stores an unlocked flag locally after redemption; the audio files in `public/audio` are public static assets. A production release must move audio into a private Supabase Storage bucket and stream it through short-lived signed URLs, and implement the `redeem-code` Supabase Edge Function with atomic one-time redemption. Otherwise a purchaser could share a direct audio URL or bypass the browser gate.

## Run locally
1. Install Node.js (LTS).
2. In this folder run `npm install`.
3. Run `npm run dev`.
4. Open the local address shown by Vite.

## Supabase setup
1. Create a free Supabase project.
2. Open SQL Editor and run `supabase/schema.sql`.
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env` (copy `.env.example`).
4. Deploy a Supabase Edge Function named `redeem-code` that validates and atomically redeems a code. Keep the service-role key only in Edge Function secrets; never put it in frontend code.
5. For production, upload the MP3s to a **private** Storage bucket and change the player to request short-lived signed URLs only after authenticated access is verified.

## Create test codes (admin only)
Run in Supabase SQL Editor:
```sql
insert into public.access_codes(code)
values ('RGM-CINE-8X92K1'), ('RGM-CINE-7P31Q4');
```
Generate unique codes for real customers. Never reuse a redeemed code.

## Deploy
Deploy the Vite project to Vercel or Cloudflare Pages. Set the two Vite environment variables in the hosting dashboard. The static website hosting can be free on eligible tiers; Supabase free-tier limits apply. Audio storage and delivery limits should be checked before a public launch.
