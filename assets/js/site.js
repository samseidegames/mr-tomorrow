/* Mr. Tomorrow / single page site behaviour
   Reads the real animation file and builds the cue sheet + dope sheet. */

const CHANNELS = {
  0: "L shoulder pitch",
  1: "L shoulder roll",
  2: "L elbow",
  3: "L wrist",
  4: "L claw",
  5: "R shoulder pitch",
  6: "R shoulder roll",
  7: "R elbow",
  8: "R wrist",
  9: "R claw",
  10: "Neck right",
  11: "Neck left",
  12: "L forearm roll",
  13: "R forearm roll"
};

const $ = (s, r = document) => r.querySelector(s);
const fmt = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, "0")}`;

/* ── cue sheet + dope sheet ─────────────────────────────── */
fetch("assets/data/performance-stats.json")
  .then((r) => r.json())
  .then(render)
  .catch((e) => console.warn("performance stats unavailable", e));

function render(data) {
  const total = data.total;
  const video = $("#perf");
  const cueList = $("#cueList");
  const marks = [];

  // cue sheet
  data.audio.forEach((cue, i) => {
    const li = document.createElement("li");
    li.className = "cue";
    li.dataset.t = cue.start;
    const text = cue.text.replace(/\[([^\]]+)\]/g, '<span class="stag">[$1]</span>');
    li.innerHTML = `<span class="cue-t">${fmt(cue.start)}</span>
      <span class="cue-x">${text}</span>
      <span class="cue-d">${cue.duration.toFixed(2)}s</span>`;
    li.addEventListener("click", () => seek(video, cue.start, li));
    cueList.appendChild(li);
    marks.push(cue.start);
  });

  // dope sheet lanes
  const sheet = $("#dopesheet");
  Object.keys(CHANNELS).forEach((ch) => {
    const blocks = data.lanes[ch] || [];
    if (!blocks.length) return;
    const lane = document.createElement("div");
    lane.className = "lane";
    const track = blocks
      .map(([start, dur, val]) => {
        const left = (start / total) * 100;
        const width = Math.max((dur / total) * 100, 0.28);
        return `<i class="blk" style="left:${left}%;width:${width}%" title="${CHANNELS[ch]} · ${fmt(
          start
        )} · ${val}%"></i>`;
      })
      .join("");
    lane.innerHTML = `<span class="lane-l">${CHANNELS[ch]}</span><span class="lane-track">${track}</span>`;
    sheet.appendChild(lane);
  });

  // time axis with cue ticks
  const axis = document.createElement("div");
  axis.className = "axis";
  const ticks = [];
  for (let t = 0; t <= total; t += 5) {
    ticks.push(`<span class="axis-tick" style="left:${(t / total) * 100}%">${t}s</span>`);
  }
  const cueTicks = marks
    .map((t) => `<i class="cue-mark" style="left:${(t / total) * 100}%"></i>`)
    .join("");
  axis.innerHTML = `<span></span><span class="axis-track">${ticks.join("")}${cueTicks}</span>`;
  sheet.appendChild(axis);

  $("#dopeSpan").textContent = `${data.frames.length} keyframes · ${total.toFixed(2)}s · 14 channels`;

  // live highlight while the video plays
  if (video) {
    video.addEventListener("timeupdate", () => {
      const t = video.currentTime;
      let active = -1;
      data.audio.forEach((c, i) => {
        if (t >= c.start && t < c.start + c.duration) active = i;
      });
      [...cueList.children].forEach((el, i) => el.classList.toggle("active", i === active));
    });
  }
}

function seek(video, t, el) {
  if (!video) return;
  const note = $("#videoNote");
  if (!video.currentSrc || video.error || video.readyState === 0) {
    if (note) note.textContent = "Footage not loaded yet. Press play once the capture is dropped into assets/video/.";
    return;
  }
  video.currentTime = t;
  video.play().catch(() => {});
  video.scrollIntoView({ behavior: "smooth", block: "center" });
}

/* ── gantt ─────────────────────────────────────────────── */
const GANTT = [
  { label: "Design and story", start: 0, end: 50, phase: 1 },
  { label: "Animation and software", start: 16, end: 84, phase: 1 },
  { label: "Fabrication and finish", start: 33, end: 92, phase: 2 },
  { label: "Media and audio", start: 25, end: 66, phase: 3 },
  { label: "Integration and test", start: 76, end: 100, phase: 2 }
];
const GATES = [
  { at: 33, label: "Design freeze" },
  { at: 66, label: "Rig test" },
  { at: 92, label: "Show run" }
];

(function gantt() {
  const el = $("#gantt");
  if (!el) return;
  GANTT.forEach((row) => {
    const d = document.createElement("div");
    d.className = "g-row";
    d.innerHTML = `<span class="g-label">${row.label}</span>
      <span class="g-track"><i class="g-bar phase${row.phase}" style="left:${row.start}%;width:${
      row.end - row.start
    }%"></i></span>`;
    el.appendChild(d);
  });
  const g = document.createElement("div");
  g.className = "g-row";
  g.innerHTML = `<span class="g-label">Review gates</span><span class="g-track">${GATES.map(
    (x) => `<i class="g-gate" style="left:${x.at}%" title="${x.label}"></i>`
  ).join("")}</span>`;
  el.appendChild(g);

  const axis = document.createElement("div");
  axis.className = "g-axis";
  axis.innerHTML = `<span></span><span class="g-weeks">${["W1", "W2", "W3", "W4", "W5", "W6"]
    .map((w) => `<span>${w}</span>`)
    .join("")}</span>`;
  el.appendChild(axis);
})();

/* ── nav active state ──────────────────────────────────── */
(function nav() {
  const links = [...document.querySelectorAll(".nav a")];
  const sections = links
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((l) =>
          l.classList.toggle("active", l.getAttribute("href") === "#" + e.target.id)
        );
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => io.observe(s));
})();

/* ── reveal on scroll ──────────────────────────────────── */
(function reveal() {
  const targets = document.querySelectorAll(
    ".section .col, .figure, .led, .step, .spec-row, .quote-band, .table-wrap, .gantt, .video-shell"
  );
  targets.forEach((t) => t.classList.add("reveal"));
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    },
    { rootMargin: "0px 0px -60px 0px", threshold: 0.05 }
  );
  targets.forEach((t) => io.observe(t));
})();

/* ── lightbox ──────────────────────────────────────────── */
document.addEventListener("click", (e) => {
  const a = e.target.closest(".lightbox");
  if (a) {
    e.preventDefault();
    const lb = document.createElement("div");
    lb.className = "lb";
    lb.innerHTML = `<img src="${a.getAttribute("href")}" alt="">`;
    lb.addEventListener("click", () => lb.remove());
    document.body.appendChild(lb);
    return;
  }
  const lb = e.target.closest(".lb");
  if (lb) lb.remove();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") document.querySelector(".lb")?.remove();
});

/* ── video availability note ───────────────────────────── */
(function videoNote() {
  const v = $("#perf");
  const note = $("#videoNote");
  if (!v || !note) return;
  v.addEventListener("loadedmetadata", () => {
    note.textContent = `Live capture · ${v.videoWidth} x ${v.videoHeight} · ${v.duration.toFixed(2)}s`;
    note.classList.add("ok");
  });
  v.addEventListener("error", () => {
    note.textContent = "Proxy footage pending: the 46 second capture from the robot is being compressed for the web.";
    note.classList.remove("ok");
  });
})();
