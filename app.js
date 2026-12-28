/* ============================================================
   سما لينا — app
   ============================================================ */

/* الباسورد — غيّره من هنا لو حبيت */
const PASSWORD = "2027";

/* الأسطر اللي بتطلع مع كل نجمة */
const STAR_LINES = [
  "ضحكتك بتصلّح أي يوم وحش",
  "بحب أسمع كلامك حتى لو بيتكلم عن أي حاجة",
  "وجودك بيخلّي اليوم العادي يوم حلو",
  "قلبي بيطمن أول ما أشوف رسالة منك",
  "بحب فيك كل تفصيلة صغيرة",
  "معاك أنا في أمان، حتى وسط الزحمة",
  "أنا معاك في الفرح، وفي الزعل أكتر",
  "كل مرة بحكي معاك بحس إن الوقت بيجري",
  "لو الدنيا تعبتك، أنا موجود",
  "وانتي اختياري في كل مرة"
];

/* أماكن النجوم في السما (نسبة %) */
const STAR_SPOTS = [
  { x: 18, y: 22 }, { x: 36, y: 14 }, { x: 56, y: 22 }, { x: 76, y: 15 },
  { x: 88, y: 30 }, { x: 12, y: 38 }, { x: 28, y: 47 }, { x: 70, y: 44 },
  { x: 46, y: 33 }, { x: 52, y: 62 }
];

/* شكل القلب: منحنى قلبي حقيقي (مش مضلع) */
function heartPt(t) {
  const s = Math.sin(t);
  const x = 16 * s * s * s;
  const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  return { x: x / 16, y: -((y + 2.5) / 14.5) * 0.92 };
}

/* أماكن النجوم العشرة على القلب */
const HEART_T = [0, 0.62, 1.15, 1.56, 2.16, Math.PI, -2.16, -1.56, -1.15, -0.62];

const STAR_SVG =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="star-shape" d="M12 1.6l3.09 6.6 7.06.9-5.19 4.86 1.35 7.04L12 17.5l-6.31 3.5 1.35-7.04L1.85 9.1l7.06-.9z"/></svg>';

const $ = (id) => document.getElementById(id);

const screens = { intro: $("intro"), gate: $("gate"), field: $("field") };
const constellation = $("constellation");
const lines = $("lines");
const heartLine = $("heartLine");
const heartGlow = $("heartGlow");
const heartFill = $("heartFill");
const fieldHead = $("fieldHead");
const reveal = $("reveal");
const finale = $("finale");
const counterEl = $("count");

let foundCount = 0;

/* أرقام عربية */
const AR = "٠١٢٣٤٥٦٧٨٩";
const toAr = (n) => String(n).replace(/\d/g, (d) => AR[+d]);
let built = false;
let finished = false;
let wrongTries = 0;

/* ---------- نجوم الخلفية ---------- */
function makeAmbient() {
  const box = $("ambient");
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 70; i++) {
    const dot = document.createElement("i");
    const size = Math.random() * 2 + 1;
    dot.style.width = size + "px";
    dot.style.height = size + "px";
    dot.style.left = Math.random() * 100 + "%";
    dot.style.top = Math.random() * 78 + "%";
    dot.style.setProperty("--dur", (3.5 + Math.random() * 4).toFixed(2) + "s");
    dot.style.setProperty("--delay", (Math.random() * 5).toFixed(2) + "s");
    frag.appendChild(dot);
  }
  box.appendChild(frag);
}

/* ---------- شاشة المحادثة ---------- */
function playIntro() {
  const bubbles = [...document.querySelectorAll("#chat .bubble")];
  bubbles.forEach((b, i) => b.style.setProperty("--d", (0.35 + i * 0.85).toFixed(2) + "s"));
  setTimeout(() => $("introHint").classList.add("show"), 2600);
}

/* ---------- التنقل ---------- */
function show(name) {
  Object.values(screens).forEach((s) => s.classList.remove("is-active"));
  screens[name].classList.add("is-active");
  screens[name].scrollTop = 0;
}

