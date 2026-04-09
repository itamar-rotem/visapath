import type { Metadata } from "next";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = { title: "Admin Dashboard" };

export default function AdminDashboardPage() {
  return (
    <>
      <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
      <p className="mt-2 text-muted-foreground">Manage visa corridors, content, and users.</p>
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Corridors", value: "0" },
          { label: "Users", value: "0" },
          { label: "Purchases", value: "0" },
          { label: "SEO Pages", value: "0" },
        ].map((stat) => (
          <Card key={stat.label} className="p-6">
            <p className="text-xs text-muted-foreground">{stat.label}</p>
            <p className="mt-1 text-2xl font-bold text-foreground">{stat.value}</p>
          </Card>
        ))}
      </div>
    </>
  );
}
