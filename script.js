/* =========================================================
   Divine Grace Hotel — site behaviour
   Edit HOTEL and ROOMS below to update the whole site.
   ========================================================= */

// ---- Hotel details (PLACEHOLDERS — replace with real details) ----
const HOTEL = {
  name: "Divine Grace Hotel",
  address: "Omu-Aran, Kwara State, Nigeria",
  phoneDisplay: "+234 800 000 0000",
  phoneDial: "+2348000000000",
  whatsapp: "2348000000000", // digits only, with country code
  email: "reservations@divinegracehotel.example",
  instagram: "#",
  facebook: "#",
};

// ---- Rooms (sample rates in Naira per night — replace with real rates) ----
const ROOMS = [
  {
    id: "standard", name: "Standard Room", rate: 25000, image: "images/room-standard.svg", badge: "",
    blurb: "Everything you need for a good night: a firm double bed, cool air and a quiet corner to work.",
    feats: ["Double bed", "Sleeps 2", "Air conditioning", "Smart TV"],
  },
  {
    id: "deluxe", name: "Deluxe Room", rate: 35000, image: "images/room-deluxe.svg", badge: "Most popular",
    blurb: "More room to breathe, a king bed, a sitting area and a rain shower to wash the journey off.",
    feats: ["King bed", "Sleeps 2", "Sitting area", "Rain shower"],
  },
  {
    id: "executive", name: "Executive Suite", rate: 55000, image: "images/room-executive.svg", badge: "",
    blurb: "A separate lounge for meetings or family, a work desk, and breakfast brought to your door.",
    feats: ["King bed", "Sleeps 3", "Separate lounge", "Work desk"],
  },
  {
    id: "royal", name: "Royal Grace Suite", rate: 85000, image: "images/room-royal.svg", badge: "Signature",
    blurb: "Our finest address. Two rooms, a dining corner, a soaking tub and the best view in the house.",
    feats: ["King bed", "Sleeps 4", "Dining area", "Soaking tub"],
  },
];

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const naira = (n) => "₦" + n.toLocaleString("en-NG");
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
document.documentElement.classList.add("js");

/* ---------- Fill in hotel details ---------- */
$$("[data-address]").forEach((el) => (el.textContent = HOTEL.address));
$$("[data-phone-link]").forEach((el) => {
  el.href = "tel:" + HOTEL.phoneDial;
  if (el.hasAttribute("data-phone-text") || el.classList.contains("header-phone")) el.textContent = HOTEL.phoneDisplay;
});
$$("[data-whatsapp-link]").forEach((el) => (el.href = waLink(`Hello ${HOTEL.name}, I'd like to make an enquiry.`)));
$$("[data-email-link]").forEach((el) => { el.href = "mailto:" + HOTEL.email; el.textContent = HOTEL.email; });
$$("[data-social]").forEach((el) => (el.href = HOTEL[el.dataset.social] || "#"));
$("#year").textContent = new Date().getFullYear();

function waLink(text) {
  return `https://wa.me/${HOTEL.whatsapp}?text=${encodeURIComponent(text)}`;
}

/* ---------- Header ---------- */
const header = $("#header");
const onScroll = () => header.classList.toggle("is-solid", window.scrollY > 60);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

const navToggle = $("#navToggle");
const setNav = (open) => {
  document.body.classList.toggle("nav-open", open);
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  document.body.style.overflow = open ? "hidden" : "";
};
navToggle.addEventListener("click", () => setNav(!document.body.classList.contains("nav-open")));
$$("#nav a").forEach((a) => a.addEventListener("click", () => setNav(false)));

/* ---------- Hero slideshow ---------- */
const slides = $$(".hero-slide");
const dotsWrap = $("#heroDots");
let current = 0;
let timer;
slides.forEach((_, i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.setAttribute("aria-label", `Show slide ${i + 1}`);
  b.addEventListener("click", () => { goTo(i); restart(); });
  dotsWrap.appendChild(b);
});
function goTo(i) {
  current = (i + slides.length) % slides.length;
  slides.forEach((s, n) => s.classList.toggle("is-active", n === current));
  $$("button", dotsWrap).forEach((d, n) => d.classList.toggle("is-active", n === current));
}
function restart() {
  clearInterval(timer);
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) timer = setInterval(() => goTo(current + 1), 6000);
}
goTo(0);
restart();

/* ---------- Rooms ---------- */
const track = $("#roomsTrack");
const roomSelect = $("#roomType");
ROOMS.forEach((r) => {
  const card = document.createElement("article");
  card.className = "room-card";
  card.innerHTML = `
    <div class="room-media">
      <img src="${r.image}" alt="${r.name}" loading="lazy">
      ${r.badge ? `<span class="room-badge">${r.badge}</span>` : ""}
      <button type="button" class="room-tour" data-tour="${r.id}">360° Tour</button>
    </div>
    <div class="room-body">
      <h3>${r.name}</h3>
      <p>${r.blurb}</p>
      <ul class="room-feats">${r.feats.map((f) => `<li>${f}</li>`).join("")}</ul>
      <div class="room-foot">
        <div class="room-price"><small>From</small><strong>${naira(r.rate)}</strong> <span>/ night</span></div>
        <button type="button" class="link-arrow" data-book="${r.id}">Book</button>
      </div>
    </div>`;
  track.appendChild(card);
  roomSelect.add(new Option(r.name, r.id));
});
roomSelect.value = "deluxe";

