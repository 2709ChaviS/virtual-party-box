# Party Box starter (copy these files into your virtual-party-box repo)

1. Copy everything in this folder over your repo (it replaces next.config.ts, src/app/layout.tsx, globals.css, page.tsx).
2. Install extras: `npm i zod qrcode` and `npm i -D @types/qrcode`
3. Supabase: run supabase/migrations/0001_init.sql then 0002_share_token.sql in the SQL editor.
4. Copy .env.example to .env.local and fill it in (service-role key stays server-side).
5. `npm run dev`, open http://localhost:3000, create a box. You land on the manage page.
6. Test the fee webhook: curl -X POST localhost:3000/api/bank-alert -H "x-secret: YOUR_SECRET" -H "content-type: application/json" -d '{"amount":"149.37"}'
   (use the exact amount shown on the manage page; the reveal unlocks).

Working: create box, share link + contributor form, organizer approve/hide, UPI reveal-fee QR with auto-unlock via webhook.
Not yet: voice/video uploads, gift pool, recipient reveal page, thank-you, realtime, new UI, rate limits.
