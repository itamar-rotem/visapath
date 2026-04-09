import type { Metadata } from "next";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <>
      <h1 className="text-2xl font-bold text-foreground">My Applications</h1>
      <p className="mt-2 text-muted-foreground">Track and manage your visa applications.</p>
      <div className="mt-8 rounded-lg border border-dashed border-border p-12 text-center">
        <p className="text-muted-foreground">
          No applications yet. Start by finding your visa guide on the{" "}
          <a href="/" className="text-primary hover:underline">homepage</a>.
        </p>
      </div>
    </>
  );
}
