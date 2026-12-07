

// Wedding date: 30 January 2027, 08:00 Malawi time (CAT, UTC+2)
const weddingDate = new Date("2027-01-30T08:00:00+02:00");
const pad = value => String(value).padStart(2, "0");

function updateCountdown() {
  const now = new Date();
  let diff = weddingDate - now;
  if (diff <= 0) {
    document.getElementById("countdown").innerHTML = '<p class="eyebrow">TODAY WE CELEBRATE LOVE</p>';
    return;
  }
  const days = Math.floor(diff / 86400000);
  diff %= 86400000;
  const hours = Math.floor(diff / 3600000);
  diff %= 3600000;
  const minutes = Math.floor(diff / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  document.getElementById("days").textContent = days;
  document.getElementById("hours").textContent = pad(hours);
  document.getElementById("minutes").textContent = pad(minutes);
  document.getElementById("seconds").textContent = pad(seconds);
}
updateCountdown();
setInterval(updateCountdown, 1000);

// Slideshow: automatically advances every 5 seconds; arrows and dots also work.
const slides = [...document.querySelectorAll(".slide")];
const dots = [...document.querySelectorAll(".dot")];
let currentSlide = 0;
let slideTimer;

function showSlide(index) {
  currentSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => slide.classList.toggle("active", i === currentSlide));
  dots.forEach((dot, i) => dot.classList.toggle("active", i === currentSlide));
}
function restartSlideshow() {
  clearInterval(slideTimer);
  slideTimer = setInterval(() => showSlide(currentSlide + 1), 5000);
}
document.querySelector(".prev").addEventListener("click", () => { showSlide(currentSlide - 1); restartSlideshow(); });
document.querySelector(".next").addEventListener("click", () => { showSlide(currentSlide + 1); restartSlideshow(); });
dots.forEach((dot, i) => dot.addEventListener("click", () => { showSlide(i); restartSlideshow(); }));
restartSlideshow();

// Share button uses the phone/browser's native share sheet when available.
document.getElementById("shareButton").addEventListener("click", async () => {
  const shareData = {
    title: "Dan & Violet's Wedding",
    text: "Join us to celebrate the wedding of Dan Nkhalamba and Violet Njikho on 30 January 2027.",
    url: window.location.href
  };
  try {
    if (navigator.share) await navigator.share(shareData);
    else {
      await navigator.clipboard.writeText(shareData.url);
      alert("Invitation link copied. You can now share it with friends and family.");
    }
  } catch (error) {
    if (error.name !== "AbortError") alert("Please copy the page link from your browser and share it.");
  }
});


// Guest soundtrack: playback starts only after a visitor presses Play.
const weddingMusic = document.getElementById("weddingMusic");
const musicToggle = document.getElementById("musicToggle");
const musicNext = document.getElementById("musicNext");
const musicRepeat = document.getElementById("musicRepeat");
const musicTrackName = document.getElementById("musicTrackName");
const musicTrackStatus = document.getElementById("musicTrackStatus");
const weddingPlaylist = [
  { title: "Eli Njuchi — Cross", src: "audio/eli-njuchi-cross.mp3" },
  { title: "Running Mate — Onesimus", src: "audio/song-2.mp3" },
  { title: "Heaven Baby — Ayra Starr", src: "audio/song-3.mp3" }
];
let weddingTrackIndex = 0;
let repeatPlaylist = false;

function updateMusicPlayer() {
  const playing = !weddingMusic.paused;
  musicToggle.textContent = playing ? "Ⅱ" : "▶";
  musicToggle.setAttribute("aria-label", playing ? "Pause music" : "Play music");
  musicToggle.title = playing ? "Pause music" : "Play music";
  musicToggle.classList.toggle("is-playing", playing);
  musicTrackName.textContent = weddingPlaylist[weddingTrackIndex].title;
  musicRepeat.setAttribute("aria-pressed", String(repeatPlaylist));
  musicRepeat.setAttribute("aria-label", repeatPlaylist ? "Repeat playlist on" : "Repeat playlist off");
  musicRepeat.classList.toggle("is-active", repeatPlaylist);
  musicRepeat.querySelector("span").textContent = repeatPlaylist ? "REPEAT ON" : "REPEAT OFF";
}

async function playWeddingTrack(index) {
  weddingTrackIndex = (index + weddingPlaylist.length) % weddingPlaylist.length;
  const track = weddingPlaylist[weddingTrackIndex];
  weddingMusic.pause();
  weddingMusic.src = track.src;
  weddingMusic.load();
  updateMusicPlayer();
  musicTrackStatus.textContent = "Loading…";
  try {
    await weddingMusic.play();
    musicTrackStatus.textContent = "Now playing";
    updateMusicPlayer();
  } catch (error) {
    weddingMusic.pause();
    musicTrackStatus.textContent = weddingTrackIndex === 0
      ? "Could not play Cross — please try again"
      : "Add " + track.src.split("/").pop() + " to the audio folder";
    updateMusicPlayer();
  }
}

