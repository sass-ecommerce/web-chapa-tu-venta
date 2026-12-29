"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

import { NAV_ITEMS } from "@/components/panel/nav-items";
import { UserMenu } from "@/components/panel/user-menu";
import { Logo } from "@/components/shared/logo";
import { StoreLogo } from "@/components/shared/store-logo";
import { STORE_WEB_DOMAIN } from "@/lib/config/constants";
import type { SessionUser, Tenant } from "@/lib/types/session";
import { storeUrl } from "@/lib/utils/store-links";
import { cn } from "@/lib/utils/utils";

/** Contenido del menú: lo usan la barra lateral y el menú del celular. */
export function PanelNav({
  user,
  tenant,
  onNavigate,
}: {
  user: SessionUser;
  tenant: Tenant;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col gap-6 px-3 py-5">
      <Logo className="px-2" />

      <a
        href={storeUrl(tenant.domain)}
        target="_blank"
        rel="noreferrer"
        className="group hover:border-primary/40 bg-card focus-visible:ring-ring/50 flex items-center gap-3 rounded-xl border p-2.5 transition-colors outline-none focus-visible:ring-3"
      >
        <StoreLogo store={tenant} className="size-9 rounded-lg text-xs" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold">
            {tenant.name}
          </span>
          <span className="text-muted-foreground flex items-center gap-0.5 text-xs">
            Ver mi tienda
            <ArrowUpRight
              aria-hidden
              className="size-3 transition-transform group-hover:translate-x-px group-hover:-translate-y-px"
            />
          </span>
          <span className="sr-only">
            {tenant.domain}.{STORE_WEB_DOMAIN}, se abre en otra pestaña
          </span>
        </span>
      </a>

      <nav aria-label="Principal" className="flex-1">
        <ul className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "focus-visible:ring-ring/50 flex h-10 items-center gap-3 rounded-lg px-4 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-inset",
                    active
                      ? "price-tag bg-tag text-tag-foreground rounded-l-none font-bold"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <Icon aria-hidden className="size-4.5" />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <UserMenu user={user} onNavigate={onNavigate} />
    </div>
  );
}
