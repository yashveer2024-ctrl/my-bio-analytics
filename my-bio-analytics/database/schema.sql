PRAGMA foreign_keys = ON;

-- Active links table
CREATE TABLE IF NOT EXISTS links (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    icon TEXT NOT NULL DEFAULT 'globe',
    destination_url TEXT NOT NULL,
    order_index INTEGER NOT NULL DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_links_active_order ON links(active, order_index ASC);

-- Event analytics table
CREATE TABLE IF NOT EXISTS analytics (
    id TEXT PRIMARY KEY,
    event_type TEXT NOT NULL CHECK (event_type IN ('page_view', 'link_click')),
    link_id TEXT,
    destination_url TEXT,
    timestamp TEXT NOT NULL DEFAULT (datetime('now')),
    browser TEXT NOT NULL DEFAULT 'Unknown',
    device TEXT NOT NULL DEFAULT 'Desktop',
    operating_system TEXT NOT NULL DEFAULT 'Unknown',
    referrer TEXT DEFAULT 'Direct',
    country TEXT DEFAULT 'XX',
    city TEXT DEFAULT 'Unknown',
    user_agent TEXT NOT NULL,
    FOREIGN KEY (link_id) REFERENCES links(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_analytics_timestamp ON analytics(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_type_time ON analytics(event_type, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_link_clicks ON analytics(link_id, event_type) WHERE event_type = 'link_click';