musicToggle.addEventListener("click", async () => {
  if (weddingMusic.paused) {
    if (!weddingMusic.src) await playWeddingTrack(weddingTrackIndex);
    else {
      try {
        await weddingMusic.play();
        musicTrackStatus.textContent = "Now playing";
        updateMusicPlayer();
      } catch (error) {
        musicTrackStatus.textContent = "This song is not available yet";
      }
    }
  } else {
    weddingMusic.pause();
    musicTrackStatus.textContent = "Paused";
    updateMusicPlayer();
  }
});

musicNext.addEventListener("click", () => playWeddingTrack(weddingTrackIndex + 1));
musicRepeat.addEventListener("click", () => {
  repeatPlaylist = !repeatPlaylist;
  updateMusicPlayer();
});

weddingMusic.addEventListener("ended", () => {
  if (weddingTrackIndex < weddingPlaylist.length - 1) {
    playWeddingTrack(weddingTrackIndex + 1);
  } else if (repeatPlaylist) {
    playWeddingTrack(0);
  } else {
    musicTrackStatus.textContent = "Playlist finished";
    updateMusicPlayer();
  }
});

weddingMusic.addEventListener("error", () => {
  musicTrackStatus.textContent = weddingTrackIndex === 0
    ? "Unable to load Cross"
    : "Add " + weddingPlaylist[weddingTrackIndex].src.split("/").pop() + " to the audio folder";
  updateMusicPlayer();
});
updateMusicPlayer();


// Render RSVP contacts from the client settings, with visible Call and WhatsApp actions.
(function renderWeddingContacts(){
  const cfg = window.WEDDING_SUPABASE_CONFIG || {};
  const grid = document.getElementById("rsvpContactsGrid");
  const defaultContacts = [
    { name: "Kondwani Mdeza", phone: "0999403413" },
    { name: "James Mdeza", phone: "0884381538" }
  ];
  const contacts = Array.isArray(cfg.contacts) && cfg.contacts.length
    ? cfg.contacts.filter(contact => contact && (contact.name || contact.phone))
    : defaultContacts;

  function internationalDigits(phone) {
    let digits = String(phone || "").replace(/\D/g, "");
    if (digits.startsWith("0")) digits = "265" + digits.slice(1);
    else if (!digits.startsWith("265")) digits = "265" + digits;
    return digits;
  }

  if (grid) {
    grid.replaceChildren();
    contacts.forEach((contact, index) => {
      const digits = internationalDigits(contact.phone);
      const card = document.createElement("article");
      card.className = "rsvp-contact-card";

      const role = document.createElement("p");
      role.className = "rsvp-contact-role";
      role.textContent = "GUEST CONTACT";

      const name = document.createElement("h3");
      name.textContent = contact.name || `Contact ${index + 1}`;

      const number = document.createElement("p");
      number.className = "rsvp-contact-number";
      number.textContent = "Available for calls and WhatsApp";

      card.append(role, name, number);

      if (digits) {
        const actions = document.createElement("div");
        actions.className = "rsvp-contact-actions";

        const call = document.createElement("a");
        call.className = "rsvp-call-button";
        call.href = `tel:+${digits}`;
        call.textContent = "CALL NOW";

        const wa = document.createElement("a");
        wa.className = "rsvp-whatsapp-button";
        wa.href = `https://wa.me/${digits}`;
        wa.target = "_blank";
        wa.rel = "noopener noreferrer";
        wa.textContent = "WHATSAPP";

        actions.append(call, wa);
        card.append(actions);
      }
      grid.append(card);
    });
  }
})();

