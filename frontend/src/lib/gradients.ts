// Stable, colorful fallbacks for items without a (working) image.
const GRADIENTS = [
  "from-emerald-400 via-teal-500 to-cyan-600",
  "from-amber-300 via-orange-400 to-rose-500",
  "from-sky-400 via-blue-500 to-indigo-600",
  "from-lime-300 via-emerald-500 to-teal-700",
  "from-fuchsia-400 via-pink-500 to-orange-400",
  "from-teal-300 via-cyan-500 to-sky-700",
];

export function gradientFor(seed: string) {
  let hash = 0;
  for (const ch of seed) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return GRADIENTS[Math.abs(hash) % GRADIENTS.length];
}
