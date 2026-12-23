import { describe, it, expect } from "vitest";
import {
  PACKAGE_NAME,
  PACKAGE_VERSION,
  getPackageInfo,
  type PackageInfo,
} from "../src/index";

describe("@vetwo/feed-workflow-learning package foundation", () => {
  it("exports the package name constant", () => {
    expect(PACKAGE_NAME).toBe("@vetwo/feed-workflow-learning");
  });

  it("exports the package version constant", () => {
    expect(PACKAGE_VERSION).toBe("1.0.0");
  });

  it("getPackageInfo returns the package metadata", () => {
    const info: PackageInfo = getPackageInfo();
    expect(info.name).toBe(PACKAGE_NAME);
    expect(info.version).toBe(PACKAGE_VERSION);
    expect(info.dependsOn).toContain("@vetwo/feed-core");
    expect(info.dependedUponBy).toEqual([]);
  });

  it("declares @vetwo/feed-core as the only runtime dependency", () => {
    expect(infoDependsOn()).toEqual(["@vetwo/feed-core"]);
  });
});

function infoDependsOn(): string[] {
  return getPackageInfo().dependsOn;
}
