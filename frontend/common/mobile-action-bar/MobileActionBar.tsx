"use client";

import { ArrowRight, Camera, FileUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import {
  CAMERA_INPUT_ID,
  FILE_INPUT_ID,
  UPLOAD_AREA_ID,
} from "@/frontend/pages/home/upload-area/ids";
import { useDocument } from "@/frontend/state/document-store";
import { Button } from "@/frontend/ui/Button";
import { Icon } from "@/frontend/ui/Icon";
import clsx from "clsx";
import { useRouter } from "@/shared/languages/navigation";

/**
 * Thumb-reach bar on phones. Opens the same file pickers as the upload area,
 * and hides itself while the upload area is on screen.
 */
export function MobileActionBar() {
  const t = useTranslations("mobileBar");
  const router = useRouter();
  const { inputs } = useDocument();
  const [uploadVisible, setUploadVisible] = useState(true);

  useEffect(() => {
    const target = document.getElementById(UPLOAD_AREA_ID);
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry) setUploadVisible(entry.isIntersecting);
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const open = (id: string) => document.getElementById(id)?.click();

  return (
    <nav
      aria-label={t("label")}
      inert={uploadVisible}
      className={clsx(
        "fixed inset-x-0 bottom-0 z-30 flex gap-3 border-t border-rule bg-paper px-4 pt-3 pb-safe transition-transform duration-(--duration-calm) ease-(--ease-out-soft) md:hidden",
        uploadVisible && "translate-y-full",
      )}
    >
      {inputs.length > 0 ? (
        <Button className="min-h-14 flex-1" onClick={() => router.push("/check")}>
          {t("read")}
          <Icon icon={ArrowRight} size={24} className="rtl:rotate-180" />
        </Button>
      ) : (
        <>
          <Button className="min-h-14 flex-1" onClick={() => open(CAMERA_INPUT_ID)}>
            <Icon icon={Camera} size={24} />
            {t("takePhoto")}
          </Button>
          <Button variant="secondary" className="min-h-14" onClick={() => open(FILE_INPUT_ID)}>
            <Icon icon={FileUp} size={24} />
            {t("upload")}
          </Button>
        </>
      )}
    </nav>
  );
}
