import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <Link href="/" className="mb-8 text-2xl font-bold text-primary">VisaPath</Link>
      <div className="w-full max-w-md rounded-lg border border-border bg-surface p-8 shadow-sm">
        {children}
      </div>
    </div>
  );
}
