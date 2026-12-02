// Dynamic Procedural Canvas Texture Generators for the 3D School Stage Environment

// 1. Polished Hardwood School Stage Planks
export function createStageFloorCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // Rich varnished school stage wood base
  ctx.fillStyle = '#6f4524';
  ctx.fillRect(0, 0, 1024, 1024);

  const plankHeight = 64;
  for (let y = 0; y < 1024; y += plankHeight) {
    const row = y / plankHeight;
    const shift = row % 2 === 0 ? 0 : 128;
    for (let x = -128; x < 1024; x += 256) {
      const px = x + shift;
      const tone = Math.sin(px * 0.037 + y * 0.019) * 14;
      const r = Math.round(138 + tone);
      const g = Math.round(86 + tone * 0.72);
      const b = Math.round(46 + tone * 0.48);

      const plankGrad = ctx.createLinearGradient(px, y, px, y + plankHeight);
      plankGrad.addColorStop(0, `rgb(${r + 8}, ${g + 6}, ${b + 4})`);
      plankGrad.addColorStop(0.5, `rgb(${r}, ${g}, ${b})`);
      plankGrad.addColorStop(1, `rgb(${r - 12}, ${g - 9}, ${b - 6})`);
      ctx.fillStyle = plankGrad;
      ctx.fillRect(px + 1, y + 1, 254, plankHeight - 2);

      // Subtle wood grain lines
      ctx.strokeStyle = 'rgba(55, 28, 10, 0.24)';
      ctx.lineWidth = 1.4;
      for (let gIdx = 0; gIdx < 5; gIdx++) {
        ctx.beginPath();
        const gy = y + 9 + gIdx * 11;
        ctx.moveTo(px + 2, gy);
        ctx.bezierCurveTo(
          px + 85,
          gy + Math.sin(px + gIdx) * 3.5,
          px + 170,
          gy - Math.cos(y + gIdx) * 3.5,
          px + 252,
          gy
        );
        ctx.stroke();
      }

      // Plank seams
      ctx.strokeStyle = 'rgba(35, 18, 8, 0.55)';
      ctx.lineWidth = 2;
      ctx.strokeRect(px, y, 256, plankHeight);
    }
  }

  return canvas;
}

// 2. Crimson Velvet Pleated School Stage Curtain
export function createCurtainCanvas(withGoldFringe = false): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // Base deep velvet crimson
  ctx.fillStyle = '#5c0a16';
  ctx.fillRect(0, 0, 1024, 1024);

  // Pleated vertical folds
  const folds = 12;
  const foldW = 1024 / folds;
  for (let i = 0; i < folds; i++) {
    const x = i * foldW;
    const grad = ctx.createLinearGradient(x, 0, x + foldW, 0);
    grad.addColorStop(0, '#36040b');
    grad.addColorStop(0.24, '#7f0e1f');
    grad.addColorStop(0.48, '#b31b32');
    grad.addColorStop(0.62, '#991529');
    grad.addColorStop(0.84, '#590814');
    grad.addColorStop(1, '#2b0308');

    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, foldW + 1, 1024);
  }

  // Soft overhead stage light falloff from top to bottom
  const sheen = ctx.createLinearGradient(0, 0, 0, 1024);
  sheen.addColorStop(0, 'rgba(255, 220, 190, 0.14)');
  sheen.addColorStop(0.45, 'rgba(255, 210, 180, 0.04)');
  sheen.addColorStop(1, 'rgba(0, 0, 0, 0.35)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle fabric micro-weave lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
  ctx.lineWidth = 1;
  for (let y = 0; y < 1024; y += 6) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // Optional gold tassel trim along bottom edge (for valance / header drape)
  if (withGoldFringe) {
    const trimY = 935;
    const bandGrad = ctx.createLinearGradient(0, trimY, 0, trimY + 26);
    bandGrad.addColorStop(0, '#b45309');
    bandGrad.addColorStop(0.5, '#fde047');
    bandGrad.addColorStop(1, '#92400e');
    ctx.fillStyle = bandGrad;
    ctx.fillRect(0, trimY, 1024, 26);

    // Fringe strands
    for (let fx = 0; fx < 1024; fx += 8) {
      ctx.fillStyle = fx % 16 === 0 ? '#facc15' : '#ca8a04';
      ctx.fillRect(fx, trimY + 26, 5, 62);
    }
  }

  return canvas;
}