/* ---------- الباسورد ---------- */
function initGate() {
  const form = $("gateForm");
  const pass = $("pass");
  const msg = $("gateMsg");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const value = pass.value.trim();
    if (value === PASSWORD) {
      msg.classList.remove("show");
      buildField();
      show("field");
      return;
    }
    wrongTries++;
    pass.classList.remove("shake");
    void pass.offsetWidth;
    pass.classList.add("shake");
    msg.textContent = wrongTries >= 2 ? "مش فاكرة؟ هي ٢٠٢٧ 🌙" : "مش هي، جرّبي تاني";
    msg.classList.add("show");
    pass.value = "";
    pass.focus();
  });
}

/* ---------- النجوم ---------- */
function buildField() {
  if (built) return;
  built = true;

  const name = new URLSearchParams(location.search).get("name");
  if (name) $("fieldTitle").textContent = name.trim() + " نجومنا";

  STAR_SPOTS.forEach((spot, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "star";
    btn.style.left = spot.x + "%";
    btn.style.top = spot.y + "%";
    btn.style.setProperty("--dur", (3.8 + Math.random() * 2.6).toFixed(2) + "s");
    btn.style.setProperty("--delay", (Math.random() * 2.4).toFixed(2) + "s");
    btn.style.setProperty("--size", (26 + Math.round(Math.random() * 12)) + "px");
    btn.setAttribute("aria-label", "نجمة " + (i + 1));
    btn.innerHTML = STAR_SVG;
    btn.addEventListener("click", () => tapStar(btn, i));
    constellation.appendChild(btn);
  });
}

function tapStar(btn, i) {
  if (finished || btn.classList.contains("found")) return;

  btn.classList.add("found");
  const spark = document.createElement("span");
  spark.className = "spark";
  btn.appendChild(spark);
  setTimeout(() => spark.remove(), 800);

  foundCount++;
  counterEl.textContent = toAr(foundCount);

  reveal.classList.remove("fade", "gone");
  reveal.textContent = STAR_LINES[i];
  void reveal.offsetWidth;
  reveal.classList.add("fade");

  if (foundCount === STAR_SPOTS.length) {
    setTimeout(startFinale, 850);
  }
}

/* ---------- النهاية ---------- */
function startFinale() {
  if (finished) return;
  finished = true;

  fieldHead.classList.add("gone");
  reveal.classList.add("gone");

  const box = constellation.getBoundingClientRect();
  /* القلب بيقعد في النص العلوي، عشان الكلام تحت يبان معاه */
  const S = Math.min(box.width * 0.42, box.height * 0.3);
  const cy = box.height * 0.4;
  const px = (p) => box.width / 2 + p.x * S;
  const py = (p) => cy + p.y * S;
  lines.setAttribute("viewBox", "0 0 " + box.width.toFixed(1) + " " + box.height.toFixed(1));

  const stars = [...constellation.querySelectorAll(".star")];
  stars.forEach((star, i) => {
    const p = heartPt(HEART_T[i]);
    star.style.transitionDelay = (i * 0.05).toFixed(3) + "s";
    star.style.left = ((px(p) / box.width) * 100).toFixed(3) + "%";
    star.style.top = ((py(p) / box.height) * 100).toFixed(3) + "%";
    star.style.transform = "translate(-50%, -50%) scale(.8)";
  });

  let d = "";
  const N = 240;
  for (let i = 0; i <= N; i++) {
    const p = heartPt((i / N) * Math.PI * 2);
    d += (i ? "L" : "M") + px(p).toFixed(2) + "," + py(p).toFixed(2);
  }
  d += "Z";
  heartLine.setAttribute("d", d);
  heartGlow.setAttribute("d", d);
  heartFill.setAttribute("d", d);

  constellation.classList.add("glow");
  setTimeout(() => lines.classList.add("draw"), 900);

  setTimeout(() => {
    finale.classList.add("show");
    requestAnimationFrame(() => {
      finale.classList.add("play");
    });
  }, 2100);
}

