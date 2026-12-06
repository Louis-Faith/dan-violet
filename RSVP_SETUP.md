# RSVP email and organiser dashboard setup — Dan & Violet

The RSVP form saves responses to the dedicated Supabase project. It then invokes the `send-rsvp-email` Edge Function, which sends a confirmation to the guest and a notification to the organiser.

## 1. Configure organiser identity
- Set `organiserEmail` in `supabase-config.js`.
- Replace `organiser@example.com` in `supabase-setup.sql` and `PHOTO-ADMIN-DELETE-POLICY.sql` with the exact same email.
- Run `supabase-setup.sql` in Supabase SQL Editor.
- Create the organiser account in Supabase Authentication → Users.

## 2. Configure email delivery
1. Create/verify a sending domain with Resend.
2. Set these Supabase Edge Function secrets:
   - `RESEND_API_KEY` — your Resend API key
   - `RSVP_FROM_EMAIL` — verified sender, e.g. `Dan & Violet <rsvp@your-verified-domain.com>`
   - `ORGANISER_EMAIL` — same email as `organiserEmail` in `supabase-config.js`
3. Deploy the function: `supabase functions deploy send-rsvp-email`.

Supabase supplies `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to the Edge Function. Never expose the service-role key in the public website.

## 3. Test before launch
- Submit an RSVP using an email address you can access.
- Confirm the response appears in `admin.html` after signing in.
- Confirm the guest receives the acknowledgement and the organiser receives the notification.
- Test both accepting and declining responses.

A successful RSVP save is distinct from email delivery. The website reports if an email provider is not yet configured so guests are not falsely told that an email was sent.