// RSVP submission and private organiser dashboard access.
const rsvpForm = document.getElementById("rsvpForm");
if (rsvpForm) {
  const attendanceSelect = document.getElementById("rsvpAttendance");
  const eventWrap = document.getElementById("rsvpEventWrap");
  const guestsWrap = document.getElementById("rsvpGuestsWrap");
  const rsvpStatus = document.getElementById("rsvpStatus");

  attendanceSelect.addEventListener("change", () => {
    const attending = attendanceSelect.value === "yes";
    eventWrap.hidden = !attending;
    guestsWrap.hidden = !attending;
  });

  rsvpForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (!rsvpForm.reportValidity()) return;

    const client = getSupabaseClient();
    if (!client) {
      rsvpStatus.textContent = "Online RSVP is temporarily unavailable. Please contact the couple on WhatsApp so your response can be recorded.";
      rsvpStatus.dataset.state = "error";
      return;
    }

    const button = rsvpForm.querySelector('button[type="submit"]');
    const attending = attendanceSelect.value === "yes";
    const payload = {
      p_name: document.getElementById("rsvpName").value.trim(),
      p_email: document.getElementById("rsvpEmail").value.trim(),
      p_phone: document.getElementById("rsvpPhone").value.trim(),
      p_attendance: attendanceSelect.value,
      p_event_choice: attending ? document.getElementById("rsvpEvent").value : null,
      p_guest_count: attending ? Number(document.getElementById("rsvpGuests").value) : 0
    };

    button.disabled = true;
    button.textContent = "SENDING RSVP…";
    rsvpStatus.textContent = "Submitting your response securely…";
    rsvpStatus.dataset.state = "info";

    try {
      // This function returns only the new RSVP ID, without exposing other guests' records.
      const { data: rsvpId, error } = await client.rpc("submit_wedding_rsvp", payload);
      if (error) throw error;
      if (!rsvpId) throw new Error("The database did not confirm the submission.");

      let emailSent = true;
      try {
        const { error: mailError } = await client.functions.invoke("send-rsvp-email", {
          body: { rsvp_id: rsvpId }
        });
        if (mailError) {
          emailSent = false;
          console.warn("RSVP saved, but email notification could not be sent:", mailError);
        }
      } catch (mailError) {
        emailSent = false;
        console.warn("RSVP saved, but email notification could not be sent:", mailError);
      }

      rsvpForm.reset();
      eventWrap.hidden = false;
      guestsWrap.hidden = false;
      rsvpStatus.textContent = emailSent
        ? "SUCCESS! Your RSVP has been received and saved. A confirmation email will arrive shortly."
        : "SUCCESS! Your RSVP has been received and saved. Email confirmation is temporarily unavailable, but the couple can see your response.";
      rsvpStatus.dataset.state = "success";
      launchCelebration();
    } catch (error) {
      console.error("RSVP submission failed:", error);
      const detail = error && error.message ? error.message : "Please try again.";
      rsvpStatus.textContent = "We couldn't confirm your RSVP. " + detail + " If this continues, please contact the couple on WhatsApp.";
      rsvpStatus.dataset.state = "error";
    } finally {
      button.disabled = false;
      button.textContent = "SEND MY RSVP ✦";
    }
  });
}

// Shared wedding guestbook powered by the same Supabase project as the photo gallery.
const guestbookForm = document.getElementById("guestbookForm");
const guestMessages = document.getElementById("guestMessages");
const guestbookStatus = document.getElementById("guestbookStatus");

function setGuestbookStatus(message, state = "info") {
  guestbookStatus.textContent = message;
  guestbookStatus.dataset.state = state;
}

function renderGuestMessages(entries) {
  guestMessages.replaceChildren();
  if (!entries.length) {
    const empty = document.createElement("p");
    empty.className = "empty-wall";
    empty.textContent = "Be the first to leave a blessing.";
    guestMessages.appendChild(empty);
    return;
  }
  entries.forEach(entry => {
    const article = document.createElement("article");
    article.className = "guest-message";
    const name = document.createElement("strong");
    name.textContent = entry.name;
    const message = document.createElement("p");
    message.textContent = entry.message;
    article.append(name, message);
    guestMessages.appendChild(article);
  });
}

let guestbookLoadInProgress = false;
let guestbookHasLoaded = false;
let guestbookRetryTimer = null;
const GUESTBOOK_CACHE_KEY = "dan-violet-guestbook-wishes-v1";

// Show the last successfully loaded wishes immediately on refresh.
// The live Supabase request then updates the wall quietly in the background.
try {
  const cachedWishes = JSON.parse(localStorage.getItem(GUESTBOOK_CACHE_KEY) || "null");
  if (Array.isArray(cachedWishes)) {
    renderGuestMessages(cachedWishes);
    guestbookHasLoaded = true;
  }
} catch (error) {
  console.warn("Could not read cached wedding wishes:", error);
}

