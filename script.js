(function () {
  const sampleChannels = [
    { num: 1, name: "Channel 1", cat: "Live TV Stream", now: "Current Program • 16:00 – 16:30", next: "Upcoming Program • 16:30" },
    { num: 2, name: "Channel 2", cat: "Live TV Stream", now: "Current Program • 15:30 – 16:30", next: "Upcoming Program • 16:30" },
    { num: 3, name: "Channel 3", cat: "Live TV Stream", now: "Current Program • 16:00 – 16:30", next: "Upcoming Program • 16:30" },
    { num: 12, name: "Channel 12", cat: "Live TV Stream", now: "Current Program • 14:30 – 17:15", next: "Upcoming Program • 17:15" },
    { num: 24, name: "Channel 24", cat: "Live TV Stream", now: "Current Program • 16:00 – 17:00", next: "Upcoming Program • 17:00" },
    { num: 108, name: "Channel 108", cat: "Live TV Stream", now: "Current Program • 16:00 – 16:30", next: "Upcoming Program • 16:30" }
  ];

  let activeIdx = 0;
  let buffer = "";
  let autoTuneTimer = null;
  let mode = "tv";

  const demoChTag = document.getElementById("demoChTag");
  const demoChName = document.getElementById("demoChName");
  const demoChCat = document.getElementById("demoChCat");
  const demoEpgNum = document.getElementById("demoEpgNum");
  const demoBannerName = document.getElementById("demoBannerName");
  const demoShowNow = document.getElementById("demoShowNow");
  const demoShowNext = document.getElementById("demoShowNext");
  const demoDigits = document.getElementById("demoDigits");
  const demoHint = document.getElementById("demoHint");
  const modeBtn = document.getElementById("previewModeBtn");
  const toastEl = document.getElementById("toast");

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toastEl.classList.remove("show"), 2400);
  }

  function renderChannel(ch) {
    demoChTag.textContent = "CH " + ch.num;
    demoChName.textContent = ch.name;
    demoChCat.textContent = ch.cat;
    demoEpgNum.textContent = String(ch.num);
    demoBannerName.textContent = ch.name;
    demoShowNow.textContent = "Now: " + ch.now;
    demoShowNext.textContent = "Next: " + ch.next;
  }

  function formatDigits(val) {
    if (!val) return "_";
    return val.length >= 4 ? val : val + "_";
  }

  function tuneByInput(num) {
    const exactIdx = sampleChannels.findIndex((c) => c.num === num);
    if (exactIdx !== -1) {
      activeIdx = exactIdx;
      renderChannel(sampleChannels[activeIdx]);
      demoHint.textContent = "Tuned #" + num;
    } else {
      activeIdx = (num - 1) % sampleChannels.length;
      const custom = {
        num: num,
        name: "Channel #" + num,
        cat: "Live Stream • Auto-Tuned",
        now: "Live Broadcast • On Air",
        next: "Upcoming Program"
      };
      renderChannel(custom);
      demoHint.textContent = "Tuned #" + num;
    }
    buffer = "";
    demoDigits.textContent = "_";
  }

  document.querySelectorAll(".mini-grid button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const digit = btn.getAttribute("data-digit");
      const action = btn.getAttribute("data-action");
      if (digit !== null) {
        if (buffer.length >= 4) buffer = "";
        buffer += digit;
        demoDigits.textContent = formatDigits(buffer);
        demoHint.textContent = "Tuning in 1.2s...";
        clearTimeout(autoTuneTimer);
        autoTuneTimer = setTimeout(() => {
          const parsed = parseInt(buffer, 10);
          if (!Number.isNaN(parsed) && parsed > 0) {
            tuneByInput(parsed);
          } else {
            buffer = "";
            demoDigits.textContent = "_";
            demoHint.textContent = "Click digits to surf";
          }
        }, 1200);
      } else if (action === "prev") {
        clearTimeout(autoTuneTimer);
        buffer = "";
        demoDigits.textContent = "_";
        activeIdx = (activeIdx - 1 + sampleChannels.length) % sampleChannels.length;
        renderChannel(sampleChannels[activeIdx]);
        demoHint.textContent = "Previous channel";
      } else if (action === "next") {
        clearTimeout(autoTuneTimer);
        buffer = "";
        demoDigits.textContent = "_";
        activeIdx = (activeIdx + 1) % sampleChannels.length;
        renderChannel(sampleChannels[activeIdx]);
        demoHint.textContent = "Next channel";
      }
    });
  });

  if (modeBtn) {
    modeBtn.addEventListener("click", () => {
      mode = mode === "tv" ? "mobile" : "tv";
      modeBtn.textContent = mode === "tv" ? "Mode: TV Remote" : "Mode: Mobile Touch";
      demoHint.textContent = mode === "tv" ? "D-Pad + Remote digits" : "Landscape touch HUD";
    });
  }

  // Install tabs
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabPanels = document.querySelectorAll(".tab-panel");
  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("aria-controls");
      tabBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      tabPanels.forEach((p) => {
        p.classList.remove("active");
        p.hidden = true;
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      const panel = document.getElementById(targetId);
      if (panel) {
        panel.classList.add("active");
        panel.hidden = false;
      }
    });
  });

  // Copy buttons
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const targetId = btn.getAttribute("data-copy-target");
      const el = targetId ? document.getElementById(targetId) : null;
      if (!el) return;
      const text = el.textContent.trim();
      try {
        await navigator.clipboard.writeText(text);
        showToast("Copied to clipboard");
      } catch (_err) {
        showToast("Copy failed — select and copy manually");
      }
    });
  });

  const dlBtn = document.getElementById("primaryDownloadBtn");
  if (dlBtn) {
    dlBtn.addEventListener("click", () => {
      showToast("Starting download: ClassicTV-v1.0.11.apk");
    });
  }

  ["playlistFileBtn", "secondaryPlaylistBtn"].forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) {
      btn.addEventListener("click", () => {
        showToast("Starting download: ClassicTV-Playlist.ctvp");
      });
    }
  });
})();
