import type { Metadata } from "next";
import Link from "next/link";
import GeographyGameContainer from "@/modules/geography/components/GeographyGameContainer";

export const metadata: Metadata = {
  title: "Name All 50 US States & Countries Quiz — Fill the Map Game",
  description:
    "Test your memory by naming all 50 US states, 36 Indian states, or world countries. Watch each region light up in green on the vector map as you type.",
  keywords: [
    "name all 50 states",
    "fill the map quiz",
    "name us states game",
    "name all countries",
    "name india states",
    "geography map fill",
  ],
};

export default function NameAllGamePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1300px] flex-col gap-10 px-4 py-8 sm:px-6">
      <section className="text-center">
        <nav className="mb-3 text-xs font-semibold text-muted-foreground">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/geography" className="hover:text-foreground">Geography</Link>
          <span className="mx-2">/</span>
          <span className="text-foreground">Name All (Fill the Map)</span>
        </nav>
        <h1 className="text-3xl font-black text-foreground sm:text-5xl">
          Name All <span className="bg-gradient-to-r from-emerald-400 via-teal-400 to-indigo-400 bg-clip-text text-transparent">States & Countries</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground">
          How many can you name from memory? Type names rapidly to fill the map with green.
        </p>
      </section>

      <section>
        <GeographyGameContainer
          initialDatasetId="us-states"
          initialMode="name-all"
          allowedDatasets={["us-states", "india-states"]}
          allowedModes={["guess-map", "find-map", "name-all"]}
        />
      </section>
    </main>
  );
}