async function loadSharedGuestMessages() {
  // Avoid overlapping requests when the automatic refresh fires during a slow response.
  if (guestbookLoadInProgress) return;

  const client = getSupabaseClient();
  if (!client) {
    if (!guestbookHasLoaded) {
      renderGuestMessages([]);
      setGuestbookStatus("The shared guestbook is not configured yet. Please contact the website administrator.", "warning");
    }
    return;
  }

  guestbookLoadInProgress = true;
  // Do not interrupt the guest experience with a connection message.
  // Cached wishes remain visible while this background refresh runs.
  if (!guestbookHasLoaded) guestMessages.setAttribute("aria-busy", "true");

  try {
    const { data, error } = await client
      .from("guest_wishes")
      .select("id, name, message, created_at")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) throw error;

    renderGuestMessages(data || []);
    guestbookHasLoaded = true;
    guestMessages.removeAttribute("aria-busy");
    try {
      localStorage.setItem(GUESTBOOK_CACHE_KEY, JSON.stringify(data || []));
    } catch (cacheError) {
      console.warn("Could not cache wedding wishes:", cacheError);
    }
    // Keep the status line quiet during routine page loads and refreshes.
    if (!guestbookStatus.textContent.startsWith("Sending") &&
        !guestbookStatus.textContent.startsWith("Your wish")) {
      setGuestbookStatus("");
    }
    if (guestbookRetryTimer) {
      clearTimeout(guestbookRetryTimer);
      guestbookRetryTimer = null;
    }
  } catch (error) {
    console.error("Could not load shared wedding wishes:", error);
    guestMessages.removeAttribute("aria-busy");
    if (!guestbookHasLoaded) {
      setGuestbookStatus("Wishes are temporarily unavailable. Please check your connection and try again.", "warning");
    }

    // Keep the first-visit experience in a loading state instead of falsely showing an empty guestbook.
    if (!guestbookHasLoaded && !guestbookRetryTimer) {
      guestbookRetryTimer = window.setTimeout(() => {
        guestbookRetryTimer = null;
        loadSharedGuestMessages();
      }, 5000);
    }
  } finally {
    guestbookLoadInProgress = false;
  }
}

guestbookForm.addEventListener("submit", async event => {
  event.preventDefault();
  const name = document.getElementById("guestName").value.trim();
  const message = document.getElementById("guestMessage").value.trim();
  if (!name || !message) return;
  if (name.length > 70 || message.length > 500) {
    setGuestbookStatus("Please keep your name under 70 characters and your wish under 500 characters.", "error");
    return;
  }
  const client = getSupabaseClient();
  if (!client) {
    setGuestbookStatus("Wishes are not connected yet. Please try again after the website administrator configures Supabase.", "warning");
    return;
  }
  const submitButton = guestbookForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  submitButton.textContent = "SENDING YOUR WISH…";
  setGuestbookStatus("Sending your wish to the shared guestbook…", "info");
  const { error } = await client.from("guest_wishes").insert({ name, message });
  submitButton.disabled = false;
  submitButton.textContent = "SEND YOUR WISHES ✦";
  if (error) {
    setGuestbookStatus(`Your wish could not be sent: ${error.message}`, "error");
    return;
  }
  guestbookForm.reset();
  await loadSharedGuestMessages();
  launchCelebration();
});

loadSharedGuestMessages();
window.setInterval(() => { if (document.visibilityState === "visible") loadSharedGuestMessages(); }, 90000);

// Shared wedding photo gallery powered by Supabase Storage.
// Guests choose photos first, review the previews, then explicitly upload them.
// Only the project's publishable/anon key belongs in this public website.
const guestPhotoInput = document.getElementById("guestPhotoInput");
const uploadPreview = document.getElementById("uploadPreview");
const uploadPhotosButton = document.getElementById("uploadPhotosButton");
const sharedGallery = document.getElementById("sharedGallery");
const galleryUploadStatus = document.getElementById("galleryUploadStatus");
const galleryBucket = "wedding-gallery";
const maxPhotoBytes = 10 * 1024 * 1024;
const allowedPhotoTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
let weddingSupabase = null;
let pendingGuestPhotos = [];
let uploadInProgress = false;

function setGalleryStatus(message, state = "info") {
  galleryUploadStatus.textContent = message;
  galleryUploadStatus.dataset.state = state;
}

function getSupabaseClient() {
  const config = window.WEDDING_SUPABASE_CONFIG || {};
  if (!config.url || !config.anonKey || config.url.includes("YOUR-PROJECT") || config.anonKey.includes("YOUR-SUPABASE")) return null;
  if (!window.supabase?.createClient) return null;
  if (!weddingSupabase) weddingSupabase = window.supabase.createClient(config.url, config.anonKey);
  return weddingSupabase;
}

function updateUploadButton() {
  const hasPhotos = pendingGuestPhotos.length > 0;
  uploadPhotosButton.hidden = !hasPhotos;
  uploadPhotosButton.disabled = !hasPhotos || uploadInProgress;
  uploadPhotosButton.textContent = uploadInProgress ? "UPLOADING PHOTOS…" : `UPLOAD ${pendingGuestPhotos.length || ""} ${pendingGuestPhotos.length === 1 ? "PHOTO" : "PHOTOS"}`.trim();
}

