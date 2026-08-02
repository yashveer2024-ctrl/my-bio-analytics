export async function onRequestGet(context) {
  const { env } = context;

  try {
    const today = new Date().toISOString().slice(0, 10);

    const [
      totalViews, totalClicks, todayViews, todayClicks,
      topLinks, recentActivity, dailyGraph, devices, browsers, countries
    ] = await env.DB.batch([
      env.DB.prepare("SELECT COUNT(*) as count FROM analytics WHERE event_type = 'page_view'"),
      env.DB.prepare("SELECT COUNT(*) as count FROM analytics WHERE event_type = 'link_click'"),
      env.DB.prepare("SELECT COUNT(*) as count FROM analytics WHERE event_type = 'page_view' AND timestamp >= ?").bind(today),
      env.DB.prepare("SELECT COUNT(*) as count FROM analytics WHERE event_type = 'link_click' AND timestamp >= ?").bind(today),
      env.DB.prepare(`
        SELECT l.id, l.title, l.destination_url, COUNT(a.id) as clicks
        FROM links l
        LEFT JOIN analytics a ON l.id = a.link_id AND a.event_type = 'link_click'
        GROUP BY l.id ORDER BY clicks DESC LIMIT 5
      `),
      env.DB.prepare(`
        SELECT event_type, destination_url, timestamp, country, browser, device
        FROM analytics ORDER BY timestamp DESC LIMIT 8
      `),
      env.DB.prepare(`
        SELECT strftime('%Y-%m-%d', timestamp) as date,
               SUM(CASE WHEN event_type = 'page_view' THEN 1 ELSE 0 END) as views,
               SUM(CASE WHEN event_type = 'link_click' THEN 1 ELSE 0 END) as clicks
        FROM analytics WHERE timestamp >= date('now', '-7 days')
        GROUP BY date ORDER BY date ASC
      `),
      env.DB.prepare("SELECT device as label, COUNT(*) as value FROM analytics GROUP BY device ORDER BY value DESC"),
      env.DB.prepare("SELECT browser as label, COUNT(*) as value FROM analytics GROUP BY browser ORDER BY value DESC"),
      env.DB.prepare("SELECT country as label, COUNT(*) as value FROM analytics WHERE country != 'XX' GROUP BY country ORDER BY value DESC LIMIT 5")
    ]);

    return new Response(JSON.stringify({
      success: true,
      data: {
        totals: {
          views: totalViews.results[0]?.count || 0,
          clicks: totalClicks.results[0]?.count || 0,
          todayViews: todayViews.results[0]?.count || 0,
          todayClicks: todayClicks.results[0]?.count || 0,
        },
        topLinks: topLinks.results || [],
        recentActivity: recentActivity.results || [],
        dailyGraph: dailyGraph.results || [],
        distributions: {
          devices: devices.results || [],
          browsers: browsers.results || [],
          countries: countries.results || []
        }
      }
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    return new Response(JSON.stringify({ success: false, error: err.message }), { status: 500 });
  }
}