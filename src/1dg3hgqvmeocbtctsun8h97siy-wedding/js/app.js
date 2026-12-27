(function () {
  "use strict";
  const W = window.WEDDING;
  const doc = document;
  const $ = (s, r) => (r || doc).querySelector(s);
  const $$ = (s, r) => Array.from((r || doc).querySelectorAll(s));
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  doc.documentElement.classList.add("js");

  /* ---------- date helpers (all in the wedding timezone) ---------- */
  const tz = W.timezone;
  const fmt = (opts, locale) =>
    new Intl.DateTimeFormat(
      locale || "en-GB",
      Object.assign({ timeZone: tz }, opts)
    );
  const dateLong = (d) =>
    fmt({ day: "numeric", month: "long", year: "numeric" }).format(d);
  const weekday = (d) => fmt({ weekday: "long" }).format(d);
  const timeStr = (d) =>
    fmt({ hour: "numeric", minute: "2-digit", hour12: true }, "en-US")
      .format(d)
      .toUpperCase();
  const tzName = (d) =>
    (
      fmt({ timeZoneName: "short" }, "en-IN")
        .formatToParts(d)
        .find((p) => p.type === "timeZoneName") || {}
    ).value || "";
  const main = new Date(W.dateTime);

  /* ---------- text bindings ---------- */
  const binds = {
    "groom.full": W.groom.full,
    "groom.first": W.groom.first,
    "groom.initial": W.groom.initial,
    "bride.full": W.bride.full,
    "bride.first": W.bride.first,
    "bride.initial": W.bride.initial,
    "date.long": dateLong(main),
    "date.dayTime": `${weekday(main)} \u00b7 ${timeStr(main)}`,
    "date.zoneLine": `${dateLong(main)} \u00b7 ${timeStr(main)} ${tzName(main)}`,
    "venue.name": W.venue.name,
    "venue.address": W.venue.address,
    "venue.cityState": `${W.venue.city}, ${W.venue.state}`,
    "venue.country": W.venue.country,
    "families.groom": W.families.groom,
    "families.bride": W.families.bride,
  };
  $$("[data-bind]").forEach((el) => {
    const v = binds[el.dataset.bind];
    if (v != null) el.textContent = v;
  });
  doc.title = `${W.groom.first} & ${W.bride.first} | Wedding Invitation`;
  if (W.isTentative) $("#tentativeNote").hidden = false;

  /* ---------- illustrations ---------- */
  Art.mount();
  const heroMono = $("[data-reveal-mono]");
  if (heroMono && !reduceMotion) heroMono.classList.add("is-pending");

  /* ---------- Google Calendar / Maps ---------- */
  const stamp = (d) =>
    d
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
  function gcal(title, start, end, details, location) {
    const p = new URLSearchParams({
      action: "TEMPLATE",
      text: title,
      dates: `${stamp(start)}/${stamp(end)}`,
      details,
      location,
      ctz: tz,
    });
    return "https://calendar.google.com/calendar/render?" + p.toString();
  }
  const venueLine = `${W.venue.name}, ${W.venue.address}, ${W.venue.city}`;
  const mainEnd = W.endDateTime
    ? new Date(W.endDateTime)
    : new Date(main.getTime() + 4 * 3600e3);
  $("#addCalendar").href = gcal(
    `Wedding of ${W.groom.first} & ${W.bride.first}`,
    main,
    mainEnd,
    "With the blessings of our families, we joyfully invite you to celebrate the beginning of our forever.",
    venueLine
  );
  const mapQ = encodeURIComponent(W.venue.mapsQuery);
  $("#directions").href =
    "https://www.google.com/maps/dir/?api=1&destination=" + mapQ;
  $("#mapFrame").src =
    "https://www.google.com/maps?q=" + mapQ + "&output=embed";
  if (W.venue.photo) {
    const img = new Image();
    img.alt = W.venue.name;
    img.onload = () => {
      const box = $("#venueArt");
      box.innerHTML = "";
      box.appendChild(img);
    };
    img.src = W.venue.photo;
  }

  /* ---------- placeholders for missing photos ---------- */
  function placeholder(text) {
    const d = doc.createElement("div");
    d.className = "ph";
    d.innerHTML = `<div class="monogram">${Art.render("monogram", d)}</div><span>${text || "Photograph coming soon"}</span>`;
    return d;
  }
  function photo(src, alt, lazy) {
    const img = new Image();
    img.alt = alt || "";
    img.decoding = "async";
    if (lazy) img.loading = "lazy";
    img.addEventListener("error", () => img.replaceWith(placeholder()), {
      once: true,
    });
    img.src = src;
    return img;
  }

  /* ---------- opening ---------- */
  const opening = $("#opening");
  function openInvitation() {
    doc.body.classList.remove("is-locked");
    window.scrollTo(0, 0);
    opening.classList.add("is-leaving");
    setTimeout(() => {
      opening.hidden = true;
      $("#main").setAttribute("tabindex", "-1");
    }, 1300);
  }
  $("#openInvitation").addEventListener("click", openInvitation);

  /* ---------- nav ---------- */
  const navToggle = $("#navToggle");
  const navLinks = $("#navLinks");
  navToggle.addEventListener("click", () => {
    const open = navToggle.getAttribute("aria-expanded") !== "true";
    navToggle.setAttribute("aria-expanded", String(open));
    navLinks.classList.toggle("is-open", open);
  });
  navLinks.addEventListener("click", (e) => {
    if (e.target.closest("a")) {
      navToggle.setAttribute("aria-expanded", "false");
      navLinks.classList.remove("is-open");
    }
  });

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("is-in");
          en.target.classList.remove("is-pending");
          io.unobserve(en.target);
        }
      }),
    { threshold: 0.12 }
  );
  $$(".reveal").forEach((el) => io.observe(el));
  if (heroMono) io.observe(heroMono);

  /* ---------- pre-wedding album ---------- */
  (function album() {
    const photos = W.preWeddingPhotos;
    const frame = $("#albumFrame");
    const thumbs = $("#albumThumbs");
    const cap = $("#albumCaption");
    const count = $("#albumCount");
    let i = 0;
    const slides = photos.map((p, n) => {
      const s = doc.createElement("div");
      s.className = "album__slide";
      s.setAttribute("role", "group");
      s.setAttribute("aria-roledescription", "slide");
      s.appendChild(photo(p.src, p.alt, n > 0));
      frame.appendChild(s);
      const t = doc.createElement("button");
      t.type = "button";
      t.className = "thumb";
      t.setAttribute("role", "tab");
      t.setAttribute("aria-label", `Photograph ${n + 1}`);
      t.appendChild(photo(p.src, "", true));
      t.addEventListener("click", () => show(n));
      thumbs.appendChild(t);
      return s;
    });
    function show(n) {
      i = (n + photos.length) % photos.length;
      slides.forEach((s, k) => {
        s.classList.toggle("is-active", k === i);
        s.setAttribute("aria-hidden", String(k !== i));
      });
      $$(".thumb", thumbs).forEach((t, k) =>
        t.setAttribute("aria-selected", String(k === i))
      );
      cap.textContent = photos[i].caption || "";
      count.textContent = `${i + 1} / ${photos.length}`;
    }
    $("#albumPrev").addEventListener("click", () => show(i - 1));
    $("#albumNext").addEventListener("click", () => show(i + 1));
    $("#album").addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") show(i - 1);
      if (e.key === "ArrowRight") show(i + 1);
    });
    let x0 = null;
    frame.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), {
      passive: true,
    });
    frame.addEventListener("touchend", (e) => {
      if (x0 == null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1));
      x0 = null;
    });
    show(0);
  })();

  /* ---------- petals on invitation ---------- */
  (function petals() {
    if (reduceMotion) return;
    const host = doc.createElement("div");
    host.className = "petals";
    host.setAttribute("aria-hidden", "true");
    const sec = $("#invitation");
    sec.appendChild(host);
    const n = window.innerWidth < 700 ? 9 : 16;
    const h = sec.offsetHeight || 900;
    for (let k = 0; k < n; k++) {
      const p = doc.createElement("span");
      p.className = "petal";
      p.innerHTML = Art.render("petal", p);
      p.style.left = Math.random() * 100 + "%";
      p.style.setProperty("--s", 12 + Math.random() * 12 + "px");
      p.style.setProperty("--d", 13 + Math.random() * 12 + "s");
      p.style.setProperty("--sw", 3 + Math.random() * 3 + "s");
      p.style.setProperty("--delay", -Math.random() * 20 + "s");
      p.style.setProperty("--h", h + 60 + "px");
      p.style.setProperty(
        "--r",
        (Math.random() > 0.5 ? 1 : -1) * (240 + Math.random() * 300) + "deg"
      );
      host.appendChild(p);
    }
  })();

  /* ---------- celebrations ---------- */
  (function events() {
    const tabs = $("#eventTabs");
    const panels = $("#eventPanels");
    const list = W.events;
    list.forEach((ev, n) => {
      const d = new Date(ev.dateTime);
      const end = new Date(d.getTime() + 3 * 3600e3);
      const tab = doc.createElement("button");
      tab.type = "button";
      tab.className = "tab";
      tab.id = `tab-${ev.id}`;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", `panel-${ev.id}`);
      tab.textContent = ev.name;
      tabs.appendChild(tab);

      const panel = doc.createElement("article");
      panel.className = "panel" + (ev.featured ? " panel--featured" : "");
      panel.id = `panel-${ev.id}`;
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tab.id);
      panel.hidden = true;
      const cal = gcal(
        `${ev.name}: ${W.groom.first} & ${W.bride.first}`,
        d,
        end,
        ev.description,
        `${ev.venue}`
      );
      panel.innerHTML = `
        <div class="panel__art" data-art="event" data-event="${ev.art}"></div>
        <h3 class="panel__name">${ev.name}</h3>
        <p class="panel__sub">${ev.subtitle || ""}</p>
        <div class="divider" data-art="divider"></div>
        <div class="panel__meta">
          <p class="panel__date">${dateLong(d)}</p>
          <p class="label">${weekday(d)} &middot; ${timeStr(d)}</p>
          <p class="label">${ev.venue}</p>
        </div>
        <p class="panel__desc">${ev.description}</p>
        <a class="btn btn--ghost" href="${cal}" target="_blank" rel="noopener">Add to Google Calendar</a>`;
      panels.appendChild(panel);
      Art.mount(panel);
      tab.addEventListener("click", () => select(n, true));
      tab.addEventListener("keydown", (e) => {
        const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (dir) {
          e.preventDefault();
          select((n + dir + list.length) % list.length, true);
        }
      });
    });
    function select(n, focus) {
      list.forEach((ev, k) => {
        const on = k === n;
        const tab = $(`#tab-${ev.id}`);
        tab.setAttribute("aria-selected", String(on));
        tab.tabIndex = on ? 0 : -1;
        $(`#panel-${ev.id}`).hidden = !on;
        if (on) {
          tabs.scrollTo({
            left: tab.offsetLeft - (tabs.clientWidth - tab.offsetWidth) / 2,
            behavior: reduceMotion ? "auto" : "smooth",
          });
          if (focus) tab.focus({ preventScroll: true });
        }
      });
    }
    select(list.length - 1);
  })();

  /* ---------- countdown ---------- */
  (function countdown() {
    const grid = $("#countdownGrid");
    const over = $("#countdownOver");
    const nums = {};
    $$("[data-unit]", grid).forEach((el) => (nums[el.dataset.unit] = el));
    const pad = (n) => String(n).padStart(2, "0");
    function set(el, v) {
      if (el.textContent !== v) {
        el.textContent = v;
        if (!reduceMotion) {
          el.classList.remove("tick");
          void el.offsetWidth;
          el.classList.add("tick");
        }
      }
    }
    function update() {
      let diff = main.getTime() - Date.now();
      if (diff <= 0) {
        grid.hidden = true;
        over.hidden = false;
        return false;
      }
      const s = Math.floor(diff / 1000);
      set(nums.days, pad(Math.floor(s / 86400)));
      set(nums.hours, pad(Math.floor((s % 86400) / 3600)));
      set(nums.minutes, pad(Math.floor((s % 3600) / 60)));
      set(nums.seconds, pad(s % 60));
      return true;
    }
    if (update()) {
      const t = setInterval(() => {
        if (!update()) clearInterval(t);
      }, 1000);
    }
  })();

  /* ---------- guest wishes ---------- */
  (function wishes() {
    const form = $("#wishForm");
    const status = $("#wishStatus");
    const btn = $("#wishSubmit");
    const cfg = W.wishes;
    const say = (msg, cls) => {
      status.textContent = msg;
      status.className = "status " + (cls || "");
    };
    if (!cfg.endpoint) {
      btn.disabled = true;
      say(
        "Guest wishes require configuration. Set wishes.endpoint in js/config.js.",
        "is-warn"
      );
      return;
    }
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = form.name.value.trim();
      const message = form.message.value.trim();
      $("#wishNameErr").textContent = name ? "" : "Please enter your name.";
      $("#wishMsgErr").textContent =
        message.length >= 3 ? "" : "Please write a short message.";
      if (!name || message.length < 3) return;
      if (form.botcheck.value)
        return say("Thank you for your wishes.", "is-ok");
      btn.disabled = true;
      say("Sending your wishes...");
      try {
        const body = { name, message };
        if (cfg.web3formsAccessKey) body.access_key = cfg.web3formsAccessKey;
        const res = await fetch(cfg.endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error("bad status");
        form.reset();
        say(
          "Thank you. Your wishes have been delivered to the couple.",
          "is-ok"
        );
      } catch (_) {
        say(
          "Sorry, your wishes could not be sent. Please try again.",
          "is-err"
        );
      } finally {
        btn.disabled = false;
      }
    });
  })();

  /* ---------- guest photo upload + album ---------- */
  (function uploads() {
    const cfg = W.upload;
    const input = $("#photoInput");
    const drop = $("#drop");
    const previews = $("#previews");
    const btn = $("#uploadBtn");
    const status = $("#uploadStatus");
    const grid = $("#albumGrid");
    const albumStatus = $("#albumStatus");
    const configured = Boolean(cfg.cloudName && cfg.uploadPreset);
    let queue = [];
    const say = (msg, cls) => {
      status.textContent = msg;
      status.className = "status " + (cls || "");
    };
    const maxBytes = cfg.maxFileSizeMB * 1024 * 1024;

    async function loadAlbum() {
      grid.innerHTML = "";
      if (!configured) {
        albumStatus.textContent =
          "The shared album appears here once photo storage is configured.";
        albumStatus.className = "status is-warn";
        return;
      }
      try {
        const res = await fetch(
          `https://res.cloudinary.com/${cfg.cloudName}/image/list/${cfg.tag}.json`,
          { cache: "no-store" }
        );
        if (!res.ok) throw new Error("list");
        const data = await res.json();
        const items = (data.resources || []).sort(
          (a, b) => b.version - a.version
        );
        if (!items.length) {
          albumStatus.textContent =
            "No photographs yet. Be the first to share a moment.";
          albumStatus.className = "status";
          return;
        }
        albumStatus.textContent = "";
        items.forEach((r) => {
          const fig = doc.createElement("figure");
          const base = `https://res.cloudinary.com/${cfg.cloudName}/image/upload`;
          fig.appendChild(
            photo(
              `${base}/f_auto,q_auto,w_600/v${r.version}/${r.public_id}.${r.format}`,
              "Photograph shared by a guest",
              true
            )
          );
          grid.appendChild(fig);
        });
      } catch (_) {
        albumStatus.textContent = "The album could not be loaded right now.";
        albumStatus.className = "status is-err";
      }
    }

    function renderQueue() {
      previews.innerHTML = "";
      queue.forEach((q, n) => {
        const d = doc.createElement("div");
        d.className = "preview" + (q.done ? " is-done" : "");
        const img = new Image();
        img.alt = "Selected photograph preview";
        img.src = q.url;
        const x = doc.createElement("button");
        x.type = "button";
        x.setAttribute("aria-label", "Remove photograph");
        x.textContent = "\u00d7";
        x.addEventListener("click", () => {
          URL.revokeObjectURL(q.url);
          queue.splice(n, 1);
          renderQueue();
        });
        d.append(img, x);
        previews.appendChild(d);
      });
      btn.disabled = !configured || !queue.length;
    }

    function addFiles(files) {
      const problems = [];
      Array.from(files).forEach((f) => {
        if (!cfg.allowedTypes.includes(f.type))
          return problems.push(`${f.name}: only JPG, PNG or WebP`);
        if (f.size > maxBytes)
          return problems.push(
            `${f.name}: larger than ${cfg.maxFileSizeMB} MB`
          );
        if (queue.length >= 10)
          return problems.push("Up to 10 photographs at a time");
        queue.push({ file: f, url: URL.createObjectURL(f), done: false });
      });
      renderQueue();
      say(
        problems.length ? problems.join(". ") + "." : "",
        problems.length ? "is-err" : ""
      );
    }

    if (!configured) {
      input.disabled = true;
      drop.style.opacity = ".6";
      drop.style.cursor = "not-allowed";
      $("#dropHint").textContent = "Photo upload requires configuration";
      say(
        "Set upload.cloudName and upload.uploadPreset in js/config.js to enable uploads.",
        "is-warn"
      );
    } else {
      $("#dropHint").textContent =
        `JPG, PNG or WebP, up to ${cfg.maxFileSizeMB} MB each`;
      input.addEventListener("change", () => {
        addFiles(input.files);
        input.value = "";
      });
      ["dragenter", "dragover"].forEach((ev) =>
        drop.addEventListener(ev, (e) => {
          e.preventDefault();
          drop.classList.add("is-over");
        })
      );
      ["dragleave", "drop"].forEach((ev) =>
        drop.addEventListener(ev, (e) => {
          e.preventDefault();
          drop.classList.remove("is-over");
        })
      );
      drop.addEventListener("drop", (e) => addFiles(e.dataTransfer.files));
    }

    $("#uploadForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!configured || !queue.length) return;
      btn.disabled = true;
      let ok = 0;
      for (let n = 0; n < queue.length; n++) {
        const q = queue[n];
        if (q.done) continue;
        say(`Uploading ${n + 1} of ${queue.length}...`);
        const fd = new FormData();
        fd.append("file", q.file);
        fd.append("upload_preset", cfg.uploadPreset);
        fd.append("tags", cfg.tag);
        try {
          const res = await fetch(
            `https://api.cloudinary.com/v1_1/${cfg.cloudName}/image/upload`,
            { method: "POST", body: fd }
          );
          if (!res.ok) throw new Error("upload");
          q.done = true;
          ok++;
        } catch (_) {
          /* keep in queue so the guest can retry */
        }
      }
      renderQueue();
      const left = queue.filter((q) => !q.done).length;
      if (!left) {
        say(
          `Thank you. ${ok} photograph${ok === 1 ? "" : "s"} added to the album.`,
          "is-ok"
        );
        setTimeout(() => {
          queue.forEach((q) => URL.revokeObjectURL(q.url));
          queue = [];
          renderQueue();
          loadAlbum();
        }, 1400);
      } else {
        say(
          `${left} photograph${left === 1 ? "" : "s"} could not be uploaded. Please try again.`,
          "is-err"
        );
        btn.disabled = false;
      }
    });

    renderQueue();
    loadAlbum();
  })();

  /* ---------- finale ---------- */
  (function finale() {
    const fig = $("#finalePhoto");
    fig.appendChild(photo(W.closingPhoto.src, W.closingPhoto.alt, true));
    const c = W.contact;
    const bits = [c.name, c.phone, c.email].filter(Boolean);
    if (bits.length) {
      const line = $("#contactLine");
      line.textContent = bits.join(" \u00b7 ");
      line.hidden = false;
    }
    const url = () => location.href.split("#")[0];
    const status = $("#shareStatus");
    const say = (m) => {
      status.textContent = m;
      status.className = "status is-ok";
    };
    async function copy() {
      try {
        await navigator.clipboard.writeText(url());
      } catch (_) {
        const t = doc.createElement("textarea");
        t.value = url();
        doc.body.appendChild(t);
        t.select();
        doc.execCommand("copy");
        t.remove();
      }
      say("Invitation link copied.");
    }
    $("#copyBtn").addEventListener("click", copy);
    $("#shareBtn").addEventListener("click", async () => {
      if (navigator.share) {
        try {
          await navigator.share({
            title: `${W.groom.first} & ${W.bride.first} | Wedding Invitation`,
            text: "You are warmly invited to our wedding.",
            url: url(),
          });
        } catch (_) {
          /* user cancelled */
        }
      } else {
        copy();
      }
    });
  })();
})();