function renderUploadPreviews() {
  uploadPreview.replaceChildren();
  pendingGuestPhotos.forEach(file => {
    const figure = document.createElement("figure");
    const img = document.createElement("img");
    const caption = document.createElement("figcaption");
    img.src = URL.createObjectURL(file);
    img.alt = "Photo selected for upload";
    img.onload = () => URL.revokeObjectURL(img.src);
    caption.textContent = `Ready to upload: ${file.name}`;
    figure.append(img, caption);
    uploadPreview.appendChild(figure);
  });
  updateUploadButton();
}

// Compress large camera photos in the browser before sending them to Supabase.
async function optimizeGuestPhoto(file) {
  if (!["image/jpeg", "image/webp"].includes(file.type) || file.size < 700 * 1024) return file;
  if (!("createImageBitmap" in window)) return file;
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
    const maxDimension = 2000;
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 1.5 * 1024 * 1024) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d", { alpha: false });
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const optimized = await new Promise(resolve => canvas.toBlob(resolve, "image/webp", 0.82));
    if (!optimized || optimized.size >= file.size) return file;
    const stem = file.name.replace(/\.[^.]+$/, "");
    return new File([optimized], `${stem}.webp`, { type: "image/webp", lastModified: file.lastModified });
  } catch (error) {
    console.warn("Photo optimization skipped; uploading the original.", error);
    return file;
  } finally {
    bitmap?.close?.();
  }
}

