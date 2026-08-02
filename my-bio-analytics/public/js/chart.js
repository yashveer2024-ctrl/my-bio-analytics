export function renderCanvasChart(canvasId, labels, views, clicks) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();

  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);

  const w = rect.width;
  const h = rect.height;
  const pad = 30;

  ctx.clearRect(0, 0, w, h);

  if (!labels.length) {
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'center';
    ctx.fillText('No data available', w / 2, h / 2);
    return;
  }

  const max = Math.max(...views, ...clicks, 5);
  const xStep = (w - pad * 2) / (labels.length - 1 || 1);

  // Draw Line
  function drawLine(data, color) {
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    data.forEach((val, i) => {
      const x = pad + i * xStep;
      const y = h - pad - (val / max) * (h - pad * 2);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }

  drawLine(views, '#2563eb');
  drawLine(clicks, '#10b981');
}