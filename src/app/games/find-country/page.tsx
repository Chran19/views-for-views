import type { Metadata } from "next";
import Link from "next/link";
import GeographyGameContainer from "@/modules/geography/components/GeographyGameContainer";

export const metadata: Metadata = {
  title: "Find the Country on the Map — Interactive World Map Game",
  description:
    "Test your spatial precision. Given a country name, click or tap directly on the interactive world map to pinpoint its location.",
  keywords: ["find country on map", "click country quiz", "map location test", "geography map clicker"],
};

export default function FindCountryPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1200px] flex-col gap-10 px-4 py-8 sm:px-6">
      <section className="text-center">
        <nav className="mb-3 text-xs font-semibold text-muted-foreground">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/geography" className="hover:text-foreground">Geography</Link>
          <span className="mx-2">/</span>
          <span className="text-foreground">Find on Map</span>
        </nav>
        <h1 className="text-3xl font-black text-foreground sm:text-5xl">
          Find the Country <span className="text-indigo-400">on the Map</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground">
          We give you a country name. Tap or click on the map to place your pin and score maximum proximity points!
        </p>
      </section>

      <section>
        <GeographyGameContainer
          initialDatasetId="world-countries"
          initialMode="find-map"
          allowedDatasets={["world-countries"]}
          allowedModes={["guess-map", "find-map", "name-all", "shape-quiz", "speed-run", "daily"]}
          showContinentFilter={true}
        />
      </section>
    </main>
  );
}
