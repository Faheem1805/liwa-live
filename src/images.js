// Downscale an image File to a JPEG data URL.
export async function fileToJpeg(file, max = 1280, quality = 0.7) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error('Could not read image: ' + file.name));
      i.src = url;
    });
    const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    canvas.getContext('2d').drawImage(img, 0, 0, w, h);
    return canvas.toDataURL('image/jpeg', quality);
  } finally {
    URL.revokeObjectURL(url);
  }
}

// ---- DEMO placeholder images (canvas-generated, clearly labelled) ----
export function demoImage(title, c1, c2, icon, w = 800, h = 600) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, c1);
  g.addColorStop(1, c2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // diagonal stripes
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 18;
  for (let x = -h; x < w; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, h);
    ctx.lineTo(x + h, 0);
    ctx.stroke();
  }
  // dunes
  ctx.fillStyle = 'rgba(244,233,216,0.35)';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.78);
  ctx.quadraticCurveTo(w * 0.3, h * 0.6, w * 0.55, h * 0.75);
  ctx.quadraticCurveTo(w * 0.8, h * 0.88, w, h * 0.7);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // simple sun disc (no emoji glyph, renders the same on every device)
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(w / 2, h * 0.36, h * 0.09, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `600 ${Math.round(h * 0.065)}px 'IBM Plex Sans', system-ui, sans-serif`;
  ctx.fillText(title, w / 2, h * 0.62, w * 0.9);
  // DEMO badge
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRect(ctx, 20, 20, 170, 64, 14);
  ctx.fill();
  ctx.fillStyle = '#FFD27A';
  ctx.font = `800 40px system-ui, sans-serif`;
  ctx.fillText('DEMO', 105, 53);
  return canvas.toDataURL('image/jpeg', 0.75);
}

export function demoPanorama() {
  const w = 2048;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.55);
  sky.addColorStop(0, '#5B8FC7');
  sky.addColorStop(1, '#F3D9A8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h * 0.55);
  const sand = ctx.createLinearGradient(0, h * 0.5, 0, h);
  sand.addColorStop(0, '#E2B97A');
  sand.addColorStop(1, '#B9834A');
  ctx.fillStyle = sand;
  ctx.fillRect(0, h * 0.5, w, h * 0.5);
  // dune silhouettes (seamless: period divides width)
  ctx.fillStyle = '#D49E5E';
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 8) ctx.lineTo(x, h * 0.5 - 40 * Math.sin((x / w) * Math.PI * 6) - 20);
  ctx.lineTo(w, h);
  ctx.fill();
  // tents
  const tents = ['#C8553D', '#12355B', '#1F6F78', '#7A3E6B'];
  tents.forEach((c, i) => {
    const x = (i + 0.5) * (w / 4);
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(x - 140, h * 0.62);
    ctx.lineTo(x, h * 0.42);
    ctx.lineTo(x + 140, h * 0.62);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '700 34px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DEMO 360°', x, h * 0.7);
  });
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.font = '700 28px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Placeholder panorama — not a real booth', w / 2, h * 0.85);
  return canvas.toDataURL('image/jpeg', 0.75);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
