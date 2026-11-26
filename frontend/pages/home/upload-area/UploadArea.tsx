"use client";

import { ArrowRight, Camera, FileUp, LockKeyhole } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState, type ChangeEvent, type DragEvent } from "react";
import { addFiles, useDocument, type AddProblem } from "@/frontend/state/document-store";
import { Button, buttonClasses } from "@/frontend/ui/Button";
import { Icon } from "@/frontend/ui/Icon";
import clsx from "clsx";
import { useRouter } from "@/shared/languages/navigation";
import { CAMERA_INPUT_ID, FILE_INPUT_ID, UPLOAD_AREA_ID } from "./ids";
import { PageList } from "./PageList";

/** Photos or PDFs in, page thumbnails, then "Read my document" → the check-text page. */
export function UploadArea({ className }: { className?: string }) {
  const t = useTranslations("home.upload");
  const router = useRouter();
  const { inputs } = useDocument();
  const [dragging, setDragging] = useState(false);
  const [problems, setProblems] = useState<{ name: string; problem: AddProblem }[]>([]);
  const [addedCount, setAddedCount] = useState(0);
  const hasPages = inputs.length > 0;
  const hasPdf = inputs.some((input) => input.kind === "pdf");

  // Load the check page ahead of "Read my document", so it opens instantly.
  useEffect(() => router.prefetch("/check"), [router]);

  const onFiles = (list: FileList | null) => {
    const files = Array.from(list ?? []);
    if (!files.length) return;
    const rejected = addFiles(files);
    setProblems(rejected);
    setAddedCount(files.length - rejected.length);
  };

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    onFiles(event.target.files);
    event.target.value = ""; // so picking the same file again still counts
  };

  const onDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(true);
  };

  const onDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    onFiles(event.dataTransfer.files);
  };

  return (
    <section
      id={UPLOAD_AREA_ID}
      aria-labelledby="upload-title"
      className={clsx("rounded-md bg-paper-raised shadow-sheet", className)}
    >
      <div
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={clsx(
          "m-2 rounded-sm border border-dashed border-rule-strong px-5 py-8 transition-colors duration-(--duration-calm) sm:px-8 sm:py-10",
          dragging && "border-accent bg-accent-soft",
        )}
      >
        <h2 id="upload-title" className="text-h3">
          {hasPages ? t("pagesTitle") : t("title")}
        </h2>

        {/* The real inputs stay in the page at all times so every label can open them. */}
        <input
          id={CAMERA_INPUT_ID}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={onChange}
          className="peer/camera sr-only"
        />
        <input
          id={FILE_INPUT_ID}
          type="file"
          accept="image/*,application/pdf"
          multiple
          onChange={onChange}
          className="peer/file sr-only"
        />

        {hasPages && (
          <div className="mt-6">
            <PageList inputs={inputs} />
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <label
            htmlFor={CAMERA_INPUT_ID}
            className={buttonClasses(
              hasPages ? "secondary" : "primary",
              "min-h-14 text-body peer-focus-visible/camera:outline-3 peer-focus-visible/camera:outline-offset-3 peer-focus-visible/camera:outline-focus",
            )}
          >
            <Icon icon={Camera} size={24} />
            {hasPages ? t("addPage") : t("takePhoto")}
          </label>
          <label
            htmlFor={FILE_INPUT_ID}
            className={buttonClasses(
              "secondary",
              "min-h-14 text-body peer-focus-visible/file:outline-3 peer-focus-visible/file:outline-offset-3 peer-focus-visible/file:outline-focus",
            )}
          >
            <Icon icon={FileUp} size={24} />
            {hasPages ? t("addFile") : t("chooseFile")}
          </label>
        </div>

        {!hasPages && (
          <p className="mt-4 hidden text-small text-ink-muted md:block" aria-hidden>
            {dragging ? t("dropNow") : t("dropHint")}
          </p>
        )}
        <p className="mt-2 text-caption text-ink-faint">
          {t("formats")} {hasPdf && t("pdfNote")}
        </p>

        <div role="status" className="mt-4 space-y-1 text-small empty:hidden">
          {addedCount > 0 && (
            <p className="font-semibold text-accent">{t("added", { count: addedCount })}</p>
          )}
          {problems.map(({ name, problem }) => (
            <p key={name + problem} className="text-urgent">
              {t(`problems.${problem}`, { name })}
            </p>
          ))}
        </div>

        {hasPages && (
          <Button
            onClick={() => router.push("/check")}
            className="mt-6 min-h-14 w-full text-body sm:w-auto"
          >
            {t("read", { count: inputs.length })}
            <Icon icon={ArrowRight} size={24} className="rtl:rotate-180" />
          </Button>
        )}
      </div>

      <p className="flex items-start gap-2 px-6 pt-2 pb-4 text-small text-ink-muted sm:px-8">
        <Icon icon={LockKeyhole} className="mt-0.5 shrink-0 text-accent" />
        {t("privacy")}
      </p>
    </section>
  );
}
