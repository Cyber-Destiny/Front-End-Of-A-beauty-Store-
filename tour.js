/* =========================================================
   Divine Grace Hotel — 360° virtual room tours
   Uses Pannellum (vendor/pannellum.js). Depends on ROOMS, $, $$, naira from script.js.

   REAL PHOTOS: put one 360° (equirectangular, 2:1) photo per space in
   images/tours/ and set its path below. While a value is null, the site
   draws a sample room so the tour still works.
   ========================================================= */
const TOUR_PHOTOS = {
  standard:  { bedroom: null, bathroom: null },
  deluxe:    { bedroom: null, bathroom: null },
  executive: { bedroom: null, bathroom: null },
  royal:     { bedroom: null, bathroom: null },
  // example: deluxe: { bedroom: "images/tours/deluxe-bedroom.jpg", bathroom: "images/tours/deluxe-bathroom.jpg" },
};

// Where the door markers sit in each scene (degrees). Adjust once real photos are in.
const TOUR_HOTSPOTS = {
  bedroom:  { pitch: -8, yaw: -114, text: "Go to bathroom", to: "bathroom" },
  bathroom: { pitch: -8, yaw: 92, text: "Back to bedroom", to: "bedroom" },
};
const SCENE_LABELS = { bedroom: "Bedroom", bathroom: "Bathroom" };

/* ---------- Sample-room renderer (used only until real photos are added) ---------- */
const SAMPLE_LOOKS = {
  standard:  { wall: [228, 222, 210], accent: [84, 110, 128], floor: [156, 120, 86], size: 0.88 },
  deluxe:    { wall: [234, 224, 206], accent: [156, 112, 64], floor: [142, 104, 72], size: 1 },
  executive: { wall: [216, 222, 224], accent: [46, 72, 96], floor: [120, 92, 70], size: 1.12 },
  royal:     { wall: [232, 220, 212], accent: [112, 58, 76], floor: [104, 76, 58], size: 1.25 },
};
const WHITE = [244, 242, 236];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const shade = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

function labelTexture(lines) {
  const c = document.createElement("canvas");
  c.width = 640; c.height = 240;
  const g = c.getContext("2d");
  g.fillStyle = "#14202c"; g.fillRect(0, 0, 640, 240);
  g.strokeStyle = "#b8904a"; g.lineWidth = 6; g.strokeRect(14, 14, 612, 212);
  g.fillStyle = "#f3e6c8"; g.textAlign = "center";
  g.font = "italic 54px Georgia, serif"; g.fillText(lines[0], 320, 100);
  g.fillStyle = "#b8a37a"; g.font = "26px Arial, sans-serif"; g.fillText(lines[1], 320, 150);
  g.font = "20px Arial, sans-serif"; g.fillText("SAMPLE ROOM · REAL 360° PHOTO GOES HERE", 320, 192);
  return g.getImageData(0, 0, 640, 240);
}

