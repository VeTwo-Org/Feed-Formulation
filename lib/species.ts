import type { LucideIcon } from 'lucide-react';
import { Bird, Drumstick, Egg, Footprints, LeafyGreen, Milk, Rabbit, Trees } from 'lucide-react';

export type Accent = 'emerald' | 'amber' | 'orange' | 'sky' | 'violet' | 'rose' | 'lime' | 'teal';

const ENGINE_BACKED_SPECIES_ROUTES = new Set(['Horse']);

/** Only Horse currently has a verified engine-backed formulation path. */
export function isEngineBackedSpecies(route: string): boolean {
  return ENGINE_BACKED_SPECIES_ROUTES.has(route);
}

export type FormulationReadiness = 'engine' | 'demo' | 'no-feed-data';

/** Determines the formulation readiness state shown in badges and CTAs. */
export function getFormulationReadiness(route: string, hasFeedData: boolean): FormulationReadiness {
  if (!hasFeedData) return 'no-feed-data';
  return isEngineBackedSpecies(route) ? 'engine' : 'demo';
}

export const formulationReadinessLabels: Record<FormulationReadiness, string> = {
  engine: 'Engine-backed · feasibility-only',
  demo: 'Demo workspace',
  'no-feed-data': 'No feed data yet',
};

/** Consistent primary CTA label for a species' formulation start page. */
export function getFormulationCtaLabel(route: string): string {
  return isEngineBackedSpecies(route) ? 'Start formulation' : 'Open demo workspace';
}

/** Canonical route for one species' formulation studio. */
export function getFormulationStudioHref(route: string): string {
  return `/formulation/${route}/studio`;
}

/** Resolves a species from a route parameter, case-insensitively. */
export function findSpeciesByRoute(routeParam: string): Species | undefined {
  const normalized = routeParam.trim().toLowerCase();
  return speciesList.find((species) => species.route.toLowerCase() === normalized);
}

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
  image: {
    src: string;
    alt: string;
  };
  accent: Accent;
  facts: SpeciesFact[];
  focus: string[];
  feedTypes: string[];
}

export const accentColors: Record<Accent, string> = {
  emerald: 'var(--species-accent-1)',
  amber: 'var(--species-accent-2)',
  orange: 'var(--species-accent-3)',
  sky: 'var(--species-accent-4)',
  violet: 'var(--species-accent-5)',
  rose: 'var(--species-accent-6)',
  lime: 'var(--species-accent-7)',
  teal: 'var(--species-accent-8)',
};

export const accentStyles: Record<Accent, { chip: string; icon: string; hover: string }> = {
  emerald: {
    chip: 'bg-species-1/10 text-species-1',
    icon: 'bg-species-1/15 text-species-1',
    hover: 'hover:border-species-1/45',
  },
  amber: {
    chip: 'bg-species-2/10 text-species-2',
    icon: 'bg-species-2/15 text-species-2',
    hover: 'hover:border-species-2/45',
  },
  orange: {
    chip: 'bg-species-3/10 text-species-3',
    icon: 'bg-species-3/15 text-species-3',
    hover: 'hover:border-species-3/45',
  },
  sky: {
    chip: 'bg-species-4/10 text-species-4',
    icon: 'bg-species-4/15 text-species-4',
    hover: 'hover:border-species-4/45',
  },
  violet: {
    chip: 'bg-species-5/10 text-species-5',
    icon: 'bg-species-5/15 text-species-5',
    hover: 'hover:border-species-5/45',
  },
  rose: {
    chip: 'bg-species-6/10 text-species-6',
    icon: 'bg-species-6/15 text-species-6',
    hover: 'hover:border-species-6/45',
  },
  lime: {
    chip: 'bg-species-7/10 text-species-7',
    icon: 'bg-species-7/15 text-species-7',
    hover: 'hover:border-species-7/45',
  },
  teal: {
    chip: 'bg-species-8/10 text-species-8',
    icon: 'bg-species-8/15 text-species-8',
    hover: 'hover:border-species-8/45',
  },
};