// 3. School Stage Backdrop Banner (Clean, No Photos, No Member Names)
export function createStageBackdropCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // Classic school stage backdrop: Deep royal emerald-teal with warm stage spotlight center glow
  const bg = ctx.createRadialGradient(1024, 460, 120, 1024, 512, 1150);
  bg.addColorStop(0, '#134e3a');
  bg.addColorStop(0.55, '#0b3326');
  bg.addColorStop(1, '#061c15');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 2048, 1024);

  // Subtle vertical stage-curtain drape texture on backdrop
  for (let x = 0; x < 2048; x += 64) {
    const fold = ctx.createLinearGradient(x, 0, x + 64, 0);
    fold.addColorStop(0, 'rgba(0, 0, 0, 0.16)');
    fold.addColorStop(0.5, 'rgba(255, 255, 255, 0.04)');
    fold.addColorStop(1, 'rgba(0, 0, 0, 0.16)');
    ctx.fillStyle = fold;
    ctx.fillRect(x, 0, 64, 1024);
  }

  // Festive School Stage Pennant Bunting across top
  const buntingColors = ['#fbbf24', '#34d399', '#f87171', '#38bdf8', '#fde047'];
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(60, 58);
  ctx.quadraticCurveTo(1024, 165, 1988, 58);
  ctx.stroke();

  const pennantCount = 22;
  for (let i = 0; i < pennantCount; i++) {
    const t0 = i / pennantCount;
    const t1 = (i + 1) / pennantCount;
    const tm = (t0 + t1) / 2;

    const getBuntingY = (t: number) => {
      const mt = 1 - t;
      return mt * mt * 58 + 2 * mt * t * 165 + t * t * 58;
    };

    const x0 = 60 + t0 * 1928;
    const y0 = getBuntingY(t0);
    const x1 = 60 + t1 * 1928;
    const y1 = getBuntingY(t1);
    const xm = 60 + tm * 1928;
    const ym = getBuntingY(tm) + 68;

    ctx.fillStyle = buntingColors[i % buntingColors.length];
    ctx.beginPath();
    ctx.moveTo(x0 + 4, y0);
    ctx.lineTo(x1 - 4, y1);
    ctx.lineTo(xm, ym);
    ctx.closePath();
    ctx.fill();
  }

  // Ornamental Double Gold Stage Frame
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
  ctx.lineWidth = 6;
  ctx.strokeRect(70, 145, 1908, 795);

  ctx.strokeStyle = 'rgba(251, 191, 36, 0.28)';
  ctx.lineWidth = 2;
  ctx.strokeRect(90, 165, 1868, 755);

  // Subtle decorative minimalist botanical leaf arcs on left and right
  const drawLaurel = (cx: number, cy: number, flipX: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(flipX, 1);
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 190, Math.PI * 0.65, Math.PI * 1.35);
    ctx.stroke();

    for (let a = 0.72; a <= 1.28; a += 0.11) {
      const lx = Math.cos(a * Math.PI) * 190;
      const ly = Math.sin(a * Math.PI) * 190;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(a * Math.PI + 0.5);
      ctx.fillStyle = 'rgba(52, 211, 153, 0.35)';
      ctx.beginPath();
      ctx.ellipse(0, -18, 12, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  };

  drawLaurel(340, 500, 1);
  drawLaurel(1708, 500, -1);

  // Top Pill Label
  ctx.fillStyle = 'rgba(251, 191, 36, 0.18)';
  ctx.beginPath();
  ctx.roundRect(704, 215, 640, 62, [31]);
  ctx.fill();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 28px "Segoe UI", sans-serif';
  ctx.fillText('SCHOOL STAGE • SCIENCE PRESENTATION', 1024, 256);

  // Main Backdrop Heading
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 78px "Georgia", serif';
  ctx.fillText('ANIMALS AND PLANT’S FUNCTION', 1024, 390);

  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 64px "Georgia", serif';
  ctx.fillText('AND ITS IMPORTANCE TO HUMANS', 1024, 485);

  // Gold horizontal rule
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(620, 540);
  ctx.lineTo(1428, 540);
  ctx.stroke();

  // Four clean thematic pillars along the lower banner
  ctx.fillStyle = '#a7f3d0';
  ctx.font = 'bold 30px "Segoe UI", sans-serif';
  ctx.fillText(
    'PLANT’S FUNCTION   •   CARING FOR PLANTS   •   ANIMALS FUNCTION   •   CARING FOR ANIMALS',
    1024,
    610
  );

  ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
  ctx.font = 'italic 28px "Georgia", serif';
  ctx.fillText(
    '“Respecting and nurturing plants and animals protects the future of our world.”',
    1024,
    690
  );

  return canvas;
}

// 4. School Stage Tablecloth Texture (Royal Crimson & Gold Trim)
export function createTableclothCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#7f1d1d');
  grad.addColorStop(0.5, '#6b141c');
  grad.addColorStop(1, '#4c0d14');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle vertical table-skirt pleats
  for (let x = 0; x < 1024; x += 64) {
    const pGrad = ctx.createLinearGradient(x, 0, x + 64, 0);
    pGrad.addColorStop(0, 'rgba(0, 0, 0, 0.22)');
    pGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.05)');
    pGrad.addColorStop(1, 'rgba(0, 0, 0, 0.22)');
    ctx.fillStyle = pGrad;
    ctx.fillRect(x, 0, 64, 512);
  }

  // Gold satin trim near top & bottom
  ctx.fillStyle = '#eab308';
  ctx.fillRect(0, 22, 1024, 14);
  ctx.fillRect(0, 466, 1024, 16);

  return canvas;
}

// 5. Auditorium Acoustic Wood-Panel Wall Texture
export function createAuditoriumWallCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.fillStyle = '#291c15';
  ctx.fillRect(0, 0, 512, 512);

  // Vertical acoustic wood slats
  for (let x = 0; x < 512; x += 32) {
    ctx.fillStyle = '#3b281e';
    ctx.fillRect(x + 4, 0, 24, 512);
    ctx.fillStyle = 'rgba(255, 220, 180, 0.05)';
    ctx.fillRect(x + 4, 0, 6, 512);
  }

  return canvas;
}
