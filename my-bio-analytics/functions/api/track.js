export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const body = await request.json().catch(() => ({}));
    const ua = request.headers.get('user-agent') || '';
    
    // Cloudflare Edge Metadata Extraction
    const country = request.cf?.country || 'XX';
    const city = request.cf?.city || 'Unknown';

    // Native User-Agent Analysis
    let device = 'Desktop';
    if (/mobile|android|iphone/i.test(ua)) device = 'Mobile';
    else if (/ipad|tablet/i.test(ua)) device = 'Tablet';

    let browser = 'Unknown';
    if (/edg\//i.test(ua)) browser = 'Edge';
    else if (/chrome/i.test(ua)) browser = 'Chrome';
    else if (/firefox/i.test(ua)) browser = 'Firefox';
    else if (/safari/i.test(ua)) browser = 'Safari';

    let operating_system = 'Unknown';
    if (/windows/i.test(ua)) operating_system = 'Windows';
    else if (/macintosh|mac os/i.test(ua)) operating_system = 'macOS';
    else if (/android/i.test(ua)) operating_system = 'Android';
    else if (/iphone|ipad/i.test(ua)) operating_system = 'iOS';
    else if (/linux/i.test(ua)) operating_system = 'Linux';

    // Parse domain from referrer
    let referrer = 'Direct';
    if (body.referrer && body.referrer !== '') {
      try {
        referrer = new URL(body.referrer).hostname.replace(/^www\./, '');
      } catch (_) {
        referrer = 'Direct';
      }
    }

    const id = crypto.randomUUID();
    const timestamp = new Date().toISOString();

    await env.DB.prepare(`
      INSERT INTO analytics (
        id, event_type, timestamp, browser, device, operating_system, referrer, country, city, user_agent
      ) VALUES (?, 'page_view', ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      id, timestamp, browser, device, operating_system, referrer, country, city, ua.slice(0, 255)
    ).run();

    return new Response(JSON.stringify({ success: true }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    return new Response(JSON.stringify({ success: false, error: err.message }), { status: 500 });
  }
}