// A scene = room bounds, furniture boxes, and flat features painted on walls.
function bedroomScene(look, roomName) {
  const s = look.size, X = 2.6 * s, Z = 3 * s, top = 1.3, fl = -1.5;
  const a = look.accent, wood = shade(look.floor, 0.62), linen = WHITE;
  const boxes = [
    [[-1.15, fl, Z - 0.1], [1.15, -0.05, Z], a],                         // headboard
    [[-1, fl, Z - 2.1], [1, -0.98, Z - 0.1], shade(linen, 0.93)],        // mattress
    [[-1.03, -0.98, Z - 2.1], [1.03, -0.9, Z - 0.75], mix(a, linen, 0.25)], // duvet
    [[-0.86, -0.98, Z - 0.68], [-0.08, -0.78, Z - 0.16], linen],         // pillows
    [[0.08, -0.98, Z - 0.68], [0.86, -0.78, Z - 0.16], linen],
    [[-1.8, fl, Z - 0.6], [-1.22, -0.95, Z], wood],                      // bedside tables
    [[1.22, fl, Z - 0.6], [1.8, -0.95, Z], wood],
    [[-1.6, -0.95, Z - 0.42], [-1.42, -0.5, Z - 0.24], [250, 232, 190]], // lamps
    [[1.42, -0.95, Z - 0.42], [1.6, -0.5, Z - 0.24], [250, 232, 190]],
    [[X - 1.5, fl, -Z], [X, 0.95, -Z + 0.6], wood],                      // wardrobe
    [[X - 0.95, fl, -1.7], [X - 0.2, -1.05, -0.95], mix(a, linen, 0.5)], // armchair seat
    [[X - 0.3, fl, -1.7], [X - 0.15, -0.6, -0.95], mix(a, linen, 0.4)],  // armchair back
    [[-0.9, fl, Z - 2.75], [0.9, -1.12, Z - 2.25], shade(a, 0.8)],       // bench
  ];
  const sky = (u, v) => mix([250, 236, 205], [150, 190, 226], Math.min(1, Math.max(0, (v + 0.6) / 1.5)));
  const walls = {
    xp: [ // window wall
      { a0: -1.4, a1: 1.8, b0: -0.75, b1: 1.0, col: shade(WHITE, 0.96) },
      { a0: -1.3, a1: 1.7, b0: -0.65, b1: 0.9, fn: sky },
      { a0: 0.17, a1: 0.23, b0: -0.65, b1: 0.9, col: WHITE },
      { a0: -1.95, a1: -1.3, b0: fl, b1: 1.15, col: mix(a, WHITE, 0.55) },
      { a0: 1.7, a1: 2.35, b0: fl, b1: 1.15, col: mix(a, WHITE, 0.55) },
    ],
    xn: [ // bathroom door wall
      { a0: -1.72, a1: -0.62, b0: fl, b1: 0.68, col: shade(WHITE, 0.9) },
      { a0: -1.64, a1: -0.7, b0: fl, b1: 0.6, col: shade(wood, 1.35) },
      { a0: -0.86, a1: -0.8, b0: -0.55, b1: -0.4, col: [200, 170, 100] },
      { a0: 0.5, a1: 1.7, b0: -0.35, b1: 0.6, col: shade(a, 0.7) },
      { a0: 0.58, a1: 1.62, b0: -0.27, b1: 0.52, col: mix(a, WHITE, 0.75) },
    ],
    zp: [ // art above the bed
      { a0: -0.75, a1: 0.75, b0: 0.15, b1: 0.85, col: [190, 160, 100] },
      { a0: -0.68, a1: 0.68, b0: 0.22, b1: 0.78, col: mix(a, WHITE, 0.6) },
      { a0: -0.3, a1: 0.3, b0: 0.36, b1: 0.64, col: mix(a, WHITE, 0.2) },
    ],
    zn: [{ a0: -1.3, a1: 0.9, b0: -0.35, b1: 0.47, tex: labelTexture([roomName, "Bedroom"]) }],
  };
  return { X, Z, top, fl, boxes, walls, wallCol: look.wall, floorCol: look.floor, tiles: false, rug: [-1.6, 1.6, Z - 3.2, Z - 0.4, mix(a, WHITE, 0.65)] };
}

