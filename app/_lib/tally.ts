import { noise } from "./noise";

/** One hand-drawn tally stroke; every fifth crosses the four before it. */
export function strokePath(index: number) {
  const n = index % 5;
  const wobble = (k: number) => (noise(index * 4 + k) - 0.5) * 3;
  if (n === 4) {
    return `M${1 + wobble(0)} ${29 + wobble(1)} L${43 + wobble(2)} ${9 + wobble(3)}`;
  }
  const x = 8 + n * 9;
  return `M${x + wobble(0)} ${4 + wobble(1)} Q${x + wobble(2)} 20 ${x + wobble(3)} ${36 + wobble(1)}`;
}

/** One tilted stroke, like a /, across a 48 x 40 box, to cross something off. */
export function slashPath(seed: number) {
  const wobble = (k: number) => (noise(seed * 4 + k) - 0.5) * 5;
  return `M${37 + wobble(0)} ${4 + wobble(1)} Q${25 + wobble(2)} ${19 + wobble(3)} ${11 + wobble(1)} ${36 + wobble(2)}`;
}