export const speciesList: Species[] = [
  {
    name: 'Horse',
    shortName: 'Horse',
    route: 'Horse',
    scientificName: 'Equus ferus caballus',
    category: 'Equine',
    summary: 'Forage-first nutrition for horses across maintenance, work, and growth.',
    description:
      "Horse ration design starts with fiber and forage quality, then balances concentrates, energy, protein, and minerals to the horse's age and workload. This page focuses on a safe forage:concentrate ratio and stage-specific nutrient needs.",
    icon: LeafyGreen,
    image: {
      src: '/images/species/horse.jpg',
      alt: 'White horse grazing in a green field',
    },
    accent: 'emerald',
    facts: [
      { label: 'Diet', value: 'Forage + concentrates' },
      { label: 'Key focus', value: 'Fiber, energy, protein' },
      { label: 'Life stages', value: 'Growing, working, mature' },
    ],
    focus: [
      'Keep forage as the foundation and match concentrates to workload.',
      "Balance energy, crude protein, and digestible fiber for the horse's stage.",
      'Manage calcium, phosphorus, electrolytes, and salt deliberately.',
    ],
    feedTypes: ['Pasture and hay', 'Concentrate feeds', 'Minerals and supplements'],
  },
  {
    name: 'Dairy',
    shortName: 'Dairy',
    route: 'Dairy',
    scientificName: 'Bos taurus (Bos primigenius taurus)',
    category: 'Cattle — dairy',
    summary:
      'Lactation-focused nutrition that supports milk yield, udder health, and herd performance.',
    description:
      'Dairy formulation balances energy, protein, minerals, and buffers across lactational stages while protecting feed intake and ration consistency. This page highlights the trade-offs between milk output, cost, and cow health.',
    icon: Milk,
    image: {
      src: '/images/species/dairy.jpg',
      alt: 'Dairy cow grazing in a grassy pasture',
    },
    accent: 'amber',
    facts: [
      { label: 'Diet', value: 'Forage + lactation supports' },
      { label: 'Key focus', value: 'Energy, protein, minerals' },
      { label: 'Stages', value: 'Lactating, dry, transition' },
    ],
    focus: [
      'Support milk yield and composition without compromising cow health.',
      'Balance energy, protein, calcium, phosphorus, and buffers.',
      'Maintain consistent rations and monitor intake across stages.',
    ],
    feedTypes: ['Forage (hay and silage)', 'Protein concentrates', 'Minerals and buffers'],
  },
  {
    name: 'Beef',
    shortName: 'Beef',
    route: 'Beef',
    scientificName: 'Bos taurus',
    category: 'Cattle — beef',
    summary:
      'Growth- and finishing-oriented rations that improve feed conversion and animal performance.',
    description:
      "Beef nutrition is phased to the animal's production stage, moving from forage-based growth diets to energy-dense finishing rations. This page emphasizes feed conversion, amino acid balance, and disciplined phase transitions.",
    icon: Drumstick,
    image: {
      src: '/images/species/beef.jpg',
      alt: 'Angus beef cattle grazing together',
    },
    accent: 'orange',
    facts: [
      { label: 'Diet', value: 'Forage + energy concentrates' },
      { label: 'Key focus', value: 'Feed conversion, growth' },
      { label: 'Phases', value: 'Growing, finishing' },
    ],
    focus: [
      'Phase diets to growth and finishing targets.',
      'Balance energy, crude protein, and key amino acids.',
      'Manage feed cost and conversion without sacrificing health.',
    ],
    feedTypes: ['Forage', 'Energy concentrates', 'Protein and mineral supplements'],
  },
  {
    name: 'Sheep',
    shortName: 'Sheep',
    route: 'Sheep',
    scientificName: 'Ovis aries',
    category: 'Small ruminant',
    summary: 'Efficient forage-based nutrition for sheep across production and life stages.',
    description:
      'Sheep rations work best when forage meets the base requirement and concentrates fill the gap for energy, protein, and minerals. This page accounts for flock stage, lambing, lactation, and growth.',
    icon: Footprints,
    image: {
      src: '/images/species/sheep.jpg',
      alt: 'Sheep standing in a green field',
    },
    accent: 'sky',
    facts: [
      { label: 'Diet', value: 'Forage + targeted concentrates' },
      { label: 'Key focus', value: 'Energy, protein, minerals' },
      { label: 'Stages', value: 'Growing, lactating, flock' },
    ],
    focus: [
      'Use forage as the base and target concentrates to the shortfall.',
      'Account for lambing, lactation, and growth demands.',
      'Keep minerals and water availability consistent.',
    ],
    feedTypes: ['Forage', 'Concentrates', 'Minerals'],
  },
  {
    name: 'Goat',
    shortName: 'Goat',
    route: 'Goat',
    scientificName: 'Capra aries',
    category: 'Small ruminant',
    summary: 'Flexible browse-and-forage nutrition for goats across production and life stages.',
    description:
      'Goats are adaptable browsers, so formulation should reflect forage selection, concentrate intake, and stage needs. This page highlights fiber, protein, and minerals, including the importance of balanced copper and other trace minerals.',
    icon: Trees,
    image: {
      src: '/images/species/goat.jpg',
      alt: 'Black goat standing outdoors',
    },
    accent: 'violet',
    facts: [
      { label: 'Diet', value: 'Browse + forage + concentrates' },
      { label: 'Key focus', value: 'Fiber, protein, trace minerals' },
      { label: 'Stages', value: 'Milk, meat, growth' },
    ],
    focus: [
      'Reflect browse behavior and forage selection in the ration.',
      'Balance fiber, protein, energy, and trace minerals.',
      'Support milk, meat, or growth goals with stage-specific feeding.',
    ],
    feedTypes: ['Browse and forage', 'Concentrates', 'Minerals'],
  },
  {
    name: 'Poultry — Layer',
    shortName: 'Layer',
    route: 'Poultry-Layer',
    scientificName: 'Gallus gallus domesticus',
    category: 'Poultry — layer',
    summary: 'Layer nutrition for consistent egg production, egg quality, and hen health.',
    description:
      'Layer diets must deliver steady energy, protein, amino acids, and available calcium while maintaining pellet or mash consistency. This page focuses on the calcium and amino acid priorities that shape egg output and quality.',
    icon: Egg,
    image: {
      src: '/images/species/poultry-layer.jpg',
      alt: 'Close-up portrait of a laying hen',
    },
    accent: 'rose',
    facts: [
      { label: 'Diet', value: 'Grain/seed + protein + calcium' },
      { label: 'Key focus', value: 'Egg production, calcium' },
      { label: 'Goal', value: 'Consistent lay' },
    ],
    focus: [
      'Support egg number, egg mass, and shell quality.',
      'Provide available calcium and balanced amino acids.',
      'Keep nutrient density and feed intake consistent.',
    ],
    feedTypes: ['Corn/soy base diets', 'Limestone and calcium sources', 'Premixes'],
  },
  {
    name: 'Poultry — Broiler',
    shortName: 'Broiler',
    route: 'Poultry-Broiler',
    scientificName: 'Gallus gallus domesticus',
    category: 'Poultry — broiler',
    summary:
      'High-demand growth nutrition for broilers, balancing energy, protein, and amino acids.',
    description:
      'Broiler formulation follows starter, grower, and finisher phases to support weight gain and feed conversion. This page emphasizes amino acid balance, nutrient density, and phase-appropriate energy levels.',
    icon: Bird,
    image: {
      src: '/images/species/poultry-broiler.jpg',
      alt: 'White broiler chicken standing on a farm',
    },
    accent: 'lime',
    facts: [
      { label: 'Diet', value: 'Starter, grower, finisher' },
      { label: 'Key focus', value: 'Weight gain, feed conversion' },
      { label: 'Goal', value: 'Efficient growth' },
    ],
    focus: [
      'Follow starter, grower, and finisher phase requirements.',
      'Balance energy, crude protein, and essential amino acids.',
      'Optimize nutrient density for growth and feed conversion.',
    ],
    feedTypes: ['Starter/grower/finisher diets', 'Mineral and vitamin premixes', 'Limestone'],
  },
  {
    name: 'Rabbit',
    shortName: 'Rabbit',
    route: 'Rabbit',
    scientificName: 'Oryctolagus cuniculus',
    category: 'Lagomorph',
    summary:
      'High-fiber, nutrient-dense nutrition for rabbits, supporting gut health and performance.',
    description:
      'Rabbit nutrition prioritizes fiber and continuous gut function while meeting protein, calcium, and energy needs for growth, reproduction, or maintenance. This page focuses on forage-based fiber and balanced pelleted supplementation.',
    icon: Rabbit,
    image: {
      src: '/images/species/rabbit.jpg',
      alt: 'Two European rabbits in grass',
    },
    accent: 'teal',
    facts: [
      { label: 'Diet', value: 'Forage + pellets' },
      { label: 'Key focus', value: 'Fiber, protein, calcium' },
      { label: 'Stages', value: 'Growing, breeding, adult' },
    ],
    focus: [
      'Keep fiber and forage intake consistent for gut health.',
      "Balance protein, calcium, and energy to the rabbit's stage.",
      'Use pellets to complement, not replace, a forage-based diet.',
    ],
    feedTypes: ['Forage and hay', 'Rabbit pellets', 'Minerals'],
  },
];

function requireSpecies(route: string): Species {
  const species = speciesList.find((item) => item.route === route);
  if (!species) {
    throw new Error(`Unknown species route: ${route}`);
  }
  return species;
}

export const horse = requireSpecies('Horse');
export const dairy = requireSpecies('Dairy');
export const beef = requireSpecies('Beef');
export const sheep = requireSpecies('Sheep');
export const goat = requireSpecies('Goat');
export const poultryLayer = requireSpecies('Poultry-Layer');
export const poultryBroiler = requireSpecies('Poultry-Broiler');
export const rabbit = requireSpecies('Rabbit');
