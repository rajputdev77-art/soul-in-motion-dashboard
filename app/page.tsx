import { getLiveStatus, getHistory, PLATFORM_META, type PublishedItem } from "@/lib/data";

export const revalidate = 60;

function fmtTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    const now = new Date();
    const diff = (now.getTime() - d.getTime()) / 1000;
    if (diff < 60) return `${Math.round(diff)}s ago`;
    if (diff < 3600) return `${Math.round(diff / 60)} min ago`;
    if (diff < 86400) return `${Math.round(diff / 3600)} h ago`;
    return `${Math.round(diff / 86400)} d ago`;
  } catch { return iso; }
}

function fmtDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("en-US", {
      month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
    });
  } catch { return iso; }
}

function groupByDay(items: PublishedItem[]): { date: string; items: PublishedItem[] }[] {
  const map = new Map<string, PublishedItem[]>();
  for (const item of items) {
    const date = (item.at || "").slice(0, 10) || "unknown";
    if (!map.has(date)) map.set(date, []);
    map.get(date)!.push(item);
  }
  return Array.from(map.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([date, items]) => ({ date, items }));
}

export default async function Home() {
  const [status, history] = await Promise.all([getLiveStatus(), getHistory(200)]);

  const isSeed = status?._seed === true;
  const t = status?.totals;
  const totalPublishes = (t?.blogs ?? 0) + (t?.videos ?? 0) + (t?.reels ?? 0) + (t?.shorts ?? 0);
  const grouped = groupByDay(history);

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      {/* Header */}
      <header className="mb-12 border-b border-black/10 pb-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-baseline sm:justify-between">
          <div>
            <p className="font-serif text-sm italic text-accent">soul in motion</p>
            <h1 className="mt-1 font-serif text-4xl font-semibold tracking-tight">One file. Nine platforms.</h1>
            <p className="mt-3 max-w-xl text-muted">
              A Word document with timestamped journal entries goes in. AI expands each entry,
              renders an animated vertical reel, and publishes to LinkedIn, Dev.to, Hashnode, WordPress,
              Blogger, Instagram, and YouTube — automatically. This page reflects the live feed.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted tabular">
            <span className={`inline-block h-2 w-2 rounded-full ${status?.health?.watcher_running ? "bg-emerald-500" : status?.health?.watcher_running === false ? "bg-accent" : "bg-neutral-300"}`} />
            <span>updated {fmtTime(status?.updated_at)}</span>
          </div>
        </div>
        {isSeed && (
          <p className="mt-4 inline-block rounded bg-amber-100 px-3 py-1 text-xs text-amber-900">
            Awaiting first entry — counters will populate after the next publish run.
          </p>
        )}
      </header>

      {/* Big counters */}
      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <BigStat label="blogs" value={t?.blogs ?? 0} />
        <BigStat label="videos" value={t?.videos ?? 0} />
        <BigStat label="reels" value={t?.reels ?? 0} />
        <BigStat label="shorts" value={t?.shorts ?? 0} />
      </section>

      {/* Streak + total + last publish */}
      <section className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <p className="text-xs uppercase tracking-wider text-muted">Streak</p>
          <p className="mt-2 font-serif text-3xl tabular">{status?.streak_days ?? 0}<span className="ml-1 text-base text-muted">days</span></p>
        </Card>
        <Card>
          <p className="text-xs uppercase tracking-wider text-muted">Total publishes</p>
          <p className="mt-2 font-serif text-3xl tabular">{totalPublishes}</p>
        </Card>
        <Card>
          <p className="text-xs uppercase tracking-wider text-muted">Last publish</p>
          <p className="mt-2 font-serif text-xl tabular">{fmtTime(status?.last_publish_at)}</p>
        </Card>
      </section>

      {/* Today */}
      <section className="mt-12">
        <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-muted">
          Today — {status?.today?.date ?? "—"}
        </h2>
        {status?.today?.published?.length ? (
          <ul className="space-y-2">
            {status.today.published.map((item, i) => (
              <PublishedRow key={i} item={item} />
            ))}
          </ul>
        ) : (
          <p className="text-muted">No entries processed today yet.</p>
        )}
      </section>

      {/* Recent history */}
      {grouped.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-muted">
            Recent days
          </h2>
          <div className="space-y-6">
            {grouped.slice(0, 7).map(({ date, items }) => (
              <div key={date}>
                <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted tabular">{date}</p>
                <ul className="space-y-1.5">
                  {items.map((item, i) => (
                    <PublishedRow key={i} item={item} compact />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Platforms */}
      <section className="mt-12">
        <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-muted">
          Active platforms ({status?.totals?.platforms_active ?? 9})
        </h2>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {["LinkedIn", "Dev.to", "Hashnode", "WordPress", "Blogger", "Medium", "Instagram", "YouTube Video", "YouTube Short"].map((p) => (
            <div key={p} className="rounded border border-black/10 bg-white px-3 py-2 text-center text-sm">
              {p}
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mt-12 rounded-lg bg-white/60 p-6 ring-1 ring-black/5">
        <h2 className="mb-3 text-sm font-medium uppercase tracking-wider text-muted">
          How it works
        </h2>
        <p className="text-sm leading-relaxed">
          A Python watcher on Windows monitors a journal <code className="rounded bg-neutral-200 px-1 py-0.5 text-xs">.docx</code> file (synced via OneDrive
          so it can be edited from any device). Each new timestamped entry triggers the engine: Groq's Llama 3.3 70B
          expands the entry into five content formats; MoviePy renders an animated 1080×1920 reel frame-by-frame;
          Cloudinary hosts the video; nine publishers fan out to all platforms with OAuth-managed authentication.
          Master blog finalized nightly at 11:30 PM. Idle-day handler keeps the streak alive. Health agent checks
          the system every 30 minutes and auto-restarts the watcher if it crashes.
        </p>
        <p className="mt-3 text-sm text-muted">
          Source (private):{" "}
          <a className="underline" href="https://github.com/rajputdev77-art/soul-in-motion" target="_blank" rel="noreferrer">
            github.com/rajputdev77-art/soul-in-motion
          </a>
          {" "}· Live data feed:{" "}
          <a className="underline" href="https://github.com/rajputdev77-art/live-data" target="_blank" rel="noreferrer">
            live-data
          </a>
        </p>
      </section>

      <footer className="mt-16 border-t border-black/10 pt-6 text-xs text-muted">
        Built by <a className="underline" href="https://dev-portfolio-dun-theta.vercel.app" target="_blank" rel="noreferrer">Dev Rajput</a>.
        This page re-validates every 60 seconds.
      </footer>
    </main>
  );
}

function BigStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg bg-white p-5 ring-1 ring-black/5 transition hover:ring-black/10">
      <p className="font-serif text-5xl tabular">{value.toLocaleString()}</p>
      <p className="mt-2 text-xs uppercase tracking-widest text-muted">{label}</p>
    </div>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <div className="rounded-lg border border-black/10 bg-white p-5">{children}</div>;
}

function PublishedRow({ item, compact = false }: { item: PublishedItem; compact?: boolean }) {
  const meta = PLATFORM_META[item.platform] || { label: item.platform, bucket: "post" };
  const dotColor = {
    blogs: "bg-blue-500",
    videos: "bg-red-500",
    reels: "bg-pink-500",
    shorts: "bg-orange-500",
    post: "bg-emerald-500",
  }[meta.bucket];

  return (
    <li className={`flex items-center gap-3 rounded ${compact ? "" : "border border-black/5 bg-white px-3 py-2"}`}>
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotColor}`} />
      <span className="w-24 shrink-0 text-sm">{meta.label}</span>
      {item.url ? (
        <a href={item.url} target="_blank" rel="noreferrer" className="truncate text-sm underline-offset-2 hover:underline">
          {item.url.replace(/^https?:\/\//, "")}
        </a>
      ) : (
        <span className="truncate text-sm text-muted">posted</span>
      )}
      <span className="ml-auto shrink-0 text-xs text-muted tabular">{fmtDate(item.at)}</span>
    </li>
  );
}
