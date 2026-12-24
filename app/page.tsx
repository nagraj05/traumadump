import { Hero } from "./_landing/hero";
import { Sorting } from "./_landing/sorting";
import { Today } from "./_landing/today";

export default function Home() {
  return (
    <main className="overflow-x-clip">
      <Hero />
      <Sorting />
      <Today />
    </main>
  );
}
