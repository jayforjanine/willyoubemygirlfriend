/**
 * Interactive Creator Studio controller for personalize.html
 */
(function () {
  const defaultConfig = JSON.parse(JSON.stringify(window.LOVE_CONFIG || {}));
  let draft = JSON.parse(JSON.stringify(defaultConfig));

  try {
    const saved = localStorage.getItem("love_site_preview_config");
    if (saved) {
      draft = Object.assign({}, draft, JSON.parse(saved));
    }
  } catch (err) {
    console.warn("Could not load preview draft:", err);
  }

  function el(id) {
    return document.getElementById(id);
  }

  function setStatus(msg) {
    if (el("studio-status")) el("studio-status").textContent = msg;
  }

  function encodeBase64UrlUtf8(str) {
    const bytes = new TextEncoder().encode(str);
    let binary = "";
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const maxDim = 900;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.84));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function syncFieldsToForm() {
    el("f-recipient").value = draft.recipientName || "";
    el("f-sender").value = draft.senderName || "";
    el("f-theme").value = draft.theme || "twilight-rose";
    el("f-date").value = draft.specialDate || "";
    el("f-hero-headline").value = (draft.hero && draft.hero.headline) || "";
    el("f-hero-sub").value = (draft.hero && draft.hero.subtitle) || "";
    el("f-letter-paragraphs").value = ((draft.letter && draft.letter.paragraphs) || []).join("\n\n");
    el("f-letter-closing").value = (draft.letter && draft.letter.closingLine) || "";
    el("f-question").value = (draft.proposal && draft.proposal.question) || "";
    el("f-yes-btn").value = (draft.proposal && draft.proposal.yesButton) || "";
    el("f-accepted-msg").value = (draft.proposal && draft.proposal.acceptedMessage) || "";
    document.documentElement.setAttribute("data-theme", draft.theme || "twilight-rose");

    renderStarsEditor();
    renderGalleryEditor();
  }

  function renderStarsEditor() {
    const container = el("stars-editor");
    if (!container) return;
    container.innerHTML = "";

    (draft.constellation.stars || []).forEach((star, idx) => {
      const box = document.createElement("div");
      box.className = "sub-item";

      const head = document.createElement("div");
      head.className = "sub-item-head";
      head.textContent = `Star ${idx + 1}`;
      box.appendChild(head);

      const grid = document.createElement("div");
      grid.className = "field-grid";

      const fLabel = createInputField("Star Label", star.label || "", (val) => {
        draft.constellation.stars[idx].label = val;
      });
      const fTitle = createInputField("Memory Title", star.title || "", (val) => {
        draft.constellation.stars[idx].title = val;
      });
      grid.append(fLabel, fTitle);

      const fNote = createTextareaField("Love Note", star.note || "", (val) => {
        draft.constellation.stars[idx].note = val;
      });

      box.append(grid, fNote);
      container.appendChild(box);
    });
  }

  function renderGalleryEditor() {
    const container = el("gallery-editor");
    if (!container) return;
    container.innerHTML = "";

    (draft.gallery.items || []).forEach((item, idx) => {
      const box = document.createElement("div");
      box.className = "sub-item";

      const head = document.createElement("div");
      head.className = "sub-item-head";
      head.textContent = `Polaroid ${idx + 1}`;
      box.appendChild(head);

      const previewRow = document.createElement("div");
      previewRow.className = "photo-preview-row";

      const thumb = document.createElement("img");
      thumb.className = "photo-thumb";
      thumb.src = item.image;
      thumb.alt = item.caption || "Preview";

      const uploadLabel = document.createElement("label");
      uploadLabel.className = "btn-ghost";
      uploadLabel.textContent = "Choose Photo From Device";
      const fileInput = document.createElement("input");
      fileInput.type = "file";
      fileInput.accept = "image/*";
      fileInput.hidden = true;
      fileInput.addEventListener("change", async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        setStatus("Preparing photo...");
        const dataUrl = await compressImageFile(file);
        draft.gallery.items[idx].image = dataUrl;
        thumb.src = dataUrl;
        setStatus(`Updated Polaroid ${idx + 1} photo ✨`);
      });
      uploadLabel.appendChild(fileInput);
      previewRow.append(thumb, uploadLabel);
      box.appendChild(previewRow);

      const grid = document.createElement("div");
      grid.className = "field-grid";
      grid.append(
        createInputField("Date / Tag", item.dateLabel || "", (val) => {
          draft.gallery.items[idx].dateLabel = val;
        }),
        createInputField("Polaroid Caption", item.caption || "", (val) => {
          draft.gallery.items[idx].caption = val;
        })
      );

      const fStory = createTextareaField("Full Story (shown on click)", item.story || "", (val) => {
        draft.gallery.items[idx].story = val;
      });

      box.append(grid, fStory);
      container.appendChild(box);
    });
  }

  function createInputField(labelText, initialValue, onInput) {
    const wrap = document.createElement("div");
    wrap.className = "field";
    const lbl = document.createElement("label");
    lbl.textContent = labelText;
    const inp = document.createElement("input");
    inp.type = "text";
    inp.value = initialValue;
    inp.addEventListener("input", () => onInput(inp.value));
    wrap.append(lbl, inp);
    return wrap;
  }

  function createTextareaField(labelText, initialValue, onInput) {
    const wrap = document.createElement("div");
    wrap.className = "field";
    const lbl = document.createElement("label");
    lbl.textContent = labelText;
    const ta = document.createElement("textarea");
    ta.value = initialValue;
    ta.addEventListener("input", () => onInput(ta.value));
    wrap.append(lbl, ta);
    return wrap;
  }

  function collectScalarFields() {
    draft.recipientName = el("f-recipient").value.trim();
    draft.senderName = el("f-sender").value.trim();
    draft.theme = el("f-theme").value;
    draft.specialDate = el("f-date").value.trim();
    draft.hero.headline = el("f-hero-headline").value.trim();
    draft.hero.subtitle = el("f-hero-sub").value.trim();

    const rawParagraphs = el("f-letter-paragraphs").value
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    if (rawParagraphs.length > 0) {
      draft.letter.paragraphs = rawParagraphs;
    }
    draft.letter.closingLine = el("f-letter-closing").value.trim();
    draft.proposal.question = el("f-question").value.trim();
    draft.proposal.yesButton = el("f-yes-btn").value.trim();
    draft.proposal.acceptedMessage = el("f-accepted-msg").value.trim();
  }

  function savePreviewDraft() {
    collectScalarFields();
    localStorage.setItem("love_site_preview_config", JSON.stringify(draft));
  }

  document.addEventListener("DOMContentLoaded", () => {
    syncFieldsToForm();

    el("f-theme").addEventListener("change", (e) => {
      draft.theme = e.target.value;
      document.documentElement.setAttribute("data-theme", draft.theme);
    });

    el("preview-btn").addEventListener("click", () => {
      savePreviewDraft();
      setStatus("Opening live preview...");
      window.open("index.html?preview=1", "_blank");
    });

    if (el("preview-btn-bottom")) {
      el("preview-btn-bottom").addEventListener("click", () => el("preview-btn").click());
    }
    if (el("download-config-btn-bottom")) {
      el("download-config-btn-bottom").addEventListener("click", () => el("download-config-btn").click());
    }

    el("download-config-btn").addEventListener("click", () => {
      collectScalarFields();
      const fileContent = `window.LOVE_CONFIG = ${JSON.stringify(draft, null, 2)};\n`;
      const blob = new Blob([fileContent], { type: "application/javascript" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "config.js";
      a.click();
      URL.revokeObjectURL(url);
      setStatus("Downloaded config.js — drop it into your website folder to save permanently!");
    });

    el("copy-link-btn").addEventListener("click", async () => {
      collectScalarFields();
      const hasEmbeddedImages = (draft.gallery.items || []).some((it) =>
        String(it.image || "").startsWith("data:")
      );
      if (hasEmbeddedImages) {
        setStatus("Uploaded photos are too big for a URL—use 'Download config.js' instead!");
        return;
      }
      const compact = {
        recipientName: draft.recipientName,
        senderName: draft.senderName,
        theme: draft.theme,
        specialDate: draft.specialDate,
        hero: draft.hero,
        constellation: draft.constellation,
        letter: draft.letter,
        proposal: draft.proposal
      };
      const encoded = encodeBase64UrlUtf8(JSON.stringify(compact));
      const baseUrl = window.location.href.replace(/personalize\.html.*$/, "index.html");
      const fullUrl = `${baseUrl}#c=${encoded}`;
      try {
        await navigator.clipboard.writeText(fullUrl);
        setStatus("Copied custom link to clipboard ✨");
      } catch {
        setStatus("Ready: copy link from console or use Download config.js");
      }
    });

    el("reset-btn").addEventListener("click", () => {
      localStorage.removeItem("love_site_preview_config");
      draft = JSON.parse(JSON.stringify(defaultConfig));
      syncFieldsToForm();
      setStatus("Reset back to defaults");
    });
  });
})();
