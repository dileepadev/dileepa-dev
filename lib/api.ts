/**
 * The API client.
 *
 * Two things worth knowing before changing anything here.
 *
 * **Failure is a decision, not a default.** v1 resolved every call to `null`
 * or `[]` on error, so a broken endpoint rendered an empty section and looked
 * like missing content. Each call now says which it wants: `degrade` returns a
 * fallback and logs, `require` throws so the route's `error.tsx` renders. The
 * homepage degrades - a missing videos section beats a blank page. A blog post
 * or a project detail page requires: a 404 is honest, an empty article is not.
 *
 * **Collections are enveloped.** `{ items, total, limit, offset }` on every
 * resource. `fetchPage` unwraps it; nothing else should reach into `.items`.
 */

import { cache } from "react";
import type {
  About,
  ApiErrorBody,
  BlogEngagement,
  BlogPost,
  CommentPosted,
  CommentThread,
  PublicComment,
  Community,
  ContactRequest,
  ContactResult,
  Education,
  EventRecord,
  Experience,
  GalleryPhoto,
  Page,
  Pillar,
  Project,
  ReactionKind,
  SpeakingTopic,
  Tool,
  Video,
} from "./api-types";
import { compareRecency } from "./listing";
import { getYouTubeDuration } from "./youtube";

/**
 * Hosts where plaintext HTTP is the normal, correct thing.
 */
const LOCAL_HOSTS = new Set([
  "localhost",
  "127.0.0.1",
  "[::1]",
  "::1",
  "host.docker.internal",
]);

/**
 * `NEXT_PUBLIC_API_URL` as requests will actually use it.
 *
 * Two corrections, for mistakes that are nearly invisible in a dotenv file and
 * total in effect:
 *
 * 1. **A trailing slash.** Every endpoint here starts with `/`, so
 *    `https://api.dileepa.dev/` builds `https://api.dileepa.dev//projects`,
 *    which the API 404s rather than collapsing. The site would render as
 *    though every collection were empty, with nothing in the console to say
 *    otherwise.
 * 2. **`http://` to a remote host.** This value is inlined into the browser
 *    bundle, so it is not only a plaintext hop - it is mixed content on an
 *    HTTPS page, which browsers block outright. Every client-side fetch on the
 *    blog (views, reactions, comments) would fail with no request sent.
 *
 * Corrected rather than thrown on: throwing here takes down every page over a
 * one-character typo, and the safe value is not in doubt. `apiOrigin()` in
 * next.config.ts derives the CSP `connect-src` from the same variable and
 * normalises to an origin, so the policy agrees with this either way.
 */
function normalizeApiUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, "");

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return trimmed;
  }

  if (url.protocol === "http:" && !LOCAL_HOSTS.has(url.hostname)) {
    url.protocol = "https:";
  }

  return url.href.replace(/\/+$/, "");
}

const API_URL = normalizeApiUrl(
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000",
);

/**
 * In the browser, returns the API base URL.
 *
 * In production and preview deployments on Vercel, requests talk directly to
 * the API origin.
 *
 * During local development (localhost / 127.0.0.1) against a remote production
 * API (e.g. `NEXT_PUBLIC_API_URL=https://api.dileepa.dev`), direct browser
 * fetches are rejected by the remote API's CORS allowlist. Routing them through
 * `/api/proxy` forwards them server-side from Next.js without CORS rejection.
 */
function getClientApiUrl(): string {
  if (typeof window !== "undefined") {
    const hostname = window.location.hostname;
    const isLocal =
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname.endsWith(".local") ||
      hostname.startsWith("192.168.") ||
      hostname.startsWith("10.") ||
      hostname.startsWith("172.");

    const apiIsRemote =
      API_URL.startsWith("http") &&
      !API_URL.includes("localhost") &&
      !API_URL.includes("127.0.0.1");

    if (isLocal && apiIsRemote) {
      return "/api/proxy";
    }
  }
  return API_URL;
}

