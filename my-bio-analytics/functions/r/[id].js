export async function onRequestGet(context) {
  const { request, env, params } = context;
  const linkId = params.id;

  try {
    const link = await env.DB.prepare(
      'SELECT id, destination_url FROM links WHERE id = ? AND active = 1'
    ).bind(linkId).first();

    if (!link) {
      return new Response('Link not found', { status: 404 });
    }

    const ua = request.headers.get('user-agent') || '';
    const country = request.cf?.country || 'XX';
    const city = request.cf?.city || 'Unknown';

    let device = 'Desktop';
    if (/mobile|android|iphone/i.test(ua)) device = 'Mobile';
    else if (/ipad|tablet/i.test(ua)) device = 'Tablet';

    let browser = 'Unknown';
    if (/chrome/i.test(ua)) browser = 'Chrome';
    else if (/firefox/i.test(ua)) browser = 'Firefox';
    else if (/safari/i.test(ua)) browser = 'Safari';

    let operating_system = 'Unknown';
    if (/windows/i.test(ua)) operating_system = 'Windows';
    else if (/macintosh/i.test(ua)) operating_system = 'macOS';

    const id = crypto.randomUUID();
    const timestamp = new Date().toISOString();

    // Async execution without delaying response
    context.waitUntil(
      env.DB.prepare(`
        INSERT INTO analytics (
          id, event_type, link_id, destination_url, timestamp, browser, device, operating_system, country, city, user_agent
        ) VALUES (?, 'link_click', ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        id, link.id, link.destination_url, timestamp, browser, device, operating_system, country, city, ua.slice(0, 255)
      ).run()
    );

    return Response.redirect(link.destination_url, 302);
  } catch (err) {
    return new Response('Internal Server Error', { status: 500 });
  }
}