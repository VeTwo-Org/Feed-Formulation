"use client";

import { usePathname, useRouter } from "next/navigation";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const LEVELS = [
  { value: "overview", label: "Overview" },
  { value: "standard", label: "Standard" },
  { value: "deep-dive", label: "Deep Dive" },
];

export function LevelSwitcher({ level }: { level: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const active = LEVELS.some((item) => item.value === level)
    ? level
    : "overview";

  function handleValueChange(value: string) {
    const params = new URLSearchParams();
    if (value !== "overview") {
      params.set("level", value);
    }
    const query = params.toString();
    router.push(`${pathname}${query ? `?${query}` : ""}`, { scroll: false });
  }

  return (
    <Tabs value={active} onValueChange={handleValueChange} className="gap-0">
      <TabsList
        aria-label="Explanation level"
        className="min-h-0 border border-border bg-card/70 p-0.5"
      >
        {LEVELS.map((item) => (
          <TabsTrigger
            key={item.value}
            value={item.value}
            className="flex-none rounded-[1px] px-3 py-1.5 font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase hover:text-foreground data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            {item.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
