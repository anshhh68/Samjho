"use client";

import { FileText, RotateCw, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { removeInput, rotateInput, type PageInput } from "@/frontend/state/document-store";
import { Icon } from "@/frontend/ui/Icon";

const iconButton =
  "grid size-12 cursor-pointer place-items-center rounded-sm text-ink-muted hover:bg-paper-sunk hover:text-ink";

/** Thumbnails of the pages added so far, with turn and remove buttons. */
export function PageList({ inputs }: { inputs: PageInput[] }) {
  const t = useTranslations("home.upload");

  return (
    <ol role="list" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {inputs.map((input, index) => {
        const number = index + 1;
        const sideways = input.rotation === 90 || input.rotation === 270;
        return (
          <li key={input.id} className="rounded-sm border border-rule bg-paper p-2">
            <div className="relative grid aspect-3/4 place-items-center overflow-hidden rounded-xs bg-paper-sunk">
              <span className="flex flex-col items-center gap-1 text-ink-faint">
                <Icon icon={FileText} size={32} />
                {input.kind === "pdf" && <span className="text-caption">{t("pdfLabel")}</span>}
              </span>
              {input.previewUrl && (
                // Blob URLs can't go through next/image; these are local previews.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={input.previewUrl}
                  alt=""
                  onError={(event) => {
                    event.currentTarget.hidden = true;
                  }}
                  style={{
                    transform: `rotate(${input.rotation}deg) scale(${sideways ? 0.75 : 1})`,
                  }}
                  className="absolute inset-0 size-full bg-paper-sunk object-contain transition-transform duration-(--duration-calm)"
                />
              )}
            </div>

            <p className="mt-2 ps-1 text-small font-semibold">{t("pageLabel", { number })}</p>
            <p className="truncate ps-1 text-caption text-ink-faint">{input.name}</p>
            <div className="-mb-1 flex justify-end">
              {input.kind === "image" && (
                <button type="button" onClick={() => rotateInput(input.id)} className={iconButton}>
                  <Icon icon={RotateCw} label={t("rotate", { number })} />
                </button>
              )}
              <button type="button" onClick={() => removeInput(input.id)} className={iconButton}>
                <Icon icon={Trash2} label={t("remove", { number })} />
              </button>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