/**
 * How long a resource may be served stale, in seconds.
 *
 * **A day everywhere, and the number is arithmetic rather than taste.** A page
 * inherits the *smallest* `revalidate` of every fetch in its tree, so the
 * shortest window here sets the window for the whole site - the root layout
 * reads `/about` for the footer and the JSON-LD, which puts one of these
 * numbers on every route there is.
 *
 * The budget is the thing to reason from. This site prerenders ~150 pages, and
 * the traffic that reaches them is almost entirely crawlers walking the
 * sitemap - roughly four human pageviews a day against thousands of requests.
 * A window of length `w` therefore costs about `150 * (24h / w)` regenerations
 * a day, because a crawler comes back long before any window closes:
 *
 * - 300s  →  ~43,000/day.  This is what v2.0.0 shipped, and the site was
 *            rendering on essentially every request.
 * - 3600s →  ~3,600/day, ~108,000/month. At the ~0.2s of Active CPU a render
 *            of this app costs, that is ~6 CPU-hours a month - **still over
 *            the 4-hour Hobby allowance.** v2.0.1 moved here and the usage
 *            kept climbing, which is the whole reason for this change.
 * - 86400 →  ~150/day, ~4,500/month, ~15 CPU-minutes. A 16x margin.
 *
 * An hour looked generous next to five minutes and was never measured against
 * the allowance. A day is, with room for the crawl to get broader.
 *
 * **The staleness costs less than it appears.** A post cannot ship without a
 * deploy anyway - a build reads one commit of the blog repository, and a merge
 * there starts a build - and a deploy rebuilds every page, so blog content is
 * never waiting on a window at all. Only records edited in the
 * admin without a deploy (projects, events, the about record) can lag, and
 * `POST /api/revalidate` purges those on demand instead of waiting a day.
 *
 * The names stay per-resource rather than collapsing to one constant: they
 * record *why* each one may lag, so a resource can be given its own window
 * again without touching the rest.
 */
const REVALIDATE = {
  /** Rarely changes and is edited deliberately. */
  profile: 86400,
  /** Published from the admin, which is also a deploy. */
  content: 86400,
  /** Events gain photos and recordings after the fact. */
  events: 86400,
  /** The blog index is what a reader hits after a post goes out. */
  blog: 86400,
} as const;

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Sent with the blog reads so their cache entries belong to one content commit.
 *
 * Next's fetch cache outlives a deployment, and request headers are part of its
 * key. Without this a rebuild started by a new post could reuse yesterday's
 * list and leave the post off `/blog`, the feed and the sitemap for a day. The
 * API ignores the header.
 */
const BLOG_CACHE_KEY = {
  "X-Content-Ref": process.env.BLOG_CONTENT_REF || "main",
};

interface RequestOptions {
  revalidate?: number;
  headers?: Record<string, string>;
  /** Passed through as a query string; `undefined` values are dropped. */
  query?: Record<string, string | number | boolean | undefined>;
}

function buildUrl(endpoint: string, query?: RequestOptions["query"]): string {
  const url = new URL(`${API_URL}${endpoint}`);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) url.searchParams.set(key, String(value));
  }
  return url.toString();
}

/**
 * Returns the hostname of the configured upstream API (e.g. "api.dileepa.dev" or "localhost:8000").
 */
export function getApiHost(): string {
  try {
    return new URL(API_URL).host;
  } catch {
    return "api.dileepa.dev";
  }
}

/**
 * How long a health probe may be reused, in seconds.
 *
 * Short enough that an outage is noticed in the time it takes to reload, long
 * enough that the fetch is *cached* - which is the property that matters. See
 * `checkApiHealth`.
 */
const HEALTH_REVALIDATE = 30;

/**
 * Keeps the last good render when the API is down during a regeneration
 * (issue #31).
 *
 * An index page whose list comes back empty checks the API's health, and on
 * an outage renders `ApiOfflinePage`. At build that is right - a deploy should
 * not fail because the API blinked. At runtime it was wrong: ISR stored the
 * offline page and served it for the whole day-long window, though the page
 * it replaced was fine. Throwing during a regeneration makes Next discard the
 * attempt and go on serving the last successful render; a request that has no
 * render to fall back to reaches `app/error.tsx`, which shows the same offline
 * screen.
 */
export function keepLastGoodRender(path: string): void {
  if (
    process.env.NODE_ENV === "production" &&
    process.env.NEXT_PHASE !== "phase-production-build"
  ) {
    throw new Error(
      `[api] ${path}: API unavailable while regenerating; keeping the last good render`,
    );
  }
}