// Photo reactions: one persistent like per browser/device for each shared photo.
const PHOTO_LIKER_KEY = "dan-violet-photo-liker-v1";
let photoLikerId = "";
try {
  photoLikerId = localStorage.getItem(PHOTO_LIKER_KEY) || "";
  if (!photoLikerId) {
    photoLikerId = window.crypto?.randomUUID ? window.crypto.randomUUID() : `guest-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    localStorage.setItem(PHOTO_LIKER_KEY, photoLikerId);
  }
} catch (error) {
  photoLikerId = `guest-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
let photoLikeCounts = new Map();
let likedPhotoPaths = new Set();
let photoLikesEnabled = false;

async function refreshPhotoLikes() {
  const client = getSupabaseClient();
  if (!client) return false;
  const { data, error } = await client.from("photo_likes").select("photo_path, visitor_id");
  if (error) {
    photoLikesEnabled = false;
    console.warn("Photo likes are not ready. Run PHOTO-LIKES-SETUP.sql in Supabase.", error);
    return false;
  }
  photoLikesEnabled = true;
  photoLikeCounts = new Map();
  likedPhotoPaths = new Set();
  (data || []).forEach(like => {
    photoLikeCounts.set(like.photo_path, (photoLikeCounts.get(like.photo_path) || 0) + 1);
    if (like.visitor_id === photoLikerId) likedPhotoPaths.add(like.photo_path);
  });
  document.querySelectorAll(".photo-like-button").forEach(button => {
    const path = button.dataset.photoPath;
    const count = photoLikeCounts.get(path) || 0;
    const liked = likedPhotoPaths.has(path);
    button.disabled = !photoLikesEnabled || liked;
    button.classList.toggle("is-liked", liked);
    button.setAttribute("aria-pressed", String(liked));
    button.querySelector(".photo-like-count").textContent = count;
    button.querySelector(".photo-like-label").textContent = liked ? "YOU LIKED THIS" : "SEND SOME LOVE";
  });
  return true;
}

function floatPhotoHearts(button) {
  const layer = button.closest(".photo-reaction-wrap");
  if (!layer) return;
  for (let i = 0; i < 3; i++) {
    const heart = document.createElement("span");
    heart.className = "floating-photo-heart";
    heart.textContent = i === 1 ? "♥" : "♡";
    heart.style.setProperty("--heart-drift", `${(i - 1) * 25 + (Math.random() * 12 - 6)}px`);
    heart.style.setProperty("--heart-delay", `${i * 75}ms`);
    layer.appendChild(heart);
    window.setTimeout(() => heart.remove(), 1500);
  }
}

async function likeWeddingPhoto(path, button) {
  if (!photoLikesEnabled || likedPhotoPaths.has(path) || button.disabled) return;
  button.disabled = true;
  const client = getSupabaseClient();
  const { error } = await client.from("photo_likes").insert({ photo_path: path, visitor_id: photoLikerId });
  if (error) {
    // A duplicate insert means this browser has already liked the photo on another tab.
    if (error.code === "23505") {
      likedPhotoPaths.add(path);
      await refreshPhotoLikes();
    } else {
      button.disabled = false;
      setGalleryStatus("Your like could not be saved just now. Please try again.", "warning");
      console.warn("Could not save photo like:", error);
    }
    return;
  }
  likedPhotoPaths.add(path);
  photoLikeCounts.set(path, (photoLikeCounts.get(path) || 0) + 1);
  button.classList.add("is-liked", "just-liked");
  button.setAttribute("aria-pressed", "true");
  button.querySelector(".photo-like-count").textContent = photoLikeCounts.get(path);
  button.querySelector(".photo-like-label").textContent = "YOU LIKED THIS";
  floatPhotoHearts(button);
  window.setTimeout(() => button.classList.remove("just-liked"), 700);
}

function makePhotoCard(url, name, path, index = 0) {
  const figure = document.createElement("figure");
  figure.className = "guest-photo-card photo-reveal";
  figure.style.setProperty("--photo-index", index % 12);
  figure.style.animation = "none";
  void figure.offsetWidth;
  figure.style.animation = "";
  const link = document.createElement("a");
  const img = document.createElement("img");
  const caption = document.createElement("figcaption");
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  img.src = url;
  img.alt = "A shared wedding memory";
  img.loading = "lazy";
  img.decoding = "async";
  caption.textContent = name || "A wedding memory";
  link.appendChild(img);

  const reactionWrap = document.createElement("div");
  reactionWrap.className = "photo-reaction-wrap";
  const like = document.createElement("button");
  like.type = "button";
  like.className = "photo-like-button";
  like.dataset.photoPath = path;
  like.disabled = !photoLikesEnabled || likedPhotoPaths.has(path);
  like.setAttribute("aria-label", "Like this wedding photo");
  like.setAttribute("aria-pressed", String(likedPhotoPaths.has(path)));
  const heart = document.createElement("span");
  heart.className = "photo-like-icon";
  heart.setAttribute("aria-hidden", "true");
  heart.textContent = "♥";
  const label = document.createElement("span");
  label.className = "photo-like-label";
  label.textContent = likedPhotoPaths.has(path) ? "YOU LIKED THIS" : "SEND SOME LOVE";
  const count = document.createElement("span");
  count.className = "photo-like-count";
  count.textContent = photoLikeCounts.get(path) || 0;
  like.append(heart, label, count);
  like.addEventListener("click", () => likeWeddingPhoto(path, like));
  reactionWrap.appendChild(like);
  figure.append(link, caption, reactionWrap);
  return figure;
}

async function loadSharedWeddingPhotos() {
  const client = getSupabaseClient();
  if (!client) {
    sharedGallery.replaceChildren();
    const message = document.createElement("p");
    message.className = "empty-wall";
    message.textContent = "The shared gallery is ready to connect. Add your Supabase project details in supabase-config.js.";
    sharedGallery.appendChild(message);
    setGalleryStatus("Storage setup required: add your Supabase URL and publishable key before guests can publish photos.", "warning");
    return;
  }
  const { data, error } = await client.storage.from(galleryBucket).list("uploads", {
    limit: 200, offset: 0, sortBy: { column: "created_at", order: "desc" }
  });
  if (error) {
    sharedGallery.replaceChildren();
    const message = document.createElement("p");
    message.className = "empty-wall";
    message.textContent = "We couldn't load the shared gallery. Please check the Supabase setup and try again.";
    sharedGallery.appendChild(message);
    setGalleryStatus(`Gallery could not load: ${error.message}. Check that supabase-setup.sql has been run.`, "error");
    return;
  }
  sharedGallery.replaceChildren();
  await refreshPhotoLikes();
  const photos = (data || []).filter(item => item.name && !item.name.startsWith("."));
  if (!photos.length) {
    const message = document.createElement("p");
    message.className = "empty-wall";
    message.textContent = "No guest photos yet. Be the first to share a wedding memory!";
    sharedGallery.appendChild(message);
  } else {
    photos.forEach((item, index) => {
      const { data: publicData } = client.storage.from(galleryBucket).getPublicUrl(`uploads/${item.name}`);
      sharedGallery.appendChild(makePhotoCard(publicData.publicUrl, item.name, `uploads/${item.name}`, index));
    });
  }
  setGalleryStatus(`${photos.length} shared ${photos.length === 1 ? "photo" : "photos"} in the wedding gallery. New uploads appear here automatically.`, "success");
}

const uploadDrop = document.getElementById("uploadDrop");
if (uploadDrop) {
  ["dragenter", "dragover"].forEach(type => uploadDrop.addEventListener(type, event => {
    event.preventDefault(); uploadDrop.classList.add("is-dragover");
  }));
  ["dragleave", "drop"].forEach(type => uploadDrop.addEventListener(type, event => {
    event.preventDefault(); uploadDrop.classList.remove("is-dragover");
  }));
  uploadDrop.addEventListener("drop", event => {
    const dropped = [...(event.dataTransfer?.files || [])].filter(file => file.type.startsWith("image/"));
    if (!dropped.length) { setGalleryStatus("Please drop image files such as JPG, PNG, WEBP or GIF.", "error"); return; }
    const transfer = new DataTransfer();
    dropped.forEach(file => transfer.items.add(file));
    guestPhotoInput.files = transfer.files;
    guestPhotoInput.dispatchEvent(new Event("change", { bubbles: true }));
  });
  uploadDrop.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); guestPhotoInput.click(); }
  });
}

