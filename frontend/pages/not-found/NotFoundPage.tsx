import { useTranslations } from "next-intl";
import { Link } from "@/shared/languages/navigation";
import { buttonClasses } from "@/frontend/ui/Button";

export default function NotFoundPage() {
  const t = useTranslations("notFound");

  return (
    <div className="mx-auto max-w-page px-4 py-24 sm:px-6 lg:px-8">
      <h1 className="text-h1">{t("title")}</h1>
      <p className="mt-4 max-w-reading text-lead text-ink-muted">{t("body")}</p>
      <Link href="/" className={buttonClasses("secondary", "mt-8")}>
        {t("home")}
      </Link>
    </div>
  );
}