function bathroomScene(look, roomName) {
  const s = look.size, X = 1.6 * s, Z = 2 * s, top = 1.2, fl = -1.5;
  const a = look.accent, stone = mix(look.wall, [200, 204, 206], 0.6);
  const boxes = [
    [[-0.9, fl, Z - 0.55], [0.9, -0.7, Z], shade(look.floor, 0.6)],     // vanity
    [[-0.95, -0.7, Z - 0.6], [0.95, -0.64, Z], WHITE],                  // counter
    [[-X, fl, -Z + 0.1], [-X + 0.8, -0.92, 0.4], WHITE],                // bathtub
    [[-X + 0.08, -0.94, -Z + 0.18], [-X + 0.72, -0.9, 0.32], [205, 226, 232]], // water
    [[X - 0.62, fl, -Z + 0.1], [X - 0.12, -1.06, -Z + 0.7], WHITE],     // toilet
    [[X - 0.6, -1.06, -Z + 0.06], [X - 0.14, -0.62, -Z + 0.26], WHITE],
    [[X - 0.06, -0.3, 0.9], [X, -0.24, 1.6], [190, 170, 120]],          // towel rail
    [[X - 0.08, -0.85, 1.0], [X - 0.02, -0.27, 1.5], mix(a, WHITE, 0.3)],
  ];
  const glass = (u, v) => mix([226, 236, 240], [176, 196, 208], Math.min(1, Math.max(0, (u + 0.8) / 1.6)));
  const walls = {
    zp: [
      { a0: -0.88, a1: 0.88, b0: -0.38, b1: 0.78, col: [190, 160, 100] },
      { a0: -0.82, a1: 0.82, b0: -0.32, b1: 0.72, fn: glass },
    ],
    xp: [
      { a0: -0.6, a1: 0.5, b0: fl, b1: 0.68, col: shade(WHITE, 0.9) },
      { a0: -0.52, a1: 0.42, b0: fl, b1: 0.6, col: shade(look.floor, 0.85) },
      { a0: 0.26, a1: 0.32, b0: -0.55, b1: -0.4, col: [200, 170, 100] },
    ],
    xn: [],
    zn: [{ a0: -1.1, a1: 1.1, b0: -0.25, b1: 0.57, tex: labelTexture([roomName, "Bathroom"]) }],
  };
  return { X, Z, top, fl, boxes, walls, wallCol: stone, floorCol: mix(a, [200, 200, 200], 0.75), tiles: true, rug: null };
}