/* منحنى ناعم مقفول (مش مستخدم دلوقتي) */
function smoothClosed(pts) {
  const n = pts.length;
  const at = (i) => pts[(i + n) % n];
  let d = "M" + pts[0].x.toFixed(2) + "," + pts[0].y.toFixed(2);
  for (let i = 0; i < n; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    const c1x = p1.x + (p2.x - p0.x) / 7.2;
    const c1y = p1.y + (p2.y - p0.y) / 7.2;
    const c2x = p2.x - (p3.x - p1.x) / 7.2;
    const c2y = p2.y - (p3.y - p1.y) / 7.2;
    d += "C" + c1x.toFixed(2) + "," + c1y.toFixed(2) + " " + c2x.toFixed(2) + "," + c2y.toFixed(2) + " " + p2.x.toFixed(2) + "," + p2.y.toFixed(2);
  }
  return d + "Z";
}

/* ---------- أزرار النهاية ---------- */
function initButtons() {
  $("openLink").addEventListener("click", () => show("gate"));
  document.querySelectorAll(".js-yes").forEach((b) => {
    b.addEventListener("click", () => {
      finale.classList.add("done");
    });
  });
}

/* ---------- تشغيل ---------- */
makeAmbient();
playIntro();
initGate();
initButtons();


/* Locally generated ambient music. Starts only after the valid password. */
(() => {
  const music = new Audio(new URL("music.ogg", document.baseURI).href);
  music.loop = true;
  music.preload = "none";
  music.volume = 0;

  const button = document.createElement("button");
  button.type = "button";
  button.className = "music-toggle";
  button.hidden = true;
  button.setAttribute("aria-label", "كتم الموسيقى");
  button.setAttribute("aria-pressed", "false");
  button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path class="music-wave" d="M16 9a5 5 0 0 1 0 6m2.5-8.5a8.5 8.5 0 0 1 0 11"/></svg>';
  document.body.appendChild(button);

  const targetGain = 0.35;
  let context = null;
  let gainNode = null;
  let started = false;
  let muted = false;

  const setIcon = () => {
    if (!started || music.paused) {
      button.setAttribute("aria-label", "تشغيل الموسيقى");
      button.setAttribute("aria-pressed", "false");
      button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
      return;
    }
    button.setAttribute("aria-label", muted ? "تشغيل الموسيقى" : "كتم الموسيقى");
    button.setAttribute("aria-pressed", String(muted));
    button.innerHTML = muted
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="m17 9 5 6m0-6-5 6"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path class="music-wave" d="M16 9a5 5 0 0 1 0 6m2.5-8.5a8.5 8.5 0 0 1 0 11"/></svg>';
  };

  const ramp = (value, seconds) => {
    if (gainNode && context) {
      const now = context.currentTime;
      gainNode.gain.cancelScheduledValues(now);
      gainNode.gain.setValueAtTime(gainNode.gain.value, now);
      gainNode.gain.linearRampToValueAtTime(value, now + seconds);
      return;
    }
    const from = music.volume;
    const began = performance.now();
    const step = (now) => {
      const progress = Math.min(1, (now - began) / (seconds * 1000));
      music.volume = from + (value - from) * progress;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const setupAudio = () => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    try {
      context = new AudioContextClass();
      const source = context.createMediaElementSource(music);
      gainNode = context.createGain();
      gainNode.gain.setValueAtTime(0, context.currentTime);
      source.connect(gainNode);
      gainNode.connect(context.destination);
      music.volume = 1;
    } catch (_) {
      context = null;
      gainNode = null;
    }
  };

  const startMusic = async () => {
    button.hidden = false;
    muted = false;
    if (!context && !gainNode) setupAudio();
    try {
      const playback = music.play();
      const resumed = context ? context.resume() : Promise.resolve();
      await Promise.all([playback, resumed]);
      started = true;
      setIcon();
      ramp(targetGain, 3.8);
    } catch (_) {
      started = false;
      setIcon();
    }
  };

  button.addEventListener("click", () => {
    if (!started || music.paused) {
      startMusic();
      return;
    }
    muted = !muted;
    setIcon();
    ramp(muted ? 0 : targetGain, 0.18);
  });
  music.addEventListener("play", setIcon);
  music.addEventListener("error", () => {
    started = false;
    setIcon();
  });

  const originalBuildField = buildField;
  buildField = function () {
    const result = originalBuildField.apply(this, arguments);
    startMusic();
    return result;
  };
})();