/**
 * Checks whether the upstream API is reachable and healthy.
 *
 * Wrapped in React `cache()` so multiple components or server routes can verify
 * upstream connectivity within a single request without generating redundant network probes.
 *
 * **This may not be an uncached fetch.** It was `next: { revalidate: 0 }`, and
 * an uncached fetch inside a route Next is trying to serve from its prerender
 * flips the page static → dynamic *at runtime* - which is not a fallback, it
 * is a thrown error and a 500. On `/blog/[slug]` that meant every unknown slug
 * answered 500 instead of 404, because the probe sat on exactly the path a
 * missing post takes. Scanner traffic (`/blog/robots.txt`, `/blog/${1}`) hit
 * it continuously.
 *
 * Thirty seconds fixes that without weakening the check: the probe is still
 * live enough to catch an outage, and a cached fetch cannot de-opt its caller.
 */
export const checkApiHealth = cache(
  async (): Promise<{ ok: boolean; host: string; error?: string }> => {
    const host = getApiHost();
    try {
      const response = await fetch(buildUrl("/health"), {
        next: { revalidate: HEALTH_REVALIDATE },
        signal: AbortSignal.timeout(3000),
      });
      if (!response.ok) {
        return { ok: false, host, error: `HTTP ${response.status}` };
      }
      return { ok: true, host };
    } catch (error) {
      return { ok: false, host, error: (error as Error).message };
    }
  },
);

async function readError(
  response: Response,
  endpoint: string,
): Promise<ApiError> {
  try {
    const body = (await response.json()) as ApiErrorBody;
    if (body?.error?.code) {
      return new ApiError(
        response.status,
        body.error.code,
        body.error.message,
        body.error.details,
      );
    }
  } catch {
    // A non-JSON error body is still an error; fall through.
  }
  return new ApiError(
    response.status,
    "http_error",
    `${endpoint} returned ${response.status} ${response.statusText}`,
  );
}

/**
 * A 429 is the one status worth waiting out.
 *
 * A production build renders 150 pages across seven workers and asks the API
 * for a distinct URL per post, project and event. React's `cache` deduplicates
 * within a render and Next's fetch cache deduplicates identical URLs, but
 * neither helps a cold build fetching a hundred different ones, so the burst
 * reaches the API as a burst and the API - sixty requests a minute - answers
 * some of it with `rate_limited`.
 *
 * `degrade` then does exactly what it is designed to do: returns the fallback,
 * logs, and lets the build succeed. The result is a page prerendered with an
 * empty state on it. The build reports success and the page is wrong, which is
 * the failure this client was rewritten to stop making silent.
 *
 * Retrying is the honest answer: the API is not broken, it is asking us to
 * slow down. Three attempts with a widening pause, and only for 429 - every
 * other status is a real answer and is returned immediately.
 */
const RATE_LIMIT_RETRIES = 3;
const RATE_LIMIT_BACKOFF_MS = 500;
/**
 * The API allows sixty requests a minute and answers a 429 with
 * `Retry-After: 50`. Honour it: a cap below the window turns the retry into
 * three fast failures and the fallback ships anyway.
 */
const RATE_LIMIT_MAX_WAIT_MS = 60_000;

/** Fetch, throwing `ApiError` on anything that is not a 2xx. */
async function request<T>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<T> {
  const url = buildUrl(endpoint, options.query);
  const init = {
    headers: options.headers,
    next: { revalidate: options.revalidate ?? REVALIDATE.content },
  } as const;

  let response = await fetch(url, init);
  for (
    let attempt = 1;
    response.status === 429 && attempt <= RATE_LIMIT_RETRIES;
    attempt += 1
  ) {
    // `Retry-After` when the API sends one, an exponential pause when it does
    // not. Capped so a genuinely rate-limited build fails in reasonable time
    // rather than hanging on a wall of sleeps.
    const header = Number(response.headers.get("retry-after"));
    const waitMs =
      Number.isFinite(header) && header > 0
        ? Math.min(header * 1000, RATE_LIMIT_MAX_WAIT_MS)
        : RATE_LIMIT_BACKOFF_MS * 2 ** (attempt - 1);
    await new Promise((resolve) => setTimeout(resolve, waitMs));
    response = await fetch(url, init);
  }

  if (!response.ok) throw await readError(response, endpoint);
  return (await response.json()) as T;
}

