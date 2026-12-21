import type { LucideIcon } from "lucide-react";
import {
  Bird,
  Drumstick,
  Egg,
  Footprints,
  LeafyGreen,
  Milk,
  Rabbit,
  Trees,
} from "lucide-react";

export type Accent =
  | "emerald"
  | "amber"
  | "orange"
  | "sky"
  | "violet"
  | "rose"
  | "lime"
  | "teal";

export interface SpeciesFact {
  label: string;
  value: string;
}

export interface Species {
  name: string;
  shortName: string;
  route: string;
  scientificName: string;
  category: string;
  summary: string;
  description: string;
  icon: LucideIcon;
  accent: Accent;
  facts: SpeciesFact[];
  focus: string[];
  feedTypes: string[];
}

export const accentStyles: Record<
  Accent,
  { chip: string; icon: string; hover: string }
> = {
  emerald: {
    chip: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    icon: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    hover:
      "hover:border-emerald-500/40 hover:shadow-lg hover:shadow-emerald-500/10",
  },
  amber: {
    chip: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
    icon: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    hover:
      "hover:border-amber-500/40 hover:shadow-lg hover:shadow-amber-500/10",
  },
  orange: {
    chip: "bg-orange-500/10 text-orange-700 dark:text-orange-300",
    icon: "bg-orange-500/15 text-orange-700 dark:text-orange-300",
    hover:
      "hover:border-orange-500/40 hover:shadow-lg hover:shadow-orange-500/10",
  },
  sky: {
    chip: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
    icon: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
    hover: "hover:border-sky-500/40 hover:shadow-lg hover:shadow-sky-500/10",
  },
  violet: {
    chip: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
    icon: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
    hover:
      "hover:border-violet-500/40 hover:shadow-lg hover:shadow-violet-500/10",
  },
  rose: {
    chip: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
    icon: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
    hover: "hover:border-rose-500/40 hover:shadow-lg hover:shadow-rose-500/10",
  },
  lime: {
    chip: "bg-lime-500/10 text-lime-700 dark:text-lime-300",
    icon: "bg-lime-500/15 text-lime-700 dark:text-lime-300",
    hover: "hover:border-lime-500/40 hover:shadow-lg hover:shadow-lime-500/10",
  },
  teal: {
    chip: "bg-teal-500/10 text-teal-700 dark:text-teal-300",
    icon: "bg-teal-500/15 text-teal-700 dark:text-teal-300",
    hover: "hover:border-teal-500/40 hover:shadow-lg hover:shadow-teal-500/10",
  },
};

