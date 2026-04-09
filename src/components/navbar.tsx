import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-surface">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-lg font-bold text-primary">VisaPath</span>
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          <Link href="/visa" className="text-sm text-muted-foreground hover:text-foreground">Visa Guides</Link>
          <Link href="/forms/ds-160" className="text-sm text-muted-foreground hover:text-foreground">DS-160 Assistant</Link>
          <Link href="/blog" className="text-sm text-muted-foreground hover:text-foreground">Blog</Link>
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/login" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>Log in</Link>
          <Link href="/signup" className={cn(buttonVariants({ size: "sm" }))}>Get Started</Link>
        </div>
      </div>
    </header>
  );
}
