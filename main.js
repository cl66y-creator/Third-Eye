/* Third Eye — each agent gets the skill file in the shape it reads. */

const AGENTS = {
  claude: {
    name: "Claude",
    logo: "assets/logos/claude.svg",
    file: "assets/video-replication-claude.zip",
    filename: "video-replication-claude.zip",
    steps: [
      "Unzip to get <code>video-replication/SKILL.md</code>.",
      "Copy the folder to <code>.claude/skills/video-replication/</code>.",
      "Restart Claude Code.",
      'Say: “use the video-replication skill” and attach the reel.',
    ],
  },
  freebuff: {
    name: "Freebuff",
    logo: "assets/logos/freebuff.png",
    badge: true,
    file: "assets/video-replication-freebuff.zip",
    filename: "video-replication-freebuff.zip",
    steps: [
      "Unzip to get <code>video-replication/SKILL.md</code>.",
      "Put the folder in the project you opened.",
      'Say: “use the video-replication skill” and attach the reel.',
    ],
  },
  gpt: {
    name: "GPT",
    logo: "assets/logos/gpt.svg",
    file: "assets/video-replication-gpt.md",
    filename: "video-replication-gpt.md",
    steps: [
      "Paste the file into a custom GPT's instructions, or attach it as a knowledge file.",
      "Turn on Code Interpreter.",
      "Upload the reel and ask for the rebuild.",
    ],
  },
};

const picks = Array.from(document.querySelectorAll(".pick"));
const panelEmpty = document.getElementById("panelEmpty");
const panelBody = document.getElementById("panelBody");
const panelTitle = document.getElementById("panelTitle");
const panelSteps = document.getElementById("panelSteps");
const panelLogo = document.getElementById("panelLogo");
const agentDownload = document.getElementById("agentDownload");
const agentFile = document.getElementById("agentFile");

let current = null;

function render(key) {
  const agent = AGENTS[key];
  if (!agent) return;

  current = key;
  picks.forEach((b) => b.setAttribute("aria-checked", String(b.dataset.agent === key)));

  panelTitle.textContent = agent.name;
  panelTitle.hidden = Boolean(agent.badge);
  panelLogo.src = agent.logo;
  panelLogo.alt = agent.name;
  panelLogo.classList.toggle("badge-logo", Boolean(agent.badge));
  panelSteps.innerHTML = agent.steps.map((s) => `<li>${s}</li>`).join("");
  agentDownload.href = agent.file;
  agentDownload.setAttribute("download", agent.filename);
  agentDownload.textContent = `Download for ${agent.name}`;
  agentFile.textContent = agent.filename;

  panelEmpty.hidden = true;
  panelBody.hidden = false;
}

picks.forEach((b) => b.addEventListener("click", () => render(b.dataset.agent)));

document.querySelector(".picker").addEventListener("keydown", (e) => {
  if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)) return;
  e.preventDefault();
  const i = picks.findIndex((b) => b.dataset.agent === current);
  const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
  const next = picks[(i + dir + picks.length) % picks.length];
  next.focus();
  render(next.dataset.agent);
});

/* ── install guide picker ────────────────────────────────── */
document.querySelectorAll(".guide-pick").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".guide-pick").forEach((b) => {
      b.classList.toggle("is-active", b === btn);
      b.setAttribute("aria-checked", String(b === btn));
    });
    document.querySelectorAll(".guide-panel").forEach((p) => (p.hidden = true));
    const panel = document.getElementById(
      "guide" + btn.dataset.guide.charAt(0).toUpperCase() + btn.dataset.guide.slice(1)
    );
    if (panel) panel.hidden = false;
  });
});

/* ── screenshot zoom ─────────────────────────────────────── */
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxClose = document.getElementById("lightboxClose");

document.querySelectorAll(".guide-shot").forEach((img) => {
  img.title = "Click to enlarge";
  img.addEventListener("click", () => {
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightbox.hidden = false;
  });
});

function closeLightbox() {
  lightbox.hidden = true;
  lightboxImg.src = "";
}
lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !lightbox.hidden) closeLightbox();
});

