import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import clsx from "clsx";
import { Section } from "../Section";
import type { Mark, MarkKind } from "./marks";

const MARK_CLASS: Record<MarkKind, string> = {
  key: "hl-key",
  deadline: "hl-deadline",
  flag: "hl-flag",
};

/** Splits the document into plain text and highlighted marks, in order. */
function annotate(text: string, marks: Mark[]): ReactNode[] {
  const parts: ReactNode[] = [];
  let at = 0;
  for (const mark of marks) {
    if (mark.start > at) parts.push(text.slice(at, mark.start));
    parts.push(
      <mark
        key={mark.id}
        id={`mark-${mark.id}`}
        className={clsx(MARK_CLASS[mark.kind], "scroll-mt-24 bg-transparent text-ink")}
      >
        {text.slice(mark.start, mark.end)}
        <a
          href={`#note-${mark.id}`}
          className="ms-0.5 align-super text-caption font-semibold no-underline"
          aria-label={`${mark.number}: ${mark.label}`}
        >
          {mark.number}
        </a>
      </mark>,
    );
    at = mark.end;
  }
  parts.push(text.slice(at));
  return parts;
}

/**
 * The original text like an annotated paper: highlighted clauses in the text, numbered notes
 * in the margin. Each note links to its mark and back.
 */
export function OriginalDocument({
  text,
  lang,
  marks,
  unmatched,
}: {
  text: string;
  lang: string;
  marks: Mark[];
  unmatched: number;
}) {
  const t = useTranslations("results.original");
  const tSection = useTranslations("results.sections");
  const legend: [MarkKind, string][] = [
    ["key", t("legendKey")],
    ["deadline", t("legendDeadline")],
    ["flag", t("legendFlag")],
  ];

  return (
    <Section id="original" title={tSection("original")} wide>
      <p className="max-w-reading text-ink-muted">{t("intro")}</p>
      <ul role="list" className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-small">
        {legend.map(([kind, label]) => (
          <li key={kind}>
            <span className={MARK_CLASS[kind]}>{label}</span>
          </li>
        ))}
      </ul>
      {unmatched > 0 && (
        <p className="mt-2 text-small text-ink-faint">{t("unmatched", { count: unmatched })}</p>
      )}

      <div className="mt-6 grid gap-8 xl:grid-cols-12">
        <div className="rounded-md bg-paper-raised p-5 shadow-sheet sm:p-8 xl:col-span-8">
          <p className="text-body break-words whitespace-pre-wrap" dir="auto">
            {annotate(text, marks)}
          </p>
        </div>

        {marks.length > 0 && (
          <aside aria-label={t("notes")} className="xl:col-span-4">
            <h3 className="font-sans text-small font-semibold">{t("notes")}</h3>
            <ol role="list" className="mt-2 space-y-1 xl:sticky xl:top-6" lang={lang}>
              {marks.map((mark) => (
                <li key={mark.id} id={`note-${mark.id}`} className="scroll-mt-24">
                  <a
                    href={`#mark-${mark.id}`}
                    className="flex min-h-10 items-baseline gap-3 rounded-sm py-1 text-ink no-underline hover:bg-paper-sunk"
                  >
                    <span className={clsx(MARK_CLASS[mark.kind], "font-semibold tabular-nums")}>
                      {mark.number}
                    </span>
                    <span className="text-small">{mark.label}</span>
                  </a>
                </li>
              ))}
            </ol>
          </aside>
        )}
      </div>
    </Section>
  );
}