guestPhotoInput.addEventListener("change", () => {
  const files = [...guestPhotoInput.files];
  if (!files.length) return;
  const validFiles = files.filter(file => {
    if (!allowedPhotoTypes.includes(file.type)) {
      setGalleryStatus(`${file.name}: unsupported image type. Use JPG, PNG, WEBP or GIF.`, "error");
      return false;
    }
    if (file.size > maxPhotoBytes) {
      setGalleryStatus(`${file.name}: larger than the 10 MB limit.`, "error");
      return false;
    }
    return true;
  });
  if (validFiles.length) {
    // Keep earlier selections if the guest opens the picker again.
    const existing = new Set(pendingGuestPhotos.map(file => `${file.name}:${file.size}:${file.lastModified}`));
    validFiles.forEach(file => {
      const key = `${file.name}:${file.size}:${file.lastModified}`;
      if (!existing.has(key)) pendingGuestPhotos.push(file);
    });
    renderUploadPreviews();
    if (!getSupabaseClient()) {
      setGalleryStatus(`${pendingGuestPhotos.length} photo(s) selected. The site administrator must connect Supabase before these can be saved online.`, "warning");
    } else {
      setGalleryStatus(`${pendingGuestPhotos.length} photo(s) ready. Select Upload Photos when you're happy with your selection.`, "info");
    }
  }
  guestPhotoInput.value = "";
});

uploadPhotosButton.addEventListener("click", async () => {
  if (uploadInProgress || !pendingGuestPhotos.length) return;
  const client = getSupabaseClient();
  if (!client) {
    setGalleryStatus("Your photos are selected, but online storage is not connected yet. Add the Supabase URL and publishable key in supabase-config.js, then try again.", "warning");
    return;
  }

  uploadInProgress = true;
  updateUploadButton();
  const failedPhotos = [];
  let uploaded = 0;
  let completed = 0;
  const total = pendingGuestPhotos.length;
  const photosToUpload = [...pendingGuestPhotos];
  setGalleryStatus(`Preparing ${total} ${total === 1 ? "photo" : "photos"} for faster upload…`, "info");

  // Two concurrent uploads balance speed and reliability on mobile connections.
  const uploadOne = async (originalFile) => {
    try {
      const file = await optimizeGuestPhoto(originalFile);
      const extension = file.type === "image/jpeg" ? "jpg" : file.type === "image/png" ? "png" : file.type === "image/gif" ? "gif" : "webp";
      const uniqueId = window.crypto?.randomUUID ? window.crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const safeName = `${Date.now()}-${uniqueId}.${extension}`;
      const { error } = await client.storage.from(galleryBucket).upload(`uploads/${safeName}`, file, {
        cacheControl: "3600", contentType: file.type, upsert: false
      });
      if (error) throw error;
      uploaded++;
    } catch (error) {
      failedPhotos.push(originalFile);
      console.error(`Could not upload ${originalFile.name}:`, error);
    } finally {
      completed++;
      setGalleryStatus(`Uploading photos: ${completed} of ${total} processed (${uploaded} saved)…`, "info");
    }
  };

  for (let i = 0; i < photosToUpload.length; i += 2) {
    await Promise.all(photosToUpload.slice(i, i + 2).map(uploadOne));
  }

  pendingGuestPhotos = failedPhotos;
  uploadInProgress = false;
  renderUploadPreviews();
  if (uploaded) {
    setGalleryStatus(`${uploaded} ${uploaded === 1 ? "photo was" : "photos were"} uploaded successfully and saved to the shared gallery.${failedPhotos.length ? ` ${failedPhotos.length} failed; select Upload Photos to retry.` : ""}`, failedPhotos.length ? "warning" : "success");
    await loadSharedWeddingPhotos();
    if (failedPhotos.length) setGalleryStatus(`${uploaded} ${uploaded === 1 ? "photo was" : "photos were"} saved. ${failedPhotos.length} photo(s) still need to be uploaded; select Upload Photos to retry.`, "warning");
    else launchCelebration();
  } else {
    setGalleryStatus("No photos were uploaded. Check your connection and Supabase Storage policies, then try again.", "error");
  }
});