/* ── hero reel: starts muted (browsers require it); play/pause, mute, drag to seek ── */
(() => {
  const video = document.getElementById("heroVideo");
  const playBtn = document.getElementById("videoPlay");
  const muteBtn = document.getElementById("videoSound");
  const seek = document.getElementById("videoSeek");
  const timeEl = document.getElementById("videoTime");
  if (!video || !playBtn || !muteBtn || !seek || !timeEl) return;

  let userPaused = false;
  let scrubbing = false;
  let wasPlaying = false;

  const fmt = (s) => {
    s = Math.max(0, Math.floor(s || 0));
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  };

  const paintTime = () => {
    const d = video.duration || 0;
    const t = scrubbing ? (seek.value / 1000) * d : video.currentTime;
    timeEl.textContent = fmt(t) + " / " + fmt(d);
    if (!scrubbing && d) seek.value = Math.round((video.currentTime / d) * 1000);
    seek.style.setProperty("--p", (seek.value / 10) + "%");
  };

  const paintPlay = () => {
    const playing = !video.paused;
    playBtn.setAttribute("aria-pressed", String(!playing));
    playBtn.title = playing ? "Pause video" : "Play video";
    playBtn.querySelector(".sr-only").textContent = playBtn.title;
  };

  const paintMute = () => {
    const audible = !video.muted;
    muteBtn.setAttribute("aria-pressed", String(audible));
    muteBtn.title = audible ? "Mute video" : "Unmute video";
    muteBtn.querySelector(".sr-only").textContent = muteBtn.title;
  };

  playBtn.addEventListener("click", () => {
    if (video.paused) {
      userPaused = false;
      video.play().catch(() => {});
    } else {
      userPaused = true;
      video.pause();
    }
  });

  video.addEventListener("click", () => playBtn.click());
  video.addEventListener("play", paintPlay);
  video.addEventListener("pause", paintPlay);
  video.addEventListener("timeupdate", paintTime);
  video.addEventListener("loadedmetadata", paintTime);
  video.addEventListener("durationchange", paintTime);

  muteBtn.addEventListener("click", async () => {
    video.muted = !video.muted;
    if (!video.muted && video.paused && !userPaused) {
      try { await video.play(); } catch { /* ignore */ }
    }
    paintMute();
  });

  // drag the bar to move back and forward; the picture follows while you drag
  seek.addEventListener("pointerdown", () => {
    scrubbing = true;
    wasPlaying = !video.paused;
    video.pause();
  });
  seek.addEventListener("input", () => {
    if (video.duration) video.currentTime = (seek.value / 1000) * video.duration;
    paintTime();
  });
  const endScrub = () => {
    if (!scrubbing) return;
    scrubbing = false;
    if (wasPlaying && !userPaused) video.play().catch(() => {});
    paintTime();
  };
  seek.addEventListener("pointerup", endScrub);
  seek.addEventListener("pointercancel", endScrub);
  seek.addEventListener("change", endScrub);

  // keyboard: arrows on the bar jump 5 s
  seek.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      video.currentTime = Math.min(Math.max(video.currentTime + (e.key === "ArrowRight" ? 5 : -5), 0), video.duration || 0);
    }
  });

  // pause when scrolled out of view; resume only if the visitor didn't pause it
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        if (!userPaused && !scrubbing) video.play().catch(() => {});
      } else {
        video.pause();
      }
    }, { threshold: 0.25 }).observe(video);
  }

  paintPlay();
  paintMute();
  paintTime();
})();

/* ── scroll reveal: content rises into place as you scroll ── */
(() => {
  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const groups = [
    [".hero-copy > *", ""],
    [".hero-demo .phone", "reveal-right"],
    [".hero-demo .player", ""],
    [".section-head > *", ""],
    [".grid > .card", ""],
    [".steps > li", ""],
    [".use-grid > *", ""],
    [".prompts > *", ""],
    [".picker", ""],
    [".guide-picker", ""],
    [".guide-steps > li", ""],
    [".foot", ""],
  ];

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

  const seen = new Set();
  groups.forEach(([sel, extra]) => {
    document.querySelectorAll(sel).forEach((el) => {
      if (seen.has(el)) return;
      seen.add(el);
      // stagger siblings that arrive together
      const sibs = Array.from(el.parentElement.children).filter((n) => n.matches(sel.split(" > ").pop()));
      const i = Math.max(0, sibs.indexOf(el));
      el.style.setProperty("--d", Math.min(i, 5) * 90 + "ms");
      el.classList.add("reveal");
      if (extra) el.classList.add(extra);
    });
  });

  document.documentElement.classList.add("reveal-ready");
  seen.forEach((el) => io.observe(el));
})();
