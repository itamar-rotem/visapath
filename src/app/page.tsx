import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <section className="mx-auto max-w-7xl px-4 py-24 text-center sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Your visa application,{" "}
            <span className="text-primary">made clear.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            AI-powered guidance through every step of the visa process.
            Personalized to your nationality, destination, and situation.
          </p>
          <div className="mt-10">
            <Link href="#corridor-selector" className={cn(buttonVariants({ size: "lg" }))}>
              Get My Visa Guide
            </Link>
          </div>
          <div id="corridor-selector" className="mx-auto mt-16 max-w-3xl rounded-lg border border-border bg-surface p-8 text-left">
            <p className="text-center text-muted-foreground">Corridor selector coming in Phase 3</p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
