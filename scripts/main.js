/**
 * Main interactive controller for all chapters of the experience.
 */
(function () {
  const cfg = window.LOVE_CONFIG || {};
  const recipient = (cfg.recipientName || "").trim();
  const sender = (cfg.senderName || "").trim();

  function el(id) {
    return document.getElementById(id);
  }

  function formatDisplayDate() {
    if (cfg.specialDate && cfg.specialDate.trim()) {
      return cfg.specialDate.trim();
    }
    return new Date().toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  }

  /* ------------------------------------------------------------------------
     ACT 0: Wax-Sealed Envelope & Audio Toggle
     ------------------------------------------------------------------------ */
  function initAudioControls() {
    const audioBtn = el("audio-toggle-btn");
    const audioLabel = el("audio-toggle-label");
    if (!audioBtn || !window.LoveAudio) return;

    window.LoveAudio.onChange((playing) => {
      audioBtn.classList.toggle("is-playing", playing);
      audioBtn.setAttribute("aria-pressed", String(playing));
      if (audioLabel) {
        audioLabel.textContent = playing ? "Music · On" : "Play Music";
      }
    });
  }

  function initEnvelope() {
    const curtain = el("envelope-curtain");
    const sealBtn = el("wax-seal-btn");
    const storyShell = el("story-shell");
    const chapterRail = el("chapter-rail");

    const envCfg = cfg.envelope || {};
    const toTarget = recipient || envCfg.fallbackRecipient || "someone unforgettable";

    if (el("envelope-to")) {
      el("envelope-to").textContent = `${envCfg.toPrefix || "For"} ${toTarget}`;
    }
    if (el("envelope-sub")) {
      el("envelope-sub").textContent = envCfg.subtitle || "A quiet little universe, written just for you";
    }
    if (el("wax-seal-monogram")) {
      el("wax-seal-monogram").textContent = envCfg.sealMonogram || "♥";
    }
    if (el("envelope-hint")) {
      el("envelope-hint").textContent = envCfg.tapHint || "Tap the wax seal to break it open";
    }
    if (el("envelope-peek-name")) {
      el("envelope-peek-name").textContent = recipient ? `Dearest ${recipient}` : "Just for you";
    }

    if (!curtain || !sealBtn) return;

    let opened = false;
    sealBtn.addEventListener("click", () => {
      if (opened) return;
      opened = true;

      const rect = sealBtn.getBoundingClientRect();
      if (window.LoveCanvases) {
        window.LoveCanvases.spawnMotes(rect.left + rect.width / 2, rect.top + rect.height / 2, 26);
      }
      if (window.LoveAudio) {
        window.LoveAudio.playSealChime();
        if (!cfg.music || cfg.music.enabled !== false) {
          window.setTimeout(() => window.LoveAudio.start(), 380);
        }
      }

      curtain.classList.add("is-opening");
      window.setTimeout(() => {
        curtain.classList.add("is-dismissed");
        document.body.classList.remove("envelope-locked");
        if (storyShell) storyShell.classList.add("is-revealed");
        if (chapterRail) chapterRail.classList.add("is-visible");
      }, 1150);
    });
  }

  /* ------------------------------------------------------------------------
     ACT I: Hero Sanctuary & Chapter Rail
     ------------------------------------------------------------------------ */
  function initHero() {
    const hero = cfg.hero || {};
    if (el("hero-eyebrow")) {
      el("hero-eyebrow").textContent = recipient
        ? `Chapter I · Made for ${recipient}`
        : hero.eyebrow || "Chapter I · Written in Starlight";
    }
    if (el("hero-headline")) {
      el("hero-headline").textContent =
        hero.headline || "Every ordinary moment turns into my favorite memory with you.";
    }
    if (el("hero-subtitle")) {
      el("hero-subtitle").textContent = hero.subtitle || "";
    }
    if (el("hero-scroll-text")) {
      el("hero-scroll-text").textContent = hero.scrollPrompt || "Scroll gently through our story";
    }
  }

  function initScrollAndRail() {
    const revealItems = document.querySelectorAll(".reveal-up");
    const railDots = Array.from(document.querySelectorAll(".rail-dot"));
    const chapters = Array.from(document.querySelectorAll("[data-chapter]"));

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    revealItems.forEach((item) => revealObserver.observe(item));

    const railObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            railDots.forEach((dot) => {
              dot.classList.toggle("is-active", dot.getAttribute("data-target") === id);
            });
          }
        });
      },
      { threshold: 0.42 }
    );
    chapters.forEach((ch) => railObserver.observe(ch));

    railDots.forEach((dot) => {
      dot.addEventListener("click", () => {
        const target = document.getElementById(dot.getAttribute("data-target"));
        if (target) {
          target.scrollIntoView({ behavior: "smooth" });
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     ACT II: Interactive Constellation Map
     ------------------------------------------------------------------------ */
  function initConstellation() {
    const con = cfg.constellation || {};
    const stars = Array.isArray(con.stars) ? con.stars : [];
    const edges = Array.isArray(con.edges) ? con.edges : [];

    if (el("constellation-eyebrow")) el("constellation-eyebrow").textContent = con.eyebrow || "";
    if (el("constellation-title")) el("constellation-title").textContent = con.title || "";
    if (el("constellation-subtitle")) el("constellation-subtitle").textContent = con.subtitle || "";
    if (el("constellation-complete-title")) el("constellation-complete-title").textContent = con.completionTitle || "";
    if (el("constellation-complete-msg")) el("constellation-complete-msg").textContent = con.completionMessage || "";

    const svg = el("constellation-svg");
    if (!svg || stars.length === 0) return;

    const svgNs = "http://www.w3.org/2000/svg";
    const edgeEls = [];
    const starEls = [];
    const discovered = new Set([0]);
    let activeIdx = 0;

    // Background decorative micro-stars inside constellation panel
    for (let i = 0; i < 38; i += 1) {
      const dot = document.createElementNS(svgNs, "circle");
      dot.setAttribute("cx", String((i * 173 + 40) % 760 + 20));
      dot.setAttribute("cy", String((i * 227 + 30) % 460 + 20));
      dot.setAttribute("r", i % 3 === 0 ? "1.6" : "1");
      dot.setAttribute("fill", "#fff6ea");
      dot.setAttribute("opacity", String(0.18 + (i % 5) * 0.08));
      svg.appendChild(dot);
    }

    // Draw connecting edges
    edges.forEach(([a, b]) => {
      const sA = stars[a];
      const sB = stars[b];
      if (!sA || !sB) return;
      const line = document.createElementNS(svgNs, "line");
      line.setAttribute("x1", String(sA.x));
      line.setAttribute("y1", String(sA.y));
      line.setAttribute("x2", String(sB.x));
      line.setAttribute("y2", String(sB.y));
      line.setAttribute("class", "constellation-edge");
      svg.appendChild(line);
      edgeEls.push({ el: line, a, b });
    });

    // Draw interactive star nodes
    stars.forEach((star, idx) => {
      const g = document.createElementNS(svgNs, "g");
      g.setAttribute("class", "star-node");
      g.setAttribute("tabindex", "0");
      g.setAttribute("role", "button");
      g.setAttribute("aria-label", `${star.label}: ${star.title}`);

      const halo = document.createElementNS(svgNs, "circle");
      halo.setAttribute("cx", String(star.x));
      halo.setAttribute("cy", String(star.y));
      halo.setAttribute("r", "18");
      halo.setAttribute("class", "star-halo");

      const ring = document.createElementNS(svgNs, "circle");
      ring.setAttribute("cx", String(star.x));
      ring.setAttribute("cy", String(star.y));
      ring.setAttribute("r", "13");
      ring.setAttribute("class", "star-ring");

      const core = document.createElementNS(svgNs, "path");
      core.setAttribute(
        "d",
        `M ${star.x} ${star.y - 9} L ${star.x + 2.4} ${star.y - 2.4} L ${star.x + 9} ${star.y} L ${star.x + 2.4} ${star.y + 2.4} L ${star.x} ${star.y + 9} L ${star.x - 2.4} ${star.y + 2.4} L ${star.x - 9} ${star.y} L ${star.x - 2.4} ${star.y - 2.4} Z`
      );
      core.setAttribute("class", "star-core");

      const label = document.createElementNS(svgNs, "text");
      let labelX = star.x;
      let labelY = star.y - 22;
      if (star.y > 350 || (star.x === 400 && star.y < 200)) {
        labelY = star.y + 30;
      } else if (star.x < 220) {
        labelX = star.x - 16;
        labelY = star.y + 30;
      } else if (star.x > 580) {
        labelX = star.x + 16;
        labelY = star.y + 30;
      }
      label.setAttribute("x", String(labelX));
      label.setAttribute("y", String(labelY));
      label.setAttribute("class", "star-label");
      label.textContent = star.label;

      g.appendChild(halo);
      g.appendChild(ring);
      g.appendChild(core);
      g.appendChild(label);

      const activate = (playSound) => selectStar(idx, playSound);
      g.addEventListener("click", () => activate(true));
      g.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          activate(true);
        }
      });

      svg.appendChild(g);
      starEls.push(g);
    });

    function selectStar(index, playSound) {
      activeIdx = index;
      discovered.add(index);
      const star = stars[index];

      if (playSound && window.LoveAudio) {
        window.LoveAudio.playStarChime(index);
      }

      starEls.forEach((node, i) => {
        node.classList.toggle("is-active", i === index);
        node.classList.toggle("is-discovered", discovered.has(i));
      });

      edgeEls.forEach(({ el: edgeEl, a, b }) => {
        edgeEl.classList.toggle("is-lit", discovered.has(a) && discovered.has(b));
      });

      if (el("star-detail-tag")) el("star-detail-tag").textContent = star.tag || "";
      if (el("star-detail-title")) el("star-detail-title").textContent = star.title || "";
      if (el("star-detail-note")) el("star-detail-note").textContent = star.note || "";
      if (el("constellation-count")) {
        el("constellation-count").textContent = `${discovered.size} of ${stars.length} stars lit`;
      }
      if (el("constellation-unlocked") && discovered.size === stars.length) {
        el("constellation-unlocked").classList.add("is-visible");
      }
    }

    if (el("star-prev-btn")) {
      el("star-prev-btn").addEventListener("click", () => {
        selectStar((activeIdx - 1 + stars.length) % stars.length, true);
      });
    }
    if (el("star-next-btn")) {
      el("star-next-btn").addEventListener("click", () => {
        selectStar((activeIdx + 1) % stars.length, true);
      });
    }

    selectStar(0, false);
  }

  /* ------------------------------------------------------------------------
     ACT III: Polaroid Memory Gallery & Lightbox
     ------------------------------------------------------------------------ */
  function initGallery() {
    const gal = cfg.gallery || {};
    const items = Array.isArray(gal.items) ? gal.items : [];

    if (el("gallery-eyebrow")) el("gallery-eyebrow").textContent = gal.eyebrow || "";
    if (el("gallery-title")) el("gallery-title").textContent = gal.title || "";
    if (el("gallery-subtitle")) el("gallery-subtitle").textContent = gal.subtitle || "";

    const grid = el("polaroid-grid");
    const backdrop = el("lightbox-backdrop");
    if (!grid) return;

    function openLightbox(item) {
      if (!backdrop) return;
      el("lightbox-img").src = item.image;
      el("lightbox-img").alt = item.caption || "Memory snapshot";
      el("lightbox-date").textContent = item.dateLabel || "";
      el("lightbox-title").textContent = item.caption || "";
      el("lightbox-story").textContent = item.story || "";
      backdrop.classList.add("is-open");
      backdrop.setAttribute("aria-hidden", "false");
    }

    function closeLightbox() {
      if (!backdrop) return;
      backdrop.classList.remove("is-open");
      backdrop.setAttribute("aria-hidden", "true");
    }

    items.forEach((item) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "polaroid-card";
      card.style.setProperty("--tilt", `${item.tilt || 0}deg`);

      const frame = document.createElement("div");
      frame.className = "polaroid-frame";
      const img = document.createElement("img");
      img.src = item.image;
      img.alt = item.caption || "Romantic keepsake";
      img.loading = "lazy";
      frame.appendChild(img);

      const meta = document.createElement("div");
      meta.className = "polaroid-meta";
      const dateSpan = document.createElement("span");
      dateSpan.className = "polaroid-date";
      dateSpan.textContent = item.dateLabel || "";
      const caption = document.createElement("p");
      caption.className = "polaroid-caption";
      caption.textContent = item.caption || "";
      meta.appendChild(dateSpan);
      meta.appendChild(caption);

      card.appendChild(frame);
      card.appendChild(meta);
      card.addEventListener("click", () => openLightbox(item));
      grid.appendChild(card);
    });

    if (el("lightbox-close")) {
      el("lightbox-close").addEventListener("click", closeLightbox);
    }
    if (backdrop) {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeLightbox();
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && backdrop.classList.contains("is-open")) {
          closeLightbox();
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     ACT IV: 3D Flipping Keepsake Cards
     ------------------------------------------------------------------------ */
  function initReasons() {
    const reasons = cfg.reasons || {};
    const cards = Array.isArray(reasons.cards) ? reasons.cards : [];

    if (el("reasons-eyebrow")) el("reasons-eyebrow").textContent = reasons.eyebrow || "";
    if (el("reasons-title")) el("reasons-title").textContent = reasons.title || "";
    if (el("reasons-subtitle")) el("reasons-subtitle").textContent = reasons.subtitle || "";

    const grid = el("flip-grid");
    const flipAllBtn = el("flip-all-btn");
    if (!grid) return;

    const cardEls = [];
    cards.forEach((c) => {
      const card = document.createElement("div");
      card.className = "flip-card";
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.setAttribute("aria-pressed", "false");

      const inner = document.createElement("div");
      inner.className = "flip-card-inner";

      const front = document.createElement("div");
      front.className = "flip-face flip-front";
      const emblem = document.createElement("div");
      emblem.className = "flip-emblem";
      emblem.textContent = c.emblem || "✦";
      const h3 = document.createElement("h3");
      h3.textContent = c.frontTitle || "";
      const hint = document.createElement("span");
      hint.textContent = c.frontHint || "Tap to read";
      front.append(emblem, h3, hint);

      const back = document.createElement("div");
      back.className = "flip-face flip-back";
      const backTitle = document.createElement("div");
      backTitle.className = "flip-back-title";
      backTitle.textContent = c.frontTitle || "";
      const p = document.createElement("p");
      p.textContent = c.backMessage || "";
      back.append(backTitle, p);

      inner.append(front, back);
      card.appendChild(inner);

      const toggleFlip = () => {
        const flipped = card.classList.toggle("is-flipped");
        card.setAttribute("aria-pressed", String(flipped));
      };
      card.addEventListener("click", toggleFlip);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleFlip();
        }
      });

      grid.appendChild(card);
      cardEls.push(card);
    });

    if (flipAllBtn) {
      flipAllBtn.addEventListener("click", () => {
        const allFlipped = cardEls.every((c) => c.classList.contains("is-flipped"));
        cardEls.forEach((c, idx) => {
          window.setTimeout(() => {
            c.classList.toggle("is-flipped", !allFlipped);
            c.setAttribute("aria-pressed", String(!allFlipped));
          }, idx * 70);
        });
        flipAllBtn.textContent = allFlipped ? "Turn All Cards Over ✨" : "Close All Cards";
      });
    }
  }

  /* ------------------------------------------------------------------------
     ACT V: Glowing Wish Lanterns Sky
     ------------------------------------------------------------------------ */
  function initLanterns() {
    const lan = cfg.lanterns || {};
    const wishes = Array.isArray(lan.wishes) && lan.wishes.length > 0 ? lan.wishes : ["Always choosing you ♥"];

    if (el("lanterns-eyebrow")) el("lanterns-eyebrow").textContent = lan.eyebrow || "";
    if (el("lanterns-title")) el("lanterns-title").textContent = lan.title || "";
    if (el("lanterns-subtitle")) el("lanterns-subtitle").textContent = lan.subtitle || "";
    if (el("launch-lantern-btn")) el("launch-lantern-btn").textContent = lan.buttonText || "Release a Wish Lantern";

    const stage = el("lantern-stage");
    const counter = el("lantern-counter");
    const btn = el("launch-lantern-btn");
    if (!stage) return;

    let count = 0;

    function launchLantern(xPercent) {
      const lantern = document.createElement("div");
      lantern.className = "floating-lantern";
      const safeX = Math.min(86, Math.max(14, xPercent));
      lantern.style.left = `${safeX}%`;
      lantern.style.setProperty("--dur", `${8.5 + Math.random() * 3.5}s`);

      const body = document.createElement("div");
      body.className = "lantern-body";
      const pill = document.createElement("div");
      pill.className = "lantern-wish-pill";
      pill.textContent = wishes[count % wishes.length];

      lantern.append(body, pill);
      stage.appendChild(lantern);

      count += 1;
      if (counter) {
        counter.textContent = `${count} wish ${count === 1 ? "lantern" : "lanterns"} glowing in the sky`;
      }
      if (window.LoveAudio) {
        window.LoveAudio.playStarChime(count);
      }

      window.setTimeout(() => lantern.remove(), 12500);
    }

    if (btn) {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        launchLantern(18 + Math.random() * 64);
      });
    }

    stage.addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      const rect = stage.getBoundingClientRect();
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      launchLantern(pct);
    });
  }

  /* ------------------------------------------------------------------------
     ACT VI: Handwritten Love Letter
     ------------------------------------------------------------------------ */
  function initLetter() {
    const letCfg = cfg.letter || {};
    if (el("letter-eyebrow")) el("letter-eyebrow").textContent = letCfg.eyebrow || "";

    if (el("letter-salutation")) {
      el("letter-salutation").textContent = recipient
        ? `${letCfg.salutationPrefix || "My dearest"} ${recipient},`
        : letCfg.fallbackSalutation || "To the girl reading this,";
    }

    const bodyEl = el("letter-body");
    if (bodyEl) {
      bodyEl.innerHTML = "";
      (letCfg.paragraphs || []).forEach((text) => {
        const p = document.createElement("p");
        p.textContent = text;
        bodyEl.appendChild(p);
      });
    }

    if (el("letter-closing")) el("letter-closing").textContent = letCfg.closingLine || "";
    if (el("letter-signature")) {
      el("letter-signature").textContent = sender || letCfg.fallbackSignature || "Yours always ♥";
    }
  }

  /* ------------------------------------------------------------------------
     ACT VII: The Big Question & Official Keepsake Finale
     ------------------------------------------------------------------------ */
  function initProposal() {
    const prop = cfg.proposal || {};
    const dateStr = formatDisplayDate();

    if (el("proposal-eyebrow")) el("proposal-eyebrow").textContent = prop.eyebrow || "";
    if (el("proposal-preface")) el("proposal-preface").textContent = prop.preface || "";
    if (el("proposal-question")) {
      el("proposal-question").textContent = recipient
        ? `${recipient}, will you be my girlfriend?`
        : prop.question || "Will you be my girlfriend?";
    }
    if (el("proposal-subtext")) el("proposal-subtext").textContent = prop.subtext || "";
    if (el("yes-btn")) el("yes-btn").textContent = prop.yesButton || "Yes, I'd love to ♥";
    if (el("no-btn")) el("no-btn").textContent = prop.noButton || "Hmm, let me think...";

    const yesBtn = el("yes-btn");
    const noBtn = el("no-btn");
    const bubble = el("no-playful-bubble");
    const askView = el("proposal-ask-view");
    const acceptedView = el("accepted-view");

    const lines = Array.isArray(prop.noPlayfulLines) ? prop.noPlayfulLines : [];
    let noCount = 0;

    function dodgeNoButton() {
      if (!noBtn) return;
      const offsetX = (Math.random() - 0.5) * 140;
      const offsetY = (Math.random() - 0.5) * 44;
      const scale = Math.max(0.76, 1 - noCount * 0.05);
      noBtn.style.transform = `translate(${offsetX.toFixed(0)}px, ${offsetY.toFixed(0)}px) scale(${scale})`;

      if (bubble && lines.length > 0) {
        bubble.textContent = lines[noCount % lines.length];
      }
      noCount += 1;
    }

    if (noBtn) {
      noBtn.addEventListener("mouseenter", dodgeNoButton);
      noBtn.addEventListener("click", (e) => {
        e.preventDefault();
        dodgeNoButton();
      });
    }

    const namesText =
      recipient && sender
        ? `${recipient} & ${sender}`
        : recipient
        ? `${recipient} & Me`
        : "Two Hearts · One Story";

    if (el("accepted-eyebrow")) el("accepted-eyebrow").textContent = prop.acceptedEyebrow || "Chapter One Begins Today";
    if (el("accepted-headline")) el("accepted-headline").textContent = prop.acceptedHeadline || "She Said Yes!";
    if (el("accepted-message")) el("accepted-message").textContent = prop.acceptedMessage || "";
    if (el("keepsake-title")) el("keepsake-title").textContent = prop.keepsakeTitle || "Official Beginning";
    if (el("keepsake-names")) el("keepsake-names").textContent = namesText;
    if (el("keepsake-date")) el("keepsake-date").textContent = dateStr;
    if (el("keepsake-tagline")) el("keepsake-tagline").textContent = prop.keepsakeTagline || "";

    if (yesBtn) {
      yesBtn.addEventListener("click", () => {
        if (askView) askView.classList.add("is-hidden");
        if (acceptedView) acceptedView.classList.add("is-visible");
        if (window.LoveCanvases) window.LoveCanvases.launchCelebration();
        if (window.LoveAudio) window.LoveAudio.playCelebrationChord();
      });
    }

    if (el("replay-fireworks-btn")) {
      el("replay-fireworks-btn").addEventListener("click", () => {
        if (window.LoveCanvases) window.LoveCanvases.launchCelebration();
        if (window.LoveAudio) window.LoveAudio.playCelebrationChord();
      });
    }

    if (el("save-keepsake-btn") && window.LoveKeepsake) {
      el("save-keepsake-btn").addEventListener("click", () => {
        window.LoveKeepsake.downloadKeepsakeCard({
          title: prop.keepsakeTitle || "Official Beginning",
          headline: prop.acceptedHeadline || "She Said Yes!",
          namesLine: namesText,
          dateText: dateStr,
          message: prop.acceptedMessage || "",
          tagline: prop.keepsakeTagline || ""
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     BOOT
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    document.title = recipient
      ? `For ${recipient} — Written in Starlight ♥`
      : "Written in Starlight — Just For You ♥";

    initAudioControls();
    initEnvelope();
    initHero();
    initConstellation();
    initGallery();
    initReasons();
    initLanterns();
    initLetter();
    initProposal();
    initScrollAndRail();
  });
})();
