"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "My Applications", icon: "📋" },
  { href: "/dashboard/profile", label: "Profile", icon: "👤" },
  { href: "/dashboard/purchases", label: "Purchases", icon: "💳" },
];

export function DashboardSidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden w-64 border-r border-border bg-surface lg:block">
      <div className="flex h-16 items-center border-b border-border px-6">
        <Link href="/" className="text-lg font-bold text-primary">VisaPath</Link>
      </div>
      <nav className="space-y-1 p-4">
        {navItems.map((item) => (
          <Link key={item.href} href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
              pathname === item.href
                ? "bg-primary/10 text-primary font-medium"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}>
            <span>{item.icon}</span>{item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
