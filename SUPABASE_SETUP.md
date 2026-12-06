# Supabase setup — Dan & Violet

1. Create a NEW Supabase project dedicated to Dan Nkhalamba & Violet Njikho.
2. In SQL Editor, replace `organiser@example.com` in `supabase-setup.sql` with the organiser email, then run the file.
3. Copy the Project URL and publishable key from Project Settings → API and place them in `supabase-config.js`.
4. Create the organiser's Auth account with the exact configured email.
5. Configure the photo deletion policy in `PHOTO-ADMIN-DELETE-POLICY.sql` (same email) and run it.
6. Complete the email setup in `RSVP_SETUP.md`.

Never put a Supabase service-role key in the public website. Use only the publishable/anon key in `supabase-config.js`.
