# Dan Nkhalamba & Violet Njikho — Wedding Invitation Website

A luxury American editorial-style wedding invitation site for Saturday, 30 January 2027. Built as a separate Fastnet client site, using a dedicated Supabase project so guest records, wishes, and photos remain isolated from other weddings.

## Wedding details
- Couple: Dan Nkhalamba & Violet Njikho
- Date: Saturday, 30 January 2027
- Officiation: Chimwala CCAP — 08:00 AM (Malawi time, CAT / UTC+2)
- Reception: Golden Peacock — 02:00 PM (Malawi time, CAT / UTC+2)

## Included experience
- Cinematic invitation opening and live countdown
- Dan & Violet's six supplied studio photographs in the hero and editorial slideshow
- Ceremony and reception programme
- RSVP form with guest count and attendance selection
- Private RSVP dashboard with search and CSV export
- Confirmation email to each guest and notification to the organiser via Supabase Edge Function + Resend
- Shared guestbook wishes
- Guest photo uploads and public shared gallery
- Private photo manager for organisers
- Dedicated livestream room for family in the USA
- Configurable RSVP contacts with WhatsApp and phone-call buttons
- Mobile responsive layout

## Important: complete these settings before launch
1. Create a NEW Supabase project for Dan & Violet. Do not reuse another couple's Supabase project.
2. Edit `supabase-config.js`: set `url`, `anonKey`, `organiserEmail`, the two RSVP contact names and international phone numbers, and (when available) the livestream URLs.
3. In `supabase-setup.sql` and `PHOTO-ADMIN-DELETE-POLICY.sql`, replace `organiser@example.com` with the exact organiser email used in `supabase-config.js`, then run the SQL in Supabase SQL Editor.
4. Create the organiser's Supabase Auth user using that same email. Keep the password private.
5. Configure Resend and deploy the email function as described in `RSVP_SETUP.md`.
6. Review the supplied Dan & Violet photographs and replace/add approved images if the couple provides more.
7. Confirm the exact venue map pins/URLs for Chimwala CCAP and Golden Peacock before publishing directions.
8. Add a YouTube Live or Vimeo livestream URL before the event. Use an embed URL in `livestreamEmbedUrl` and a watch-page URL in `livestreamWatchUrl`.

## Livestream for family in the USA
The livestream area is already included. When ready, create a YouTube Live stream (Unlisted or Public as the family prefers), then paste its embed URL into `livestreamEmbedUrl` and the watch URL into `livestreamWatchUrl`. For example, use the format `https://www.youtube.com/embed/VIDEO_ID` for the embed. Test playback on a phone and laptop before sharing the invitation. If the event is private, share the unlisted watch link only with invited guests; unlisted links can still be forwarded.

## Deploy
Upload the complete contents of this folder to a separate repository or hosting project. Keep the folder structure. The site is static and can be hosted on any static hosting provider. The backend features require the Supabase and Resend setup above.

## Security notes
- Only the Supabase publishable/anon key belongs in the public `supabase-config.js`.
- Never place the Supabase service-role key in browser code or a public repository.
- Public guests can submit RSVPs, guestbook wishes and photos. Only the configured organiser account can read/manage RSVP records and delete photos.
- The gallery is public by design: guests are told that uploaded photos are visible to website visitors.


## Couple short-video section
- Run `COUPLE-VIDEOS-SETUP.sql` in the same Supabase project's SQL Editor.
- Replace `organiser@example.com` in that SQL with the exact `organiserEmail` from `supabase-config.js`, then run it.
- Sign in at `admin.html`, then use **Manage short films** to upload MP4, WebM or MOV clips (up to 100 MB each).
- Uploaded clips appear automatically in the public **Our Films** section. Guests can play/pause them using the built-in video controls.
- Use compressed MP4 (H.264) clips for best playback on phones and slower connections.


## Guest music player
- A floating music player is available while guests browse the invitation.
- It includes Play/Pause, Next, and a Repeat Playlist toggle.
- Track 1: `Original Wedding Instrumental` (`audio/original-wedding-instrumental.wav`).
- Track 2: `Running Mate — Onesimus` (`audio/song-2.mp3`).
- Track 3: `Heaven Baby — Ayra Starr` (`audio/song-3.mp3`).
- Controls: Play/Pause, Next, and Repeat Playlist. When Repeat Playlist is on, the playlist starts again after Track 3.
- Playback begins only after a guest presses Play, in line with browser autoplay restrictions.
