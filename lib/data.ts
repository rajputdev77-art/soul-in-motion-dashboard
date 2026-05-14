// Soul in Motion live-data fetchers. Public JSON, no auth.

const LIVE_DATA_BASE =
  process.env.NEXT_PUBLIC_LIVE_DATA_BASE ||
  "https://raw.githubusercontent.com/rajputdev77-art/live-data/main";

export interface PublishedItem {
  platform: string;
  url: string | null;
  at: string;
  entry_ts?: string | null;
}

export interface LiveStatus {
  updated_at: string;
  totals: {
    blogs: number;
    videos: number;
    reels: number;
    shorts: number;
    platforms_active: number;
  };
  streak_days: number;
  last_publish_at: string | null;
  today: {
    date: string;
    entries_processed: number;
    published: PublishedItem[];
  };
  health: {
    watcher_running: boolean | null;
    last_error: string | null;
    checked_at: string;
  };
  _seed?: boolean;
}

export async function getLiveStatus(): Promise<LiveStatus | null> {
  try {
    const res = await fetch(`${LIVE_DATA_BASE}/soul-in-motion/latest.json`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    return (await res.json()) as LiveStatus;
  } catch {
    return null;
  }
}

export async function getHistory(limit = 100): Promise<PublishedItem[]> {
  try {
    const res = await fetch(`${LIVE_DATA_BASE}/soul-in-motion/history.jsonl`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const text = await res.text();
    const rows = text
      .trim()
      .split("\n")
      .filter(Boolean)
      .map((line) => {
        try { return JSON.parse(line) as PublishedItem; } catch { return null; }
      })
      .filter((r): r is PublishedItem => r !== null);
    return rows.reverse().slice(0, limit);
  } catch {
    return [];
  }
}

export const PLATFORM_META: Record<string, { label: string; bucket: "blogs" | "videos" | "reels" | "shorts" | "post" }> = {
  linkedin:        { label: "LinkedIn",     bucket: "post" },
  devto:           { label: "Dev.to",       bucket: "blogs" },
  hashnode:        { label: "Hashnode",     bucket: "blogs" },
  wordpress:       { label: "WordPress",    bucket: "blogs" },
  blogger:         { label: "Blogger",      bucket: "blogs" },
  medium:          { label: "Medium",       bucket: "blogs" },
  master_blog:     { label: "Master blog",  bucket: "blogs" },
  instagram:       { label: "Instagram",    bucket: "reels" },
  instagram_reel:  { label: "Instagram",    bucket: "reels" },
  youtube:         { label: "YouTube",      bucket: "videos" },
  youtube_video:   { label: "YouTube",      bucket: "videos" },
  youtube_shorts:  { label: "YouTube Short", bucket: "shorts" },
  youtube_short:   { label: "YouTube Short", bucket: "shorts" },
};
