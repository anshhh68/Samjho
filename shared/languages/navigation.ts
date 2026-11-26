import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

/** Locale-aware versions of Next's Link and router. Use these instead of next/link. */
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
