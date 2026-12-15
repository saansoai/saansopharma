"use client";

import { useEffect } from "react";
import {
  anaestheticAgents,
  certifications,
  company,
  contact,
  formats,
  totalUnits,
} from "@/content/site";

/**
 * WebMCP tool registration.
 *
 * The WebMCP proposal lets a page hand an in-browser agent a set of callable
 * tools through `navigator.modelContext`, so the agent can ask a structured
 * question instead of scraping rendered HTML for it.
 *
 * Two deliberate constraints:
 *
 *  - Every tool answers out of `site.ts`, the same source the visible page
 *    renders from. Nothing here can report a figure the page does not show,
 *    which is the rule the rest of the site's machine-readable surface follows.
 *
 *  - It is pure progressive enhancement. The API is an early proposal and ships
 *    in almost nothing today, so this is wrapped in a feature check and does
 *    nothing at all when absent. It must never be the only route to a fact.
 */

type ToolResult = { content: { type: "text"; text: string }[] };

type ToolDefinition = {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (args: Record<string, unknown>) => Promise<ToolResult> | ToolResult;
};

type ModelContext = {
  registerTool: (tool: ToolDefinition) => void | (() => void);
};

const text = (value: string): ToolResult => ({
  content: [{ type: "text", text: value }],
});

const million = (n: number) => `${Math.round((n / 1_000_000) * 10) / 10}M`;

const tools: ToolDefinition[] = [
  {
    name: "get_company_profile",
    description:
      "Facts about Saanso Pharma as a business: legal name, founding year, what it manufactures, where, and the standards the facility is built to.",
    inputSchema: { type: "object", properties: {} },
    execute: () =>
      text(
        [
          `${company.legalName} (brand: ${company.name}).`,
          `Incorporated ${company.founded}. ${company.positioning}`,
          `Manufacturing: Denduluru Road, Eluru, Andhra Pradesh, India.`,
          `Head office: 1st Floor Q2, Cyber Towers, Hitech City, Hyderabad, Telangana 500081.`,
          `Built to ${certifications.map((c) => c.name).join(", ")} standards. Note the wording: built to these standards, not certified by them.`,
        ].join("\n"),
      ),
  },
  {
    name: "get_manufacturing_capacity",
    description:
      "Installed annual manufacturing capacity, overall or for one fill-finish format. Formats: ampoule, vial, blow-fill-seal, volatile anaesthetics.",
    inputSchema: {
      type: "object",
      properties: {
        format: {
          type: "string",
          description:
            "Optional. One of the format ids or names; omit for the total across all formats.",
        },
      },
    },
    execute: (args) => {
      const query = String(args?.format ?? "").toLowerCase().trim();
      if (query) {
        const match = formats.find(
          (f) =>
            f.id.toLowerCase().includes(query) ||
            f.name.toLowerCase().includes(query),
        );
        if (!match) {
          return text(
            `No format matches "${query}". Available: ${formats.map((f) => f.name).join(", ")}.`,
          );
        }
        return text(
          [
            `${match.name}: ${match.units ? `${million(match.units)} ${match.unitLabel} per annum` : "capacity not published"}.`,
            `Fill range ${match.fillRange}. Container: ${match.attribute}.`,
            match.description,
          ].join("\n"),
        );
      }
      return text(
        [
          `Installed capacity is ${million(totalUnits)}+ units a year across ${formats.length} formats at one site in Eluru:`,
          ...formats.map(
            (f) =>
              `- ${f.name}: ${f.units ? `${million(f.units)} ${f.unitLabel} p.a.` : "not published"}, fill ${f.fillRange}`,
          ),
          `Volatile agents filled: ${anaestheticAgents.map((a) => a.name).join(", ")}.`,
        ].join("\n"),
      );
    },
  },
  {
    name: "get_contact_details",
    description:
      "How to reach Saanso Pharma: business enquiries, careers, phone and LinkedIn.",
    inputSchema: { type: "object", properties: {} },
    execute: () =>
      text(
        [
          `Business enquiries: ${contact.general}`,
          `Careers: ${contact.careers}`,
          `Phone / WhatsApp: ${contact.phoneDisplay}`,
          `LinkedIn: ${contact.social.linkedin}`,
        ].join("\n"),
      ),
  },
];

export function WebMcpTools() {
  useEffect(() => {
    const modelContext = (
      navigator as Navigator & { modelContext?: ModelContext }
    ).modelContext;

    if (typeof modelContext?.registerTool !== "function") return;

    /*
     * `registerTool` may return an unregister function. Collect whatever comes
     * back so navigating away does not leave stale tools registered against a
     * page that no longer exists.
     */
    const teardown: (() => void)[] = [];
    for (const tool of tools) {
      try {
        const undo = modelContext.registerTool(tool);
        if (typeof undo === "function") teardown.push(undo);
      } catch {
        /* An experimental API refusing a tool must never break the page. */
      }
    }

    return () => {
      for (const undo of teardown) {
        try {
          undo();
        } catch {
          /* Nothing useful to do if teardown fails. */
        }
      }
    };
  }, []);

  return null;
}
