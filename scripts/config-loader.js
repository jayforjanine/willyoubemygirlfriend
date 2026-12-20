/**
 * Resolves LOVE_CONFIG by layering:
 * 1. window.LOVE_CONFIG from config.js
 * 2. Optional preview payload from localStorage (when opened via personalize.html)
 * 3. Optional URL-encoded ?c= payload for zero-file-edit shareable links
 */
(function () {
  function isPlainObject(val) {
    return val !== null && typeof val === "object" && !Array.isArray(val);
  }

  function deepMerge(target, source) {
    if (!isPlainObject(target) || !isPlainObject(source)) return source;
    const result = Object.assign({}, target);
    Object.keys(source).forEach((key) => {
      if (isPlainObject(source[key]) && isPlainObject(target[key])) {
        result[key] = deepMerge(target[key], source[key]);
      } else if (source[key] !== undefined) {
        result[key] = source[key];
      }
    });
    return result;
  }

  function decodeBase64UrlUtf8(encoded) {
    const padded = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const padLen = (4 - (padded.length % 4)) % 4;
    const base64 = padded + "=".repeat(padLen);
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }

  const base = window.LOVE_CONFIG || {};
  let finalConfig = base;

  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("preview") === "1") {
      const savedPreview = localStorage.getItem("love_site_preview_config");
      if (savedPreview) {
        finalConfig = deepMerge(finalConfig, JSON.parse(savedPreview));
      }
    }
    const encoded = params.get("c") || (window.location.hash.startsWith("#c=") ? window.location.hash.slice(3) : "");
    if (encoded) {
      const jsonStr = decodeBase64UrlUtf8(encoded);
      finalConfig = deepMerge(finalConfig, JSON.parse(jsonStr));
    }
  } catch (err) {
    console.warn("Could not parse custom URL/preview config, falling back to config.js:", err);
  }

  window.LOVE_CONFIG = finalConfig;

  const validThemes = new Set(["twilight-rose", "moonlit-garden", "blush-ivory"]);
  const theme = validThemes.has(finalConfig.theme) ? finalConfig.theme : "twilight-rose";
  document.documentElement.setAttribute("data-theme", theme);
})();
