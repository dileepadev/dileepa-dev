/**
 * Which commit of the blog repository a build reads.
 *
 * `BLOG_CONTENT_REF` names a branch, normally `main`. `next.config.ts` turns it
 * into the commit that branch points at when a build starts and compiles that
 * SHA in, so every page of a build, and every page it regenerates later, reads
 * the same commit. Publishing a post is then only a rebuild, which
 * `blog-dileepa-dev` starts after a merge (issue #36).
 *
 * A full SHA is used as it is. Set one to hold the site at an older commit.
 */

const FULL_SHA = /^[0-9a-f]{40}$/;
const ATTEMPTS = 4;
const BACKOFF_MS = 500;

export async function resolveContentRef(
  repo: string,
  ref: string,
  token?: string,
): Promise<string> {
  if (FULL_SHA.test(ref)) return ref;

  const url = `https://api.github.com/repos/${repo}/commits/${encodeURIComponent(ref)}`;
  let reason = "";

  for (let attempt = 0; attempt < ATTEMPTS; attempt += 1) {
    if (attempt > 0) {
      const waitMs = BACKOFF_MS * 2 ** (attempt - 1);
      await new Promise((resolve) => setTimeout(resolve, waitMs));
    }
    try {
      const response = await fetch(url, {
        cache: "no-store",
        headers: {
          Accept: "application/vnd.github.sha",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (response.ok) {
        const sha = (await response.text()).trim();
        if (FULL_SHA.test(sha)) return sha;
        reason = "the response was not a commit SHA";
        break;
      }
      reason = `GitHub returned ${response.status}`;
      // A missing branch or a refused token is an answer; asking again is not.
      if (response.status !== 429 && response.status < 500) break;
    } catch (error) {
      reason = error instanceof Error ? error.message : String(error);
    }
  }

  // Failing keeps the last good deployment live. Building from an unresolved
  // branch could mix two commits in one build.
  throw new Error(
    `Could not resolve BLOG_CONTENT_REF (${ref}) in ${repo}: ${reason}.`,
  );
}
