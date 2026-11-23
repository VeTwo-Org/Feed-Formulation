import { describe, expect, it } from "vitest";
import { horseData, sheepData } from "../calc/speciesData";

describe("species data (generated packages)", () => {
  it("loads horse feeds and mineral limits", () => {
    expect(horseData.species).toBe("horse");
    expect(Object.keys(horseData.feeds ?? {}).length).toBeGreaterThan(0);
    expect(horseData.minerals?.calcium.min).toBe(20);
    expect(horseData.minerals?.phosphorus.max).toBe(80);
  });

  it("loads a second species package (sheep requirements)", () => {
    expect(sheepData.species).toBe("sheep");
    expect(
      Object.keys((sheepData.requirements ?? {}) as Record<string, unknown>)
        .length,
    ).toBeGreaterThan(0);
  });
});
