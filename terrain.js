// Project a grid of heights from the far edge towards the viewer.
const canvas = document.querySelector('#terrain');
const ctx = canvas.getContext('2d');
const shuffle = document.querySelector('#shuffle');
const columns = 94;
const rows = 60;
let phase = 0;

function hill(x, z, centreX, centreZ, width, depth) {
  return Math.exp(-(((x - centreX) / width) ** 2 + ((z - centreZ) / depth) ** 2));
}

function project(column, row) {
  const z = row / rows;
  const x = column / columns * 1.35 - z * 0.32;
  const offset = Math.sin(phase) * 0.11;
  const height =
    0.41 * hill(x, z, 0.64 + offset, 0.32, 0.20, 0.24) +
    0.21 * hill(x, z, 0.32, 0.56 + offset, 0.17, 0.21) +
    0.30 * hill(x, z, 0.98 - offset, 0.64, 0.24, 0.29) +
    0.09 * hill(x, z, 0.54, 0.85, 0.19, 0.18) +
    0.037 * Math.sin(x * 12 + 5 * z + phase) +
    0.022 * Math.sin(x * 19 - 7 * z - phase);
  return { x, y: 0.49 + 0.43 * z - height };
}

function drawTerrain() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  ctx.scale(scale, scale);

  const dark = document.documentElement.dataset.theme === 'dark';
  const ink = dark ? '#60e5cf' : '#007a76';
  const paper = getComputedStyle(canvas).getPropertyValue('--paper');
  const unit = Math.min(width / 680, height / 540);
  const spacing = Math.max(18, 29 * unit);
  ctx.fillStyle = ink;
  ctx.globalAlpha = 0.22;
  for (let x = spacing / 2; x < width; x += spacing) {
    for (let y = spacing / 2; y < height; y += spacing) {
      ctx.beginPath();
      ctx.arc(x, y, 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const surface = ctx.createLinearGradient(0, 0, 0, height);
  surface.addColorStop(0.1, dark ? '#104e50' : '#a0e7db');
  surface.addColorStop(0.48, dark ? '#103334' : '#d0f4ed');
  surface.addColorStop(0.93, paper);
  const grid = Array.from({ length: rows + 1 }, (_, row) =>
    Array.from({ length: columns + 1 }, (_, column) => {
      const point = project(column, row);
      return { x: point.x * width, y: point.y * height };
    })
  );

  ctx.lineWidth = Math.max(0.55, 0.85 * unit);
  ctx.strokeStyle = ink;
  for (let row = 0; row <= rows; row++) {
    const line = grid[row];
    // Mask the rear slopes with the surface facing the viewer.
    ctx.beginPath();
    ctx.moveTo(line[0].x, height);
    for (const point of line) ctx.lineTo(point.x, point.y);
    ctx.lineTo(line[columns].x, height);
    ctx.fillStyle = surface;
    ctx.globalAlpha = 1;
    ctx.fill();
    ctx.globalAlpha = 0.74 - row / rows * 0.38;
    ctx.stroke();
    if (row === 0) continue;
    ctx.beginPath();
    for (let column = 0; column <= columns; column++) {
      const point = line[column];
      const previous = grid[row - 1][column];
      if (point.y > previous.y) {
        ctx.moveTo(previous.x, previous.y);
        ctx.lineTo(point.x, point.y);
      }
    }
    ctx.globalAlpha *= 0.62;
    ctx.stroke();
  }

  for (const [column, row, lift] of [[35, 36, 0.16], [52, 21, 0.12], [66, 42, 0.22], [81, 48, 0.12]]) {
    const point = grid[row][column];
    const top = Math.max(height * 0.065, point.y - height * lift);
    ctx.beginPath();
    ctx.moveTo(point.x, top);
    ctx.lineTo(point.x, point.y);
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = ink;
    for (const [y, radius, opacity] of [[top, 9, 0.14], [top, 4, 1], [point.y, 3, 1]]) {
      ctx.beginPath();
      ctx.arc(point.x, y, radius * Math.max(0.7, unit), 0, Math.PI * 2);
      ctx.globalAlpha = opacity;
      ctx.fill();
    }
  }

  // Dissolve the edges of the mesh into the surrounding page.
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'destination-in';
  const horizontal = ctx.createLinearGradient(0, 0, width, 0);
  horizontal.addColorStop(0.04, 'transparent');
  horizontal.addColorStop(0.32, 'black');
  ctx.fillStyle = horizontal;
  ctx.fillRect(0, 0, width, height);
  const vertical = ctx.createLinearGradient(0, 0, 0, height);
  vertical.addColorStop(0, 'transparent');
  vertical.addColorStop(0.12, 'black');
  vertical.addColorStop(0.66, 'black');
  vertical.addColorStop(0.96, 'transparent');
  ctx.fillStyle = vertical;
  ctx.fillRect(0, 0, width, height);
}

if (ctx) {
  canvas.hidden = false;
  new ResizeObserver(drawTerrain).observe(canvas);
  new MutationObserver(drawTerrain).observe(document.documentElement, {
    attributes: true, attributeFilter: ['data-theme']
  });
  shuffle.hidden = false;
  shuffle.addEventListener('click', () => {
    phase += 2.4;
    drawTerrain();
  });
}