const prev = $("#roomsPrev");
const next = $("#roomsNext");
const step = () => (track.firstElementChild?.getBoundingClientRect().width || 400) + 28;
prev.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
next.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));
const updateArrows = () => {
  prev.disabled = track.scrollLeft < 8;
  next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 8;
};
track.addEventListener("scroll", updateArrows, { passive: true });
window.addEventListener("resize", updateArrows);
updateArrows();

/* ---------- Booking ---------- */
const checkin = $("#checkin");
const checkout = $("#checkout");
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const pretty = (d) => d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

const today = new Date();
checkin.min = iso(today);
checkin.value = iso(addDays(today, 1));
checkout.value = iso(addDays(today, 3));
const syncCheckout = () => {
  if (!checkin.value) return;
  const minOut = addDays(parse(checkin.value), 1);
  checkout.min = iso(minOut);
  if (!checkout.value || parse(checkout.value) < minOut) checkout.value = iso(minOut);
};
checkin.addEventListener("change", syncCheckout);
syncCheckout();

// "Book" buttons on rooms/offers preselect the room and jump to the booking bar
document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-book]");
  if (!btn) return;
  roomSelect.value = btn.dataset.book;
  $("#booking").scrollIntoView({ behavior: "smooth", block: "center" });
  toast(`${ROOMS.find((r) => r.id === btn.dataset.book).name} selected — choose your dates`);
});

const modal = $("#bookingModal");
$("#bookingForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!checkin.value || !checkout.value) return toast("Please choose your check-in and check-out dates");
  const inD = parse(checkin.value);
  const outD = parse(checkout.value);
  const nights = Math.round((outD - inD) / 86400000);
  if (nights < 1) return toast("Check-out must be after check-in");

  const room = ROOMS.find((r) => r.id === roomSelect.value);
  const guests = $("#guests").selectedOptions[0].text;
  const total = room.rate * nights;
  $("#bookingSummary").innerHTML = `
    <div><span>Room</span><strong>${room.name}</strong></div>
    <div><span>Check-in</span><strong>${pretty(inD)}</strong></div>
    <div><span>Check-out</span><strong>${pretty(outD)}</strong></div>
    <div><span>Guests</span><strong>${guests}</strong></div>
    <div><span>${naira(room.rate)} × ${nights} night${nights > 1 ? "s" : ""}</span><strong>Breakfast included</strong></div>
    <div class="total"><span>Estimated total</span><strong>${naira(total)}</strong></div>`;
  $("#confirmWhatsApp").href = waLink(
    `Hello ${HOTEL.name}, I'd like to book:\n• ${room.name}\n• ${pretty(inD)} to ${pretty(outD)} (${nights} night${nights > 1 ? "s" : ""})\n• ${guests}\n• Estimated total: ${naira(total)}`
  );
  open(modal);
});

/* ---------- Modal / lightbox ---------- */
let lastFocus;
function open(el) {
  lastFocus = document.activeElement;
  el.hidden = false;
  document.body.style.overflow = "hidden";
  $(".modal-close", el).focus();
}
function close(el) {
  el.hidden = true;
  document.body.style.overflow = "";
  lastFocus?.focus();
}
const lightbox = $("#lightbox");
[modal, lightbox].forEach((el) => {
  el.addEventListener("click", (e) => { if (e.target === el || e.target.closest("[data-close]")) close(el); });
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  [modal, lightbox].forEach((el) => !el.hidden && close(el));
  setNav(false);
});
$$("#galleryGrid .g-item").forEach((item) =>
  item.addEventListener("click", () => {
    const img = $("img", item);
    $("#lightboxImg").src = img.src;
    $("#lightboxImg").alt = img.alt;
    open(lightbox);
  })
);

/* ---------- Enquiry + newsletter (demo: no backend yet) ---------- */
$$("[data-enquiry]").forEach((a) => a.addEventListener("click", () => ($("#enquiryTopic").value = a.dataset.enquiry)));

$("#enquiryForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  let ok = true;
  $$("[required]", form).forEach((input) => {
    const bad = !input.value.trim();
    input.closest(".field").classList.toggle("has-error", bad);
    if (bad) ok = false;
  });
  if (!ok) return toast("Please add your name and phone number");
  const d = new FormData(form);
  const text = `Hello ${HOTEL.name},\nName: ${d.get("name")}\nPhone: ${d.get("phone")}\nRegarding: ${d.get("topic")}\n${d.get("message") || ""}`;
  window.open(waLink(text), "_blank", "noopener");
  toast(`Thank you, ${escapeHtml(d.get("name")).split(" ")[0]} — opening WhatsApp to send your enquiry`);
  form.reset();
});

$("#newsletterForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = $("input", e.currentTarget);
  if (!/^\S+@\S+\.\S+$/.test(input.value)) return toast("Please enter a valid email address");
  toast("You're on the list. Thank you!");
  e.currentTarget.reset();
});

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("is-visible"), 3600);
}

/* ---------- Reveal on scroll ---------- */
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } }),
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  $$(".reveal").forEach((el) => io.observe(el));
} else {
  $$(".reveal").forEach((el) => el.classList.add("is-in"));
}
