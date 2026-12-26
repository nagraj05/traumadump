import { LegalLinks } from "./_legal/legal-links";
import { Hero } from "./_landing/hero";
import { Sorting } from "./_landing/sorting";
import { Today } from "./_landing/today";

export default function Home() {
  return (
    <main className="overflow-x-clip">
      <Hero />
      <Sorting />
      <Today />
      <footer className="bg-ink px-[4vw] py-5 font-medium text-ink-pale">
        <LegalLinks />
      </footer>
    </main>
  );
}
