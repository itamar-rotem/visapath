import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Product</h3>
            <ul className="mt-4 space-y-2">
              <li><Link href="/visa" className="text-sm text-muted-foreground hover:text-foreground">Visa Guides</Link></li>
              <li><Link href="/forms/ds-160" className="text-sm text-muted-foreground hover:text-foreground">DS-160 Assistant</Link></li>
              <li><Link href="/processing-times" className="text-sm text-muted-foreground hover:text-foreground">Processing Times</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">Resources</h3>
            <ul className="mt-4 space-y-2">
              <li><Link href="/blog" className="text-sm text-muted-foreground hover:text-foreground">Blog</Link></li>
              <li><Link href="/faq" className="text-sm text-muted-foreground hover:text-foreground">FAQ</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">Legal</h3>
            <ul className="mt-4 space-y-2">
              <li><Link href="/privacy" className="text-sm text-muted-foreground hover:text-foreground">Privacy Policy</Link></li>
              <li><Link href="/terms" className="text-sm text-muted-foreground hover:text-foreground">Terms of Service</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">Disclaimer</h3>
            <p className="mt-4 text-xs text-muted-foreground">
              VisaPath provides informational guidance only. It is not a law firm and does not provide legal advice. Always verify requirements with the official embassy or consulate website.
            </p>
          </div>
        </div>
        <div className="mt-8 border-t border-border pt-8 text-center">
          <p className="text-xs text-muted-foreground">&copy; {new Date().getFullYear()} VisaPath. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