export const speciesList: Species[] = [
  {
    name: "Horse",
    shortName: "Horse",
    route: "Horse",
    scientificName: "Equus ferus caballus",
    category: "Equine",
    summary:
      "Forage-first nutrition for horses across maintenance, work, and growth.",
    description:
      "Horse ration design starts with fiber and forage quality, then balances concentrates, energy, protein, and minerals to the horse's age and workload. This page focuses on a safe forage:concentrate ratio and stage-specific nutrient needs.",
    icon: LeafyGreen,
    accent: "emerald",
    facts: [
      { label: "Diet", value: "Forage + concentrates" },
      { label: "Key focus", value: "Fiber, energy, protein" },
      { label: "Life stages", value: "Growing, working, mature" },
    ],
    focus: [
      "Keep forage as the foundation and match concentrates to workload.",
      "Balance energy, crude protein, and digestible fiber for the horse's stage.",
      "Manage calcium, phosphorus, electrolytes, and salt deliberately.",
    ],
    feedTypes: [
      "Pasture and hay",
      "Concentrate feeds",
      "Minerals and supplements",
    ],
  },
  {
    name: "Dairy",
    shortName: "Dairy",
    route: "Dairy",
    scientificName: "Bos taurus (Bos primigenius taurus)",
    category: "Cattle — dairy",
    summary:
      "Lactation-focused nutrition that supports milk yield, udder health, and herd performance.",
    description:
      "Dairy formulation balances energy, protein, minerals, and buffers across lactational stages while protecting feed intake and ration consistency. This page highlights the trade-offs between milk output, cost, and cow health.",
    icon: Milk,
    accent: "amber",
    facts: [
      { label: "Diet", value: "Forage + lactation supports" },
      { label: "Key focus", value: "Energy, protein, minerals" },
      { label: "Stages", value: "Lactating, dry, transition" },
    ],
    focus: [
      "Support milk yield and composition without compromising cow health.",
      "Balance energy, protein, calcium, phosphorus, and buffers.",
      "Maintain consistent rations and monitor intake across stages.",
    ],
    feedTypes: [
      "Forage (hay and silage)",
      "Protein concentrates",
      "Minerals and buffers",
    ],
  },
  {
    name: "Beef",
    shortName: "Beef",
    route: "Beef",
    scientificName: "Bos taurus",
    category: "Cattle — beef",
    summary:
      "Growth- and finishing-oriented rations that improve feed conversion and animal performance.",
    description:
      "Beef nutrition is phased to the animal's production stage, moving from forage-based growth diets to energy-dense finishing rations. This page emphasizes feed conversion, amino acid balance, and disciplined phase transitions.",
    icon: Drumstick,
    accent: "orange",
    facts: [
      { label: "Diet", value: "Forage + energy concentrates" },
      { label: "Key focus", value: "Feed conversion, growth" },
      { label: "Phases", value: "Growing, finishing" },
    ],
    focus: [
      "Phase diets to growth and finishing targets.",
      "Balance energy, crude protein, and key amino acids.",
      "Manage feed cost and conversion without sacrificing health.",
    ],
    feedTypes: [
      "Forage",
      "Energy concentrates",
      "Protein and mineral supplements",
    ],
  },
  {
    name: "Sheep",
    shortName: "Sheep",
    route: "Sheep",
    scientificName: "Ovis aries",
    category: "Small ruminant",
    summary:
      "Efficient forage-based nutrition for sheep across production and life stages.",
    description:
      "Sheep rations work best when forage meets the base requirement and concentrates fill the gap for energy, protein, and minerals. This page accounts for flock stage, lambing, lactation, and growth.",
    icon: Footprints,
    accent: "sky",
    facts: [
      { label: "Diet", value: "Forage + targeted concentrates" },
      { label: "Key focus", value: "Energy, protein, minerals" },
      { label: "Stages", value: "Growing, lactating, flock" },
    ],
    focus: [
      "Use forage as the base and target concentrates to the shortfall.",
      "Account for lambing, lactation, and growth demands.",
      "Keep minerals and water availability consistent.",
    ],
    feedTypes: ["Forage", "Concentrates", "Minerals"],
  },
  {
    name: "Goat",
    shortName: "Goat",
    route: "Goat",
    scientificName: "Capra aries",
    category: "Small ruminant",
    summary:
      "Flexible browse-and-forage nutrition for goats across production and life stages.",
    description:
      "Goats are adaptable browsers, so formulation should reflect forage selection, concentrate intake, and stage needs. This page highlights fiber, protein, and minerals, including the importance of balanced copper and other trace minerals.",
    icon: Trees,
    accent: "violet",
    facts: [
      { label: "Diet", value: "Browse + forage + concentrates" },
      { label: "Key focus", value: "Fiber, protein, trace minerals" },
      { label: "Stages", value: "Milk, meat, growth" },
    ],
    focus: [
      "Reflect browse behavior and forage selection in the ration.",
      "Balance fiber, protein, energy, and trace minerals.",
      "Support milk, meat, or growth goals with stage-specific feeding.",
    ],
    feedTypes: ["Browse and forage", "Concentrates", "Minerals"],
  },
  {
    name: "Poultry — Layer",
    shortName: "Layer",
    route: "Poultry-Layer",
    scientificName: "Gallus gallus domesticus",
    category: "Poultry — layer",
    summary:
      "Layer nutrition for consistent egg production, egg quality, and hen health.",
    description:
      "Layer diets must deliver steady energy, protein, amino acids, and available calcium while maintaining pellet or mash consistency. This page focuses on the calcium and amino acid priorities that shape egg output and quality.",
    icon: Egg,
    accent: "rose",
    facts: [
      { label: "Diet", value: "Grain/seed + protein + calcium" },
      { label: "Key focus", value: "Egg production, calcium" },
      { label: "Goal", value: "Consistent lay" },
    ],
    focus: [
      "Support egg number, egg mass, and shell quality.",
      "Provide available calcium and balanced amino acids.",
      "Keep nutrient density and feed intake consistent.",
    ],
    feedTypes: [
      "Corn/soy base diets",
      "Limestone and calcium sources",
      "Premixes",
    ],
  },
  {
    name: "Poultry — Broiler",
    shortName: "Broiler",
    route: "Poultry-Broiler",
    scientificName: "Gallus gallus domesticus",
    category: "Poultry — broiler",
    summary:
      "High-demand growth nutrition for broilers, balancing energy, protein, and amino acids.",
    description:
      "Broiler formulation follows starter, grower, and finisher phases to support weight gain and feed conversion. This page emphasizes amino acid balance, nutrient density, and phase-appropriate energy levels.",
    icon: Bird,
    accent: "lime",
    facts: [
      { label: "Diet", value: "Starter, grower, finisher" },
      { label: "Key focus", value: "Weight gain, feed conversion" },
      { label: "Goal", value: "Efficient growth" },
    ],
    focus: [
      "Follow starter, grower, and finisher phase requirements.",
      "Balance energy, crude protein, and essential amino acids.",
      "Optimize nutrient density for growth and feed conversion.",
    ],
    feedTypes: [
      "Starter/grower/finisher diets",
      "Mineral and vitamin premixes",
      "Limestone",
    ],
  },
  {
    name: "Rabbit",
    shortName: "Rabbit",
    route: "Rabbit",
    scientificName: "Oryctolagus cuniculus",
    category: "Lagomorph",
    summary:
      "High-fiber, nutrient-dense nutrition for rabbits, supporting gut health and performance.",
    description:
      "Rabbit nutrition prioritizes fiber and continuous gut function while meeting protein, calcium, and energy needs for growth, reproduction, or maintenance. This page focuses on forage-based fiber and balanced pelleted supplementation.",
    icon: Rabbit,
    accent: "teal",
    facts: [
      { label: "Diet", value: "Forage + pellets" },
      { label: "Key focus", value: "Fiber, protein, calcium" },
      { label: "Stages", value: "Growing, breeding, adult" },
    ],
    focus: [
      "Keep fiber and forage intake consistent for gut health.",
      "Balance protein, calcium, and energy to the rabbit's stage.",
      "Use pellets to complement, not replace, a forage-based diet.",
    ],
    feedTypes: ["Forage and hay", "Rabbit pellets", "Minerals"],
  },
];

function requireSpecies(route: string): Species {
  const species = speciesList.find((item) => item.route === route);
  if (!species) {
    throw new Error(`Unknown species route: ${route}`);
  }
  return species;
}

export const horse = requireSpecies("Horse");
export const dairy = requireSpecies("Dairy");
export const beef = requireSpecies("Beef");
export const sheep = requireSpecies("Sheep");
export const goat = requireSpecies("Goat");
export const poultryLayer = requireSpecies("Poultry-Layer");
export const poultryBroiler = requireSpecies("Poultry-Broiler");
export const rabbit = requireSpecies("Rabbit");
