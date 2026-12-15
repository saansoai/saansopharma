import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Agent-facing response plumbing.
 *
 * Two jobs, both aimed at automated readers rather than browsers:
 *
 *  1. Advertise the Markdown summary and the sitemap in an RFC 8288 `Link`
 *     header, so a crawler learns they exist from the response to the request
 *     it already made, without having to guess at well-known paths.
 *
 *  2. Serve that Markdown when a client actually asks for it. `llms.txt` is a
 *     few KB of prose against roughly 200 KB of HTML and inlined CSS for the
 *     homepage, so an agent that negotiates it reads the same facts for a
 *     fraction of the tokens.
 *
 * In Next 16 this file is `proxy.ts`, not `middleware.ts` — the convention was
 * renamed and the old name is deprecated.
 */

/** The Markdown summary of the whole site, served from `public/`. */
const MARKDOWN_ALTERNATE = "/llms.txt";

/**
 * Does this client want Markdown over HTML?
 *
 * Deliberately conservative: it requires `text/markdown` *and* the absence of
 * `text/html`. Every browser sends `text/html` in its `Accept`, so a human can
 * never be handed a .txt file by accident; only a client that asked for
 * Markdown specifically — which is what an agent does — gets it.
 */
function prefersMarkdown(accept: string | null): boolean {
  if (!accept) return false;
  const value = accept.toLowerCase();
  return value.includes("text/markdown") && !value.includes("text/html");
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  /*
   * Only the homepage negotiates to Markdown. `llms.txt` describes the site as
   * a whole, so returning it for `/about` would be answering a question the
   * client did not ask — the `Link` header below still points every page at
   * it, which is the honest way to advertise a site-level document.
   */
  if (pathname === "/" && prefersMarkdown(request.headers.get("accept"))) {
    const response = NextResponse.rewrite(
      new URL(MARKDOWN_ALTERNATE, request.url),
    );
    response.headers.set("Content-Type", "text/markdown; charset=utf-8");
    response.headers.set("Vary", "Accept");
    return response;
  }

  const response = NextResponse.next();

  /*
   * ASCII only. A header value is a ByteString, so a non-ASCII character here
   * (an em dash in the title, say) throws on every single request.
   */
  response.headers.set(
    "Link",
    [
      `<${MARKDOWN_ALTERNATE}>; rel="alternate"; type="text/markdown"; title="Saanso Pharma summary for agents"`,
      `</sitemap.xml>; rel="sitemap"; type="application/xml"`,
    ].join(", "),
  );

  /*
   * The homepage's body depends on `Accept`, so caches should key on it.
   *
   * Known limitation: Next overwrites `Vary` with its own router values when
   * it serves a statically prerendered route, so this does not survive on the
   * HTML response and neither does a `headers()` entry in `next.config`. The
   * Markdown response above sets it successfully, and on Vercel this proxy
   * runs ahead of the CDN cache lookup, so negotiation is still decided per
   * request. Left here so the intent is recorded and it starts working if
   * that behaviour changes; the alternative is giving up static rendering of
   * the homepage, which costs far more than it buys.
   */
  if (pathname === "/") response.headers.append("Vary", "Accept");

  return response;
}

export const config = {
  /*
   * Page requests only. Static assets, image optimisation output and the
   * metadata routes gain nothing from a `Link` header and would only pay the
   * proxy's latency.
   */
  matcher: [
    "/((?!_next/static|_next/image|images/|favicon.ico|icon.png|apple-icon.png|robots.txt|sitemap.xml|llms.txt).*)",
  ],
};
