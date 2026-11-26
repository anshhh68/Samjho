"use client";

import { FileText, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { markSaved, openSaved, useDocument } from "@/frontend/state/document-store";
import {
  deleteAllSaved,
  deleteSavedDocument,
  historyAvailable,
  listDocuments,
  type SavedDocument,
} from "@/frontend/state/history";
import { Button } from "@/frontend/ui/Button";
import { Icon } from "@/frontend/ui/Icon";
import { languages, type Locale } from "@/shared/languages/locales";
import { useRouter } from "@/shared/languages/navigation";

type Status = "loading" | "ready" | "unavailable";

/** Documents the person saved in this browser, with open, delete and delete-everything. */
export function History() {
  const t = useTranslations("history");
  const locale = useLocale();
  const router = useRouter();
  const { savedId } = useDocument();
  const [status, setStatus] = useState<Status>("loading");
  const [items, setItems] = useState<SavedDocument[]>([]);
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState("");

  const refresh = useCallback(async () => {
    if (!historyAvailable()) return setStatus("unavailable");
    try {
      setItems(await listDocuments());
      setStatus("ready");
    } catch {
      setStatus("unavailable");
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Load the results page ahead of opening a saved document.
  useEffect(() => router.prefetch("/results"), [router]);

  const open = (item: SavedDocument) => {
    openSaved(item);
    router.push("/results");
  };

  const remove = async (id: string) => {
    await deleteSavedDocument(id);
    if (id === savedId) markSaved(null);
    await refresh();
  };

  const removeAll = async () => {
    await deleteAllSaved();
    markSaved(null);
    setConfirming(false);
    setMessage(t("allDeleted"));
    await refresh();
  };

  const formatDate = (time: number) =>
    new Intl.DateTimeFormat(locale, { dateStyle: "long", timeStyle: "short" }).format(time);

  return (
    <section aria-labelledby="history-title" className="max-w-reading py-10">
      <h1 id="history-title" className="text-h1">
        {t("title")}
      </h1>
      <p className="mt-4 text-lead text-ink-muted">{t("intro")}</p>

      <p role="status" className="mt-4 font-semibold text-accent empty:hidden">
        {message}
      </p>

      {status === "unavailable" && <p className="mt-8 text-ink-muted">{t("unavailable")}</p>}
      {status === "ready" && items.length === 0 && (
        <p className="mt-8 text-ink-muted">{t("empty")}</p>
      )}

      {items.length > 0 && (
        <>
          <ul role="list" className="mt-8 divide-y divide-rule border-y border-rule">
            {items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4">
                <Icon icon={FileText} size={24} className="shrink-0 text-ink-faint" />
                <div className="min-w-0 flex-1">
                  <p className="font-serif text-lead font-semibold">{item.title}</p>
                  <p className="text-small text-ink-faint">
                    {t("savedOn", { date: formatDate(item.savedAt) })} ·{" "}
                    {(Object.keys(item.explanations) as Locale[])
                      .map((code) => languages[code]?.nativeName)
                      .join(", ")}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" onClick={() => open(item)}>
                    {t("open")}
                  </Button>
                  <Button variant="quiet" onClick={() => void remove(item.id)}>
                    <Icon icon={Trash2} />
                    {t("delete")}
                  </Button>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-8 border-l-2 border-urgent py-1 ps-4">
            {confirming ? (
              <>
                <p className="font-semibold">{t("confirmText")}</p>
                <div className="mt-3 flex flex-wrap gap-3">
                  <Button onClick={() => void removeAll()}>{t("confirmDeleteAll")}</Button>
                  <Button variant="secondary" onClick={() => setConfirming(false)}>
                    {t("cancel")}
                  </Button>
                </div>
              </>
            ) : (
              <Button variant="secondary" onClick={() => setConfirming(true)}>
                <Icon icon={Trash2} />
                {t("deleteAll")}
              </Button>
            )}
          </div>
        </>
      )}
    </section>
  );
}