function renderSample(scene, W = 2048) {
  const H = W / 2, canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d"), img = ctx.createImageData(W, H), d = img.data;
  const { X, Z, top, fl, boxes, walls } = scene;
  const edge = (v, lim) => Math.min(1, (lim - Math.abs(v)) / 0.6);

  const paintWall = (id, a, b, base) => {
    let c = base;
    if (scene.tiles) { // tile grout lines
      const ga = Math.abs(((a % 0.6) + 0.6) % 0.6 - 0.3), gb = Math.abs((((b - fl) % 0.3) + 0.3) % 0.3 - 0.15);
      if (ga > 0.29 || gb > 0.14) c = shade(c, 0.9);
    } else if (b < fl + 0.12) c = shade(WHITE, 0.92); // skirting board
    const feats = walls[id];
    for (let i = 0; i < feats.length; i++) {
      const f = feats[i];
      if (a < f.a0 || a > f.a1 || b < f.b0 || b > f.b1) continue;
      if (f.tex) {
        const tx = Math.min(f.tex.width - 1, ((a - f.a0) / (f.a1 - f.a0)) * f.tex.width) | 0;
        const ty = Math.min(f.tex.height - 1, ((f.b1 - b) / (f.b1 - f.b0)) * f.tex.height) | 0;
        const k = (ty * f.tex.width + tx) * 4;
        c = [f.tex.data[k], f.tex.data[k + 1], f.tex.data[k + 2]];
      } else c = f.fn ? f.fn(a, b) : f.col;
    }
    return c;
  };

  for (let py = 0; py < H; py++) {
    const lat = (0.5 - (py + 0.5) / H) * Math.PI, cl = Math.cos(lat), dy = Math.sin(lat);
    for (let px = 0; px < W; px++) {
      const lon = ((px + 0.5) / W - 0.5) * 2 * Math.PI;
      const dx = Math.sin(lon) * cl, dz = Math.cos(lon) * cl;
      // exit point from the room (camera is at the origin, inside)
      const tx = dx > 0 ? X / dx : dx < 0 ? -X / dx : 1e9;
      const ty = dy > 0 ? top / dy : dy < 0 ? fl / dy : 1e9;
      const tz = dz > 0 ? Z / dz : dz < 0 ? -Z / dz : 1e9;
      let t = Math.min(tx, ty, tz), col, lightK;
      const hx = dx * t, hy = dy * t, hz = dz * t;
      if (t === ty) {
        if (dy < 0) { // floor
          col = scene.floorCol;
          if (scene.tiles) { if ((Math.floor(hx / 0.45) + Math.floor(hz / 0.45)) & 1) col = shade(col, 0.88); }
          else {
            const plank = Math.floor((hx + 20) / 0.22);
            col = shade(col, 0.9 + ((plank * 7919) % 5) * 0.03);
            const r = scene.rug;
            if (r && hx > r[0] && hx < r[1] && hz > r[2] && hz < r[3]) col = r[4];
          }
          lightK = 0.95 * (0.8 + 0.2 * Math.min(edge(hx, X), edge(hz, Z)));
        } else { // ceiling with a soft light
          const g = Math.max(0, 1 - Math.hypot(hx, hz) / 1.4);
          col = mix(shade(WHITE, 0.94), [255, 248, 225], g);
          lightK = 0.92 + 0.08 * g;
        }
      } else if (t === tx) {
        col = paintWall(dx > 0 ? "xp" : "xn", hz, hy, scene.wallCol);
        lightK = 0.92 * (0.84 + 0.16 * Math.min(edge(hz, Z), Math.min(1, (hy - fl) / 0.5), Math.min(1, (top - hy) / 0.5)));
      } else {
        col = paintWall(dz > 0 ? "zp" : "zn", hx, hy, scene.wallCol);
        lightK = 0.84 * (0.84 + 0.16 * Math.min(edge(hx, X), Math.min(1, (hy - fl) / 0.5), Math.min(1, (top - hy) / 0.5)));
      }
      // furniture
      for (let i = 0; i < boxes.length; i++) {
        const b = boxes[i], mn = b[0], mx = b[1];
        let t0 = 0, t1 = t, axis = -1, o, n, f, sw;
        if (dx !== 0) { n = mn[0] / dx; f = mx[0] / dx; if (n > f) { sw = n; n = f; f = sw; } if (n > t0) { t0 = n; axis = 0; } if (f < t1) t1 = f; } else if (mn[0] > 0 || mx[0] < 0) continue;
        if (t0 > t1) continue;
        if (dy !== 0) { n = mn[1] / dy; f = mx[1] / dy; if (n > f) { sw = n; n = f; f = sw; } if (n > t0) { t0 = n; axis = 1; } if (f < t1) t1 = f; } else if (mn[1] > 0 || mx[1] < 0) continue;
        if (t0 > t1) continue;
        if (dz !== 0) { n = mn[2] / dz; f = mx[2] / dz; if (n > f) { sw = n; n = f; f = sw; } if (n > t0) { t0 = n; axis = 2; } if (f < t1) t1 = f; } else if (mn[2] > 0 || mx[2] < 0) continue;
        if (t0 > t1 || axis < 0) continue;
        t = t0; col = b[2];
        lightK = axis === 1 ? 1 : axis === 0 ? 0.86 : 0.76;
      }
      const k = lightK * (1 - 0.035 * t), o = (py * W + px) * 4;
      d[o] = col[0] * k; d[o + 1] = col[1] * k; d[o + 2] = col[2] * k; d[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return new Promise((res) => canvas.toBlob((b) => res(URL.createObjectURL(b)), "image/jpeg", 0.86));
}

/* ---------- Tour UI ---------- */
(function initTours() {
  const section = $("#tours");
  if (!section || !window.pannellum) return;
  const tabs = $("#tourTabs"), info = $("#tourInfo"), scenesBar = $("#tourScenes"), loading = $("#tourLoading");
  const cache = {};
  let viewer = null, currentRoom = null, started = false, token = 0;

  ROOMS.forEach((r) => {
    const b = document.createElement("button");
    b.type = "button"; b.role = "tab"; b.dataset.room = r.id; b.textContent = r.name;
    b.addEventListener("click", () => showRoom(r.id));
    tabs.appendChild(b);
  });
  Object.keys(SCENE_LABELS).forEach((id) => {
    const b = document.createElement("button");
    b.type = "button"; b.dataset.scene = id; b.textContent = SCENE_LABELS[id];
    b.addEventListener("click", () => viewer && viewer.getScene() !== id && viewer.loadScene(id));
    scenesBar.appendChild(b);
  });
  const markScene = (id) => $$("button", scenesBar).forEach((b) => b.classList.toggle("is-active", b.dataset.scene === id));

  async function panoFor(roomId, sceneId) {
    const real = TOUR_PHOTOS[roomId] && TOUR_PHOTOS[roomId][sceneId];
    if (real) return real;
    const key = roomId + ":" + sceneId;
    if (!cache[key]) {
      const room = ROOMS.find((r) => r.id === roomId), look = SAMPLE_LOOKS[roomId] || SAMPLE_LOOKS.deluxe;
      await new Promise((r) => setTimeout(r, 30)); // let the loading message paint first
      const small = window.matchMedia("(max-width: 820px)").matches;
      cache[key] = await renderSample(sceneId === "bedroom" ? bedroomScene(look, room.name) : bathroomScene(look, room.name), small ? 1536 : 2048);
    }
    return cache[key];
  }

  async function showRoom(roomId) {
    started = true;
    const room = ROOMS.find((r) => r.id === roomId);
    if (!room || roomId === currentRoom) return;
    currentRoom = roomId;
    const mine = ++token;
    $$("button", tabs).forEach((b) => { const on = b.dataset.room === roomId; b.classList.toggle("is-active", on); b.setAttribute("aria-selected", String(on)); });
    info.innerHTML = `
      <p class="eyebrow">Now touring</p>
      <h3>${room.name}</h3>
      <p>${room.blurb}</p>
      <ul class="room-feats">${room.feats.map((f) => `<li>${f}</li>`).join("")}</ul>
      <div class="room-price"><small>From</small><strong>${naira(room.rate)}</strong> <span>/ night</span></div>
      <button type="button" class="btn btn-gold btn-block" data-book="${room.id}">Book this room</button>`;
    loading.hidden = false;
    const ids = Object.keys(SCENE_LABELS), scenes = {};
    for (const id of ids) {
      const pano = await panoFor(roomId, id);
      if (mine !== token) return; // another room was chosen meanwhile
      const h = TOUR_HOTSPOTS[id];
      scenes[id] = {
        type: "equirectangular", panorama: pano, title: `${room.name} · ${SCENE_LABELS[id]}`,
        yaw: id === "bedroom" ? 18 : 0, pitch: -6,
        hotSpots: h ? [{ pitch: h.pitch, yaw: h.yaw, type: "scene", text: h.text, sceneId: h.to }] : [],
      };
    }
    if (viewer) viewer.destroy();
    viewer = pannellum.viewer("tourViewer", {
      default: { firstScene: "bedroom", sceneFadeDuration: 700, autoLoad: true, hfov: 105, minHfov: 60, maxHfov: 115,
        autoRotate: -2.5, autoRotateInactivityDelay: 5000, mouseZoom: false, keyboardZoom: false, showZoomCtrl: true, compass: false },
      scenes,
    });
    viewer.on("load", () => { loading.hidden = true; });
    viewer.on("scenechange", markScene);
    viewer.on("error", () => { loading.textContent = "This tour could not be loaded."; loading.hidden = false; });
    markScene("bedroom");
  }

  // "360° Tour" buttons on the room cards
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-tour]");
    if (!btn) return;
    showRoom(btn.dataset.tour);
    section.scrollIntoView({ behavior: "smooth" });
  });

  // Only build the first tour when the section is about to come into view
  const start = () => { if (!started) showRoom("deluxe"); };
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((en) => { if (en.some((x) => x.isIntersecting)) { start(); io.disconnect(); } }, { rootMargin: "500px" });
    io.observe(section);
  } else start();
})();
