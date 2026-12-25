//==========================================================================================//
//  @vetwo/feed-workflow-learning — PDF Extraction Tests                                    //
//  Verifies PDF generation from the publishing model, structural validity,                 //
//  definition-only publishing, and determinism.                                            //
//==========================================================================================//

import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "fs";
import os from "os";
import path from "path";
import { PDFDocument } from "pdf-lib";
import { generatePdf } from "../src/pdf/pdf-generator";
import type { WorkflowId } from "../src/schema";
import { listPublishableWorkflows } from "../src/publishing/publishing-model";

const DEFAULT_FONT_DIR = "/usr/share/fonts/truetype/noto";
const FONTS_AVAILABLE = fs.existsSync(
  path.join(DEFAULT_FONT_DIR, "NotoSans-Regular.ttf"),
);

const WORKFLOW_IDS = listPublishableWorkflows();

// -----------------------------------------------------------------------------
// Font availability
// -----------------------------------------------------------------------------

describe("PDF — font availability", () => {
  it("has Noto Sans fonts available for PDF generation", () => {
    // The system noto font dir is required by the default generator.
    expect(FONTS_AVAILABLE).toBe(true);
  });
});

// -----------------------------------------------------------------------------
// PDF generation — structural validity
// -----------------------------------------------------------------------------

describe("PDF generation — structural validity", () => {
  let tmpDir: string;

  beforeAll(() => {
    if (FONTS_AVAILABLE) {
      tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "pdf-test-"));
    }
  });

  afterAll(() => {
    if (tmpDir) fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it("generates a valid PDF for each workflow", async () => {
    if (!FONTS_AVAILABLE) return;
    for (const wf of WORKFLOW_IDS) {
      const outputPath = path.join(tmpDir, `${wf}-overview.pdf`);
      await generatePdf({ workflowId: wf, level: "overview", outputPath });
      const bytes = fs.readFileSync(outputPath);
      expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");
      const doc = await PDFDocument.load(bytes);
      expect(doc.getPageCount()).toBeGreaterThan(0);
    }
  }, 180000);

  it("generates definition-only PDFs (no trace) by default", async () => {
    if (!FONTS_AVAILABLE) return;
    const outputPath = path.join(tmpDir, "ANIMAL_STATUS-definition-only.pdf");
    await generatePdf({
      workflowId: "ANIMAL_STATUS" as WorkflowId,
      level: "overview",
      outputPath,
      includeTrace: false,
    });
    const bytes = fs.readFileSync(outputPath);
    expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");
    const doc = await PDFDocument.load(bytes);
    expect(doc.getPageCount()).toBeGreaterThan(2);
  });

  it("generates PDFs at all three explanation levels", async () => {
    if (!FONTS_AVAILABLE) return;
    for (const level of ["overview", "standard", "deep-dive"] as const) {
      const outputPath = path.join(tmpDir, `ANIMAL_STATUS-${level}.pdf`);
      await generatePdf({
        workflowId: "ANIMAL_STATUS" as WorkflowId,
        level,
        outputPath,
      });
      const bytes = fs.readFileSync(outputPath);
      expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");
    }
  });

  it("produces deterministic PDF metadata (byte-identical across rebuilds)", async () => {
    if (!FONTS_AVAILABLE) return;
    const path1 = path.join(tmpDir, "ANIMAL_STATUS-deterministic.pdf");
    const path2 = path.join(tmpDir, "ANIMAL_STATUS-deterministic-2.pdf");
    await generatePdf({
      workflowId: "ANIMAL_STATUS" as WorkflowId,
      level: "overview",
      outputPath: path1,
    });
    await generatePdf({
      workflowId: "ANIMAL_STATUS" as WorkflowId,
      level: "overview",
      outputPath: path2,
    });
    const bytes1 = fs.readFileSync(path1);
    const bytes2 = fs.readFileSync(path2);
    expect(bytes1.equals(bytes2)).toBe(true);
  }, 180000);
});