/**
 * Fetch, falling back rather than throwing.
 *
 * The fallback is logged with the endpoint that produced it, because the whole
 * failure mode of the v1 client was that a blank section looked deliberate.
 */
async function degrade<T>(
  endpoint: string,
  fallback: T,
  options: RequestOptions = {},
): Promise<T> {
  try {
    return await request<T>(endpoint, options);
  } catch (error) {
    const reason =
      error instanceof ApiError ? `${error.code}: ${error.message}` : error;
    console.warn(`[api] ${endpoint} failed, degrading to a fallback -`, reason);
    return fallback;
  }
}

/**
 * A 200 is not proof the body is the right shape.
 *
 * v1 returned a bare array from its collection endpoints. Reading `.items` off
 * one yields `undefined`, and the crash lands wherever the caller first maps
 * over it - a stack trace pointing at a page component for a problem that is
 * two layers away. Checking here turns that into an `ApiError` naming the
 * endpoint, which `degrade` then handles like any other failure.
 */
function assertPage<T>(endpoint: string, body: unknown): Page<T> {
  const page = body as Page<T> | undefined;
  if (!page || !Array.isArray(page.items)) {
    throw new ApiError(
      200,
      "unexpected_shape",
      `${endpoint} did not return { items, total, limit, offset }. ` +
        `This is the v1 bare-array shape - check NEXT_PUBLIC_API_URL points at the v2 API.`,
    );
  }
  return page;
}

async function fetchPage<T>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<Page<T>> {
  return assertPage<T>(endpoint, await request<unknown>(endpoint, options));
}

async function degradePage<T>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<T[]> {
  const empty: Page<T> = { items: [], total: 0, limit: 0, offset: 0 };
  const page = await degrade<Page<T>>(endpoint, empty, {
    ...options,
    // `degrade` catches whatever `request` throws, so the shape check has to
    // happen inside it rather than after.
  }).then((body) => {
    try {
      return assertPage<T>(endpoint, body);
    } catch (error) {
      console.warn(`[api] ${endpoint} -`, (error as Error).message);
      return empty;
    }
  });
  return page.items;
}

