/**
 * Renders a crisp, ornate 1200x1500 keepsake certificate PNG directly in-browser
 * so the couple can save the exact moment she said yes.
 */
(function () {
  function drawCornerOrnament(ctx, x, y, sx, sy) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sx, sy);
    ctx.strokeStyle = "#d9ad68";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 46);
    ctx.quadraticCurveTo(0, 0, 46, 0);
    ctx.moveTo(12, 34);
    ctx.quadraticCurveTo(12, 12, 34, 12);
    ctx.stroke();
    ctx.fillStyle = "#f5d393";
    ctx.beginPath();
    ctx.arc(16, 16, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function wrapLines(ctx, text, maxWidth) {
    const words = String(text || "").split(/\s+/);
    const lines = [];
    let current = "";
    words.forEach((word) => {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = candidate;
      }
    });
    if (current) lines.push(current);
    return lines;
  }

  function downloadKeepsakeCard(details) {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 1500;
    const ctx = canvas.getContext("2d");

    // Deep romantic backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, 1500);
    bg.addColorStop(0, "#120a1f");
    bg.addColorStop(0.5, "#231232");
    bg.addColorStop(1, "#12091b");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1200, 1500);

    // Subtle soft nebula halo
    const halo = ctx.createRadialGradient(600, 620, 40, 600, 620, 520);
    halo.addColorStop(0, "rgba(244, 164, 184, 0.2)");
    halo.addColorStop(0.55, "rgba(245, 211, 147, 0.08)");
    halo.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, 1200, 1500);

    // Delicate starry background specks
    for (let i = 0; i < 85; i += 1) {
      const x = ((i * 193) % 1080) + 60;
      const y = ((i * 317) % 1380) + 60;
      const r = (i % 3) * 0.7 + 1;
      ctx.fillStyle = i % 2 === 0 ? "rgba(245, 211, 147, 0.55)" : "rgba(255, 246, 238, 0.45)";
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Inner cream keepsake parchment card
    const cardGrad = ctx.createLinearGradient(120, 140, 1080, 1360);
    cardGrad.addColorStop(0, "#fffaf5");
    cardGrad.addColorStop(0.55, "#fbf0e8");
    cardGrad.addColorStop(1, "#f6e5da");
    ctx.fillStyle = cardGrad;
    ctx.beginPath();
    ctx.roundRect(120, 130, 960, 1240, 34);
    ctx.fill();

    // Gold border frames
    ctx.strokeStyle = "#d9ad68";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(148, 158, 904, 1184, 24);
    ctx.stroke();

    ctx.strokeStyle = "rgba(185, 134, 72, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(166, 176, 868, 1148, 18);
    ctx.stroke();

    drawCornerOrnament(ctx, 186, 196, 1, 1);
    drawCornerOrnament(ctx, 1014, 196, -1, 1);
    drawCornerOrnament(ctx, 186, 1304, 1, -1);
    drawCornerOrnament(ctx, 1014, 1304, -1, -1);

    // Moon & heart emblem
    ctx.fillStyle = "#9d2b4c";
    ctx.font = "54px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("✦  ♥  ✦", 600, 315);

    ctx.fillStyle = "#8a485d";
    ctx.font = "600 22px 'Plus Jakarta Sans', Arial, sans-serif";
    ctx.fillText((details.title || "OFFICIAL BEGINNING").toUpperCase(), 600, 390);

    ctx.fillStyle = "#4d1a2d";
    ctx.font = "italic 600 84px 'Cormorant Garamond', Georgia, serif";
    ctx.fillText(details.headline || "She Said Yes!", 600, 505);

    // Decorative rule
    ctx.strokeStyle = "#d9ad68";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(420, 555);
    ctx.lineTo(780, 555);
    ctx.stroke();

    // Couple names
    ctx.fillStyle = "#7a1d3c";
    ctx.font = "72px 'Great Vibes', Georgia, cursive";
    ctx.fillText(details.namesLine || "Two Hearts · One Beginning", 600, 675);

    // Date badge
    ctx.fillStyle = "#6e4e5f";
    ctx.font = "600 32px 'Cormorant Garamond', Georgia, serif";
    ctx.fillText(details.dateText || "", 600, 765);

    // Keepsake message
    ctx.fillStyle = "#3a2230";
    ctx.font = "30px 'Cormorant Garamond', Georgia, serif";
    const lines = wrapLines(ctx, details.message, 740);
    lines.slice(0, 5).forEach((line, idx) => {
      ctx.fillText(line, 600, 880 + idx * 46);
    });

    // Bottom tagline
    ctx.fillStyle = "#8e6674";
    ctx.font = "500 22px 'Plus Jakarta Sans', Arial, sans-serif";
    ctx.fillText(details.tagline || "Written in starlight · Sealed with a promise", 600, 1235);

    const link = document.createElement("a");
    link.download = "our-chapter-one.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  window.LoveKeepsake = {
    downloadKeepsakeCard
  };
})();
