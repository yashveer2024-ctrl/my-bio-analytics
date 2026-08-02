import { renderCanvasChart } from './chart.js';

function renderDist(containerId, items) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const total = items.reduce((sum, item) => sum + item.value, 0);

  container.innerHTML = items.map(item => {
    const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
    return `
      <div style="margin-bottom: 0.75rem;">
        <div style="display:flex; justify-content:space-between; font-size:0.85rem;">
          <span>${item.label}</span>
          <span><strong>${item.value}</strong> (${pct}%)</span>
        </div>
        <div class="dist-bar-bg">
          <div class="dist-bar-fill" style="width: ${pct}%"></div>
        </div>
      </div>
    `;
  }).join('');
}

async function loadDashboard() {
  try {
    const res = await fetch('/api/analytics');
    const payload = await res.json();
    if (!payload.success) return;

    const { totals, topLinks, recentActivity, dailyGraph, distributions } = payload.data;

    document.getElementById('m-total-views').innerText = totals.views;
    document.getElementById('m-total-clicks').innerText = totals.clicks;
    document.getElementById('m-today-views').innerText = totals.todayViews;
    document.getElementById('m-today-clicks').innerText = totals.todayClicks;

    // Render Canvas Line Chart
    renderCanvasChart(
      'daily-chart',
      dailyGraph.map(d => d.date),
      dailyGraph.map(d => d.views),
      dailyGraph.map(d => d.clicks)
    );

    renderDist('dist-devices', distributions.devices);
    renderDist('dist-browsers', distributions.browsers);
    renderDist('dist-countries', distributions.countries);

    document.getElementById('top-links-body').innerHTML = topLinks.map(l => `
      <tr>
        <td><strong>${l.title}</strong></td>
        <td><a href="${l.destination_url}" target="_blank">${l.destination_url}</a></td>
        <td><strong>${l.clicks}</strong></td>
      </tr>
    `).join('');

    document.getElementById('recent-body').innerHTML = recentActivity.map(a => `
      <tr>
        <td>${a.event_type}</td>
        <td>${a.country}</td>
        <td>${a.browser} / ${a.device}</td>
        <td>${new Date(a.timestamp).toLocaleTimeString()}</td>
      </tr>
    `).join('');

  } catch (err) {
    console.error('Failed to update dashboard:', err);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadDashboard();
  setInterval(loadDashboard, 30000);
});