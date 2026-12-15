import { SITE_URL } from "@/content/schema";

/**
 * robots.txt, hand-composed.
 *
 * This was a `robots.ts` metadata route, but `MetadataRoute.Robots` has a
 * closed shape — `userAgent`, `allow`, `disallow`, `crawlDelay`, `sitemap`,
 * `host` — and there is no way to emit a `Content-Signal` line through it. A
 * route handler gives full control of the body, at the cost of composing the
 * text ourselves.
 */

/**
 * Crawl policy.
 *
 * The wildcard rule already allows everything, so the named rules below are
 * not strictly required — they are here because several assistant crawlers
 * treat an explicit `Allow` for their own agent as the signal to index a site
 * for answers, and because listing them makes the policy reviewable: if the
 * company later decides it does not want to be quoted by a given engine, the
 * line to change is visible rather than implied by silence.
 *
 * These are retrieval and answer crawlers — the ones that fetch a page in
 * order to cite it. Bulk training scrapers are deliberately not listed.
 */
const ANSWER_ENGINE_AGENTS = [
  "Googlebot",
  "Google-Extended", // Gemini / AI Overviews grounding
  "Bingbot",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-User",
  "Claude-SearchBot",
  "PerplexityBot",
  "Perplexity-User",
  "DuckAssistBot",
  "Applebot",
  "Amazonbot",
  "meta-externalagent",
];

/**
 * Content signals (the Cloudflare / IETF `Content-Signal` convention).
 *
 * A stated preference, not an access control — nothing enforces it. The
 * position it states is the commercial one: be found and be quoted, but do not
 * become training data.
 *
 *   search    — index these pages and link back to them.
 *   ai-input  — quote them in a generated answer, with attribution. That is
 *               the entire purpose of the FAQ and entity schema in
 *               `schema.ts`, so it is deliberately `yes`.
 *   ai-train  — retain them in a training corpus. No: there is no attribution
 *               and no link back in it for the company.
 */
const CONTENT_SIGNAL = "search=yes, ai-input=yes, ai-train=no";

const PREAMBLE = `# Saanso Pharma — crawl policy
#
# Content-Signal below states how this content may be used. As described at
# https://contentsignals.org, "yes" grants the stated use and "no" withholds
# it. Absence of a signal is neither permission nor refusal.
#
#   search=yes     index these pages and link to them
#   ai-input=yes   quote these pages in a generated answer, with attribution
#   ai-train=no    do not retain these pages as model training data`;

const body = [
  PREAMBLE,
  "",
  "User-Agent: *",
  `Content-Signal: ${CONTENT_SIGNAL}`,
  "Allow: /",
  "",
  ...ANSWER_ENGINE_AGENTS.map((agent) => `User-Agent: ${agent}`),
  `Content-Signal: ${CONTENT_SIGNAL}`,
  "Allow: /",
  "",
  `Sitemap: ${SITE_URL}/sitemap.xml`,
  "",
].join("\n");

/** Nothing here varies per request, so let it be built once and cached. */
export const dynamic = "force-static";

export function GET() {
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
