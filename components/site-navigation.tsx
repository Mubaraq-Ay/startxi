"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home" },
  { href: "/teams", label: "Teams" },
  { href: "/studio", label: "Lineup Studio" },
  { href: "/templates", label: "Templates" },
];

export function SiteNavigation() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main navigation" className="flex flex-wrap gap-x-[clamp(0.75rem,4vw,2.5rem)]">
      {links.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href || (href !== "/" && pathname.startsWith(`${href}/`)) ? "page" : undefined}
          className="flex min-h-11 items-center border-b-2 border-transparent text-sm font-semibold whitespace-nowrap text-muted-foreground hover:text-foreground aria-[current=page]:border-[#627e29] aria-[current=page]:text-foreground sm:min-h-[68px]"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