loadSharedWeddingPhotos();
window.setInterval(() => { if (document.visibilityState === "visible") loadSharedWeddingPhotos(); }, 120000);
// Keep like totals fresh for guests browsing at the same time.
window.setInterval(() => {
  if (document.visibilityState === "visible") refreshPhotoLikes();
}, 20000);

// Small, short-lived champagne confetti celebration.
function launchCelebration() {
  const layer = document.getElementById("confettiLayer");
  layer.replaceChildren();
  for (let i = 0; i < 90; i++) {
    const piece = document.createElement("i");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.animationDelay = `${Math.random() * 0.65}s`;
    piece.style.setProperty("--drift", `${(Math.random() - 0.5) * 220}px`);
    layer.appendChild(piece);
  }
  window.setTimeout(() => layer.replaceChildren(), 3800);
}
document.getElementById("celebrateButton").addEventListener("click", launchCelebration);



// Landing-page cinematic photo slideshow; decorative monograms and sparkles stay layered above it.
(() => {
  const heroSlides = Array.from(document.querySelectorAll(".hero-photo-mat .hero-bg-slide"));
  if (heroSlides.length < 2) return;
  let activeHeroSlide = heroSlides.findIndex(slide => slide.classList.contains("is-active"));
  if (activeHeroSlide < 0) activeHeroSlide = 0;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) return;
  window.setInterval(() => {
    if (document.visibilityState !== "visible") return;
    heroSlides[activeHeroSlide].classList.remove("is-active");
    activeHeroSlide = (activeHeroSlide + 1) % heroSlides.length;
    heroSlides[activeHeroSlide].classList.add("is-active");
  }, 2500);
})();

// Countdown background photo slideshow — independent of the gallery slideshow.
(() => {
  const backgroundSlides = Array.from(document.querySelectorAll(".countdown-bg-slide"));
  if (backgroundSlides.length < 2) return;
  let activeBackground = 0;
  const changeBackground = () => {
    backgroundSlides[activeBackground].classList.remove("is-active");
    activeBackground = (activeBackground + 1) % backgroundSlides.length;
    backgroundSlides[activeBackground].classList.add("is-active");
  };
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reducedMotion) window.setInterval(() => { if (document.visibilityState === "visible") changeBackground(); }, window.matchMedia("(max-width: 700px)").matches ? 7000 : 5000);
})();


// Public couple-film reel. Videos are uploaded by the organiser from the private dashboard.
(async function loadCoupleFilms(){
  const grid=document.getElementById("coupleVideoGrid"); if(!grid) return;
  const cfg=window.WEDDING_SUPABASE_CONFIG||{};
  if(!cfg.url||cfg.url.includes("YOUR-PROJECT")||!cfg.anonKey||cfg.anonKey.includes("YOUR-SUPABASE")){grid.innerHTML='<p class="video-empty">Our little films will appear here soon.</p>';return;}
  const client=window.supabase?.createClient(cfg.url,cfg.anonKey); if(!client)return;
  async function refresh(){
    const {data,error}=await client.storage.from("wedding-videos").list("videos",{limit:100,sortBy:{column:"created_at",order:"desc"}});
    if(error){grid.innerHTML='<p class="video-empty">Our films are taking a little break. Please check back soon.</p>';return;}
    const items=(data||[]).filter(item=>item.name&&!item.id?.endsWith("/")); grid.replaceChildren();
    if(!items.length){const empty=document.createElement("p");empty.className="video-empty";empty.textContent="Our little films will appear here soon. Check back for a new memory.";grid.append(empty);return;}
    items.forEach((item,index)=>{const path=`videos/${item.name}`;const {data:publicData}=client.storage.from("wedding-videos").getPublicUrl(path);const card=document.createElement("article");card.className="couple-video-card";const video=document.createElement("video");video.controls=true;video.preload="metadata";video.playsInline=true;video.src=publicData.publicUrl;video.setAttribute("aria-label",`Play ${item.name}`);const caption=document.createElement("div");caption.className="couple-video-caption";const title=document.createElement("strong");title.textContent=item.name.replace(/^\d+-/,"").replace(/\.[^.]+$/,"").replace(/[-_]+/g," ")||`A little memory ${index+1}`;const tag=document.createElement("span");tag.textContent=`FILM ${String(index+1).padStart(2,"0")}`;caption.append(title,tag);card.append(video,caption);grid.append(card);});
  }
  await refresh();
})();
