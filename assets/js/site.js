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

/* The phone capture starts 3.35 s into the performance (measured by matching the
   cue audio against the recording), so video_t = cue_t - VIDEO_OFFSET. */
const VIDEO_OFFSET = 3.35;
const VIDEO_LEN = 30.01;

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
  const audio = $("#cueAudio");
  const cueList = $("#cueList");
  const note = $("#videoNote");
  const marks = [];

  data.audio.forEach((cue) => {
    const li = document.createElement("li");
    li.className = "cue";
    li.dataset.t = cue.start;
    const text = cue.text.replace(/\[([^\]]+)\]/g, '<span class="stag">[$1]</span>');
    const inVideo = cue.start - VIDEO_OFFSET >= 0 && cue.start - VIDEO_OFFSET < VIDEO_LEN;
    li.innerHTML = `<span class="cue-t">${fmt(cue.start)}</span>
      <span class="cue-x">${text}</span>
      <span class="cue-d">${inVideo ? "clip" : "audio"}</span>`;
    li.addEventListener("click", () => seek(cue, li));
    cueList.appendChild(li);
    marks.push(cue.start);
  });

  function seek(cue, li) {
    if (audio) {
      audio.currentTime = cue.start;
      audio.play().catch(() => {});
    }
    const vt = cue.start - VIDEO_OFFSET;
    if (video && vt >= 0 && vt < VIDEO_LEN) {
      video.currentTime = vt;
      video.play().catch(() => {});
    }
    [...cueList.children].forEach((el) => el.classList.remove("active"));
    if (li) li.classList.add("active");
  }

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
    $("#dopesheet").appendChild(lane);
  });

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
  $("#dopesheet").appendChild(axis);

  $("#dopeSpan").textContent = `${data.frames.length} keyframes · ${total.toFixed(2)}s · 14 channels`;

  const highlight = (t) => {
    let active = -1;
    data.audio.forEach((c, i) => {
      if (t >= c.start && t < c.start + c.duration) active = i;
    });
    [...cueList.children].forEach((el, i) => el.classList.toggle("active", i === active));
  };
  if (audio) audio.addEventListener("timeupdate", () => highlight(audio.currentTime));
  if (video) video.addEventListener("timeupdate", () => highlight(video.currentTime + VIDEO_OFFSET));

  if (note && video) {
    video.addEventListener("loadedmetadata", () => {
      note.textContent = `On-phone capture, ${video.duration.toFixed(1)} s: performance time 3.4 s to 33.3 s of 45.94 s.`;
      note.classList.add("ok");
    });
    video.addEventListener("error", () => {
      note.textContent = "Capture failed to load.";
      note.classList.remove("ok");
    });
  }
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
    ".section .col, .figure, .led, .step, .spec-row, .quote-band, .table-wrap, .gantt, .perf-media, .audio-block, .note-line, .build-facts"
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