/** `null` on a 404, rethrowing anything else. A missing record is not an outage. */
async function optional<T>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<T | null> {
  try {
    return await request<T>(endpoint, options);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

// --- Profile ---------------------------------------------------------------

/**
 * A call that must never be cached, in either direction.
 *
 * `request` is built for build-time reads and defaults to a revalidate window.
 * Engagement is the opposite case: it runs in the browser, the numbers change
 * while the page is open, and a stale count is simply a wrong one. So this
 * skips `request` entirely rather than passing `revalidate: 0` through it and
 * hoping nothing upstream reinstates a default.
 */
async function engagement(
  method: "GET" | "POST",
  endpoint: string,
  body?: unknown,
): Promise<BlogEngagement> {
  const response = await fetch(`${getClientApiUrl()}${endpoint}`, {
    method,
    cache: "no-store",
    ...(body === undefined
      ? {}
      : {
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }),
  });
  if (!response.ok) throw await readError(response, endpoint);
  return (await response.json()) as BlogEngagement;
}

export const api = {
  getAbout: () =>
    degrade<About | null>("/about", null, { revalidate: REVALIDATE.profile }),

  // Newest first by period (`compareRecency`), like the communities: a role
  // added in the admin leads as soon as it is current, whatever `order` it was
  // given. The API sorts by `order`, and a new record arrives with 0 - last.
  getExperiences: async () =>
    (
      await degradePage<Experience>("/experiences", {
        revalidate: REVALIDATE.profile,
      })
    ).sort(compareRecency),

  getEducations: async () =>
    (
      await degradePage<Education>("/educations", {
        revalidate: REVALIDATE.profile,
      })
    ).sort(compareRecency),

  getTools: () =>
    degradePage<Tool>("/tools", { revalidate: REVALIDATE.profile }),

  // Current roles first, then by the most recent end date (`compareRecency`),
  // so every list of communities - the homepage, /communities, the terminal,
  // llms.txt - reads newest first rather than in the admin's manual order.
  getCommunities: async () =>
    (await degradePage<Community>("/communities")).sort(compareRecency),

  getPillars: () =>
    degradePage<Pillar>("/pillars", { revalidate: REVALIDATE.profile }),

  getSpeakingTopics: () =>
    degradePage<SpeakingTopic>("/speaking-topics", {
      revalidate: REVALIDATE.profile,
    }),

  getVideos: async (): Promise<Video[]> => {
    const videos = await degradePage<Video>("/videos");
    if (videos.length === 0) return [];
    return Promise.all(
      videos.map(async (v) => {
        const durationSeconds = await getYouTubeDuration(v.link);
        return { ...v, durationSeconds };
      }),
    );
  },

  /**
   * The video records as stored, without `getVideos`' YouTube lookups - for
   * a surface that counts and lists videos but prints no durations (the
   * terminal profile), so it does not spend a YouTube call per video.
   */
  getVideoRecords: () => degradePage<Video>("/videos"),

  // --- Projects ------------------------------------------------------------

  getProjects: (
    params: {
      featured?: boolean;
      status?: string;
      tag?: string;
      limit?: number;
    } = {},
  ) => degradePage<Project>("/projects", { query: params }),

  /** Throws on anything but a 404, so a detail route can 404 without hiding an outage. */
  getProject: (slug: string) => optional<Project>(`/projects/${slug}`),

  listProjects: (params: { limit?: number; offset?: number } = {}) =>
    fetchPage<Project>("/projects", { query: params }),

  // --- Events --------------------------------------------------------------

  getEvents: (
    params: {
      status?: string;
      type?: string;
      format?: string;
      year?: number;
      tag?: string;
      hasPhotos?: boolean;
      limit?: number;
    } = {},
  ) =>
    degradePage<EventRecord>("/events", {
      query: params,
      revalidate: REVALIDATE.events,
    }),

  getEvent: (slug: string) =>
    optional<EventRecord>(`/events/${slug}`, { revalidate: REVALIDATE.events }),

  listEvents: (params: { limit?: number; offset?: number } = {}) =>
    fetchPage<EventRecord>("/events", {
      query: params,
      revalidate: REVALIDATE.events,
    }),

  // --- Blog ----------------------------------------------------------------

  getBlogs: (
    params: {
      tag?: string;
      series?: string;
      featured?: boolean;
      limit?: number;
    } = {},
  ) =>
    degradePage<BlogPost>("/blogs", {
      query: params,
      revalidate: REVALIDATE.blog,
      headers: BLOG_CACHE_KEY,
    }),

  getBlog: (slug: string) =>
    optional<BlogPost>(`/blogs/${slug}`, {
      revalidate: REVALIDATE.blog,
      headers: BLOG_CACHE_KEY,
    }),

  /** Every post, for the sitemap, the RSS feed and static params. */
  getAllBlogs: async (): Promise<BlogPost[]> => {
    const page = await degrade<Page<BlogPost>>(
      "/blogs",
      { items: [], total: 0, limit: 0, offset: 0 },
      {
        query: { limit: 200 },
        revalidate: REVALIDATE.blog,
        headers: BLOG_CACHE_KEY,
      },
    );
    return page.items;
  },

  // --- Blog engagement -----------------------------------------------------
  //
  // These three run in the browser, not at build time. Post pages are static,
  // so views and reactions are the one part of a post that cannot be baked in.
  //
  // `cache: "no-store"` on all three, and no `next.revalidate`: a cached view
  // count is a wrong view count, and a cached POST is not a POST.

  getEngagement: (slug: string): Promise<BlogEngagement> =>
    engagement("GET", `/blogs/${encodeURIComponent(slug)}/engagement`),

  /**
   * Count a view. Safe to call on every mount.
   *
   * The API de-duplicates per reader per 24 hours, so a reload is a no-op
   * server-side rather than an inflated number. The client guards too, but only
   * as a courtesy - the guarantee is the API's.
   */
  recordView: (slug: string): Promise<BlogEngagement> =>
    engagement("POST", `/blogs/${encodeURIComponent(slug)}/views`),

  /** Set, change, or clear this reader's reaction. `null` clears it. */
  setReaction: (
    slug: string,
    reaction: ReactionKind | null,
  ): Promise<BlogEngagement> =>
    engagement("POST", `/blogs/${encodeURIComponent(slug)}/reactions`, {
      reaction,
    }),

  // --- Comments ------------------------------------------------------------
  //
  // Same reasoning as engagement: the post page is static, the thread is not.
  // Both calls run in the browser and neither may be cached.

  getComments: async (slug: string): Promise<CommentThread[]> => {
    const response = await fetch(
      `${getClientApiUrl()}/blogs/${encodeURIComponent(slug)}/comments`,
      { cache: "no-store" },
    );
    if (!response.ok) throw await readError(response, "/comments");
    return (await response.json()) as CommentThread[];
  },

  /**
   * Post a comment. Appears immediately - there is no approval step.
   *
   * `honeypot` is a field no human can see and therefore never fills in. It is
   * sent as an empty string on every real submission; a value in it marks the
   * caller as a bot, and the API answers 201 with `accepted: false` rather than
   * an error, because telling a bot which field caught it is how it learns.
   */
  postComment: async (
    slug: string,
    input: {
      author: string;
      email?: string;
      body: string;
      parentId?: string | null;
      honeypot?: string;
    },
  ): Promise<CommentPosted> => {
    const response = await fetch(
      `${getClientApiUrl()}/blogs/${encodeURIComponent(slug)}/comments`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          author: input.author,
          email: input.email || null,
          body: input.body,
          parentId: input.parentId ?? null,
          honeypot: input.honeypot ?? "",
        }),
      },
    );
    if (!response.ok) throw await readError(response, "/comments");
    return (await response.json()) as CommentPosted;
  },

  /** Set, change, or clear this reader's reaction to one comment. */
  reactToComment: async (
    slug: string,
    commentId: string,
    reaction: ReactionKind | null,
  ): Promise<PublicComment> => {
    const response = await fetch(
      `${getClientApiUrl()}/blogs/${encodeURIComponent(slug)}/comments/${encodeURIComponent(commentId)}/reactions`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ reaction }),
      },
    );
    if (!response.ok) throw await readError(response, "/comments/reactions");
    return (await response.json()) as PublicComment;
  },

  // --- Contact -------------------------------------------------------------

  sendMessage: async (data: ContactRequest): Promise<ContactResult> => {
    const response = await fetch(`${getClientApiUrl()}/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      cache: "no-store",
    });
    if (!response.ok) throw await readError(response, "/contact");
    return (await response.json()) as ContactResult;
  },
};

/**
 * Every event photo, newest event first, flattened into one list.
 *
 * The API has no `/photos` resource and should not grow one - a photo has no
 * life of its own away from the event it was taken at. So the gallery is
 * composed here from the events that have photos, which `?hasPhotos=true`
 * makes a single query rather than a fetch-and-filter.
 *
 * Within an event the photos keep their author-set `order`; across events the
 * ordering is the event list's, which is most recent first.
 */
export async function getGallery(limit = 24): Promise<GalleryPhoto[]> {
  const events = await api.getEvents({ hasPhotos: true, limit: 40 });

  return events
    .flatMap((event) =>
      [...(event.photos ?? [])]
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .map((photo) => ({
          ...photo,
          eventSlug: event.slug,
          eventTitle: event.title,
          eventDate: event.startAt ?? null,
        })),
    )
    .slice(0, limit);
}

/**
 * Everything the homepage needs, in one round of requests.
 *
 * The hero, About and Contact: roles, courses, communities and
 * projects moved to their own pages, so they are no longer fetched here. The
 * hero's "now" cards need only the newest post, talk and video.
 *
 * Every call here degrades, so one dead endpoint costs one section rather than
 * the page. The console will say which.
 */
export async function getHomepageData() {
  const [about, events, posts, videos] = await Promise.all([
    api.getAbout(),
    api.getEvents({ limit: 1 }),
    api.getBlogs({ limit: 1 }),
    api.getVideos(),
  ]);

  return { about, events, posts, videos };
}
