import type { Analysis } from "@/shared/schema/analysis";

export interface SummaryLabels {
  heading: string;
  urgencyLabel: string;
  urgency: string;
  deadlines: string;
  nextSteps: string;
  noDate: string;
  footer: string;
  formatDate: (iso: string) => string;
}

/**
 * A short plain-text summary for WhatsApp, copying and reading aloud. Account and ID numbers
 * are already masked by the server. `bold` adds WhatsApp's *bold* marks.
 */
export function summaryText(a: Analysis, l: SummaryLabels, { bold = false } = {}): string {
  const b = (text: string) => (bold ? `*${text}*` : text);
  const lines = [
    b(a.documentType),
    a.summary,
    "",
    `${l.urgencyLabel}: ${l.urgency}. ${a.urgency.reason}`,
  ];

  if (a.deadlines.length) {
    lines.push("", b(l.deadlines));
    for (const d of a.deadlines) {
      const when = d.isoDate ? l.formatDate(d.isoDate) : (d.relativeText ?? l.noDate);
      lines.push(`• ${when}: ${d.description}`);
    }
  }
  if (a.nextSteps.length) {
    lines.push("", b(l.nextSteps));
    a.nextSteps.forEach((step, i) => lines.push(`${i + 1}. ${step.step}`));
  }
  lines.push("", `${l.heading}. ${l.footer}`);
  return lines.join("\n");
}
