import type { Analysis, Span } from "@/shared/schema/analysis";

export type MarkKind = "key" | "deadline" | "flag";

export interface Mark extends Span {
  /** e.g. "deadline-0": the item it comes from. Also used for #mark-… and #note-… links. */
  id: string;
  kind: MarkKind;
  label: string;
  /** 1, 2, 3… in the order the marks appear in the document. */
  number: number;
}

/** When two quotes overlap, the more important one gets the highlight. */
const PRIORITY: Record<MarkKind, number> = { flag: 3, deadline: 2, key: 1 };

export interface Marks {
  marks: Mark[];
  /** Item id → the mark to jump to (its own, or the one that covers it). */
  anchorFor: Map<string, string>;
  /** Items whose quote wasn't found in the document. */
  unmatched: number;
}

export function buildMarks(analysis: Analysis): Marks {
  const candidates: Omit<Mark, "number">[] = [];
  let unmatched = 0;
  const add = (id: string, kind: MarkKind, label: string, span: Span | null, quote: string) => {
    if (span) candidates.push({ id, kind, label, ...span });
    else if (quote.trim()) unmatched++;
  };

  analysis.redFlags.forEach((item, i) =>
    add(`flag-${i}`, "flag", item.issue, item.span, item.sourceQuote),
  );
  analysis.deadlines.forEach((item, i) =>
    add(`deadline-${i}`, "deadline", item.description, item.span, item.sourceQuote),
  );
  analysis.keyPoints.forEach((item, i) =>
    add(`key-${i}`, "key", item.title, item.span, item.sourceQuote),
  );
  analysis.amounts.forEach((item, i) =>
    add(`amount-${i}`, "key", `${item.label}: ${item.value}`, item.span, item.sourceQuote),
  );

  const byImportance = [...candidates].sort(
    (a, b) => PRIORITY[b.kind] - PRIORITY[a.kind] || a.start - b.start,
  );
  const kept: Omit<Mark, "number">[] = [];
  const anchorFor = new Map<string, string>();
  for (const candidate of byImportance) {
    const covering = kept.find((k) => candidate.start < k.end && k.start < candidate.end);
    if (covering) {
      anchorFor.set(candidate.id, covering.id);
    } else {
      kept.push(candidate);
      anchorFor.set(candidate.id, candidate.id);
    }
  }

  const marks = kept
    .sort((a, b) => a.start - b.start)
    .map((mark, index) => ({ ...mark, number: index + 1 }));
  return { marks, anchorFor, unmatched };
}
