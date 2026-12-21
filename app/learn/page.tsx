//==========================================================================================//
//  Learning Hub — Workflow Index                                                           //
//  Entry point for the educational web experience. Lists all publishable workflows.        //
//==========================================================================================//

import Link from "next/link";
import { BookOpen, Microscope, Scale, Calculator } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const WORKFLOWS = [
  {
    id: "ANIMAL_STATUS",
    title: "Animal Status Resolution",
    domain: "Animal Status",
    description:
      "Resolve an animal's nutritional status from species, age, weight, and production stage. Supports horse with built-in resolver.",
    icon: Microscope,
    steps: 7,
    levels: ["overview", "standard", "deep-dive"],
    species: ["horse"],
  },
  {
    id: "NUTRIENT_REQUIREMENTS",
    title: "Nutrient Requirements Resolution",
    domain: "Nutrition",
    description:
      "Look up nutrient requirements for all seven species. Handles weight-based lookups, units, and species-specific data gaps.",
    icon: Scale,
    steps: 3,
    levels: ["overview", "standard", "deep-dive"],
    species: [
      "horse",
      "dairy",
      "beef",
      "goat",
      "sheep",
      "rabbit",
      "poultry",
    ],
  },
  {
    id: "HORSE_DFI",
    title: "Horse Daily Feed Intake",
    domain: "Consumption",
    description:
      "Calculate daily feed intake range for horses from consumption percentage and body weight using the DFI formula.",
    icon: Calculator,
    steps: 4,
    levels: ["overview", "standard", "deep-dive"],
    species: ["horse"],
  },
];

export const metadata = {
  title: "Learning — Feed Formulation",
  description:
    "Educational workflow guides for animal feed formulation: animal status, nutrient requirements, and daily feed intake.",
};

export default function LearningHub() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 lg:py-20">
      <section className="text-center mb-16">
        <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
          <BookOpen className="size-3.5" aria-hidden />
          Workflow Learning
        </p>

        <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
          Learn feed formulation workflows
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Step-by-step educational guides for each feed formulation workflow.
          Every page is generated from verified canonical definitions, with
          formulas, data provenance, and optional runtime trace evidence.
        </p>
      </section>

      <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {WORKFLOWS.map((wf) => (
          <WorkflowCard key={wf.id} wf={wf} />
        ))}
      </section>

      <section className="mt-16 border-t border-border pt-12">
        <h2 className="text-2xl font-semibold tracking-tight mb-6">
          How to use these guides
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="Card">
            <h3 className="text-lg font-semibold">1. Choose a level</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Overview for orientation, Standard for step-by-step detail, Deep
              Dive for implementation references and provenance.
            </p>
          </div>
          <div className="Card">
            <h3 className="text-lg font-semibold">2. Follow the diagram</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Each workflow opens with an SVG diagram showing the execution
              flow. Click nodes to jump to step explanations.
            </p>
          </div>
          <div className="Card">
            <h3 className="text-lg font-semibold">3. Study formulas and traces</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Worked calculations show symbol definitions, substitutions, and
              intermediate results. Runtime traces show actual execution data
              where available.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function WorkflowCard({ wf }: { wf: typeof WORKFLOWS[number] }) {
  const Icon = wf.icon;
  return (
    <Card className="group hover:border-primary/50 transition-colors">
      <div className="p-6 sm:p-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Icon className="size-5" aria-hidden />
          </div>
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {wf.domain}
          </span>
        </div>
        <h3 className="text-lg font-semibold mb-2">{wf.title}</h3>
        <p className="text-sm text-muted-foreground mb-6 line-clamp-3">
          {wf.description}
        </p>
        <div className="flex flex-wrap gap-2 mb-4">
          <span className="inline-flex items-center rounded-full border border-border px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
            {wf.steps} steps
          </span>
          {wf.levels.map((level) => (
            <span
              key={level}
              className="inline-flex items-center rounded-full border border-border px-2.5 py-0.5 text-xs font-semibold text-muted-foreground"
            >
              {level}
            </span>
          ))}
        </div>
        <Link
          href={`/learn/${wf.id}`}
          className="w-full inline-flex items-center justify-center rounded-xl border border-border bg-background px-4 py-2 text-sm font-semibold hover:bg-primary hover:text-primary-foreground transition-colors"
        >
          Open workflow <span aria-hidden>→</span>
        </Link>
      </div>
    </Card>
  );
}
