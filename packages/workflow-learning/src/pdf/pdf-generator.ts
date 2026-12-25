//==========================================================================================//
//  PDF Study Guide Generator — Educational Documents (PDF)                                  //
//  Generates print-quality PDF study guides from the shared publishing model.              //
//  Canonical home: @vetwo/feed-workflow-learning                                          //
//  Consumes the publishing model (src/publishing). PDF library deps: pdf-lib, fontkit.     //
//==========================================================================================//

import { PDFDocument, PDFFont, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  buildPublishingModel,
  listPublishableWorkflows,
  type PublishingModel,
} from "../publishing/publishing-model";
import type { WorkflowId } from "../schema";

// -----------------------------------------------------------------------------
// Page dimensions (US Letter)
// -----------------------------------------------------------------------------

const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
const MARGIN = 54;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;

// -----------------------------------------------------------------------------
// Font registry
// -----------------------------------------------------------------------------

type PdfFonts = {
  regular: PDFFont;
  bold: PDFFont;
  italic: PDFFont;
  boldItalic: PDFFont;
};

const fontsByDoc = new WeakMap<PDFDocument, Promise<PdfFonts>>();

const DEFAULT_FONT_DIR = "/usr/share/fonts/truetype/noto";

async function getFonts(
  doc: PDFDocument,
  fontDir = DEFAULT_FONT_DIR,
): Promise<PdfFonts> {
  const cached = fontsByDoc.get(doc);
  if (cached) return cached;
  const promise = (async () => {
    const regular = await doc.embedFont(
      fs.readFileSync(path.join(fontDir, "NotoSans-Regular.ttf")),
      { subset: true },
    );
    const bold = await doc.embedFont(
      fs.readFileSync(path.join(fontDir, "NotoSans-Bold.ttf")),
      { subset: true },
    );
    const italic = await doc.embedFont(
      fs.readFileSync(path.join(fontDir, "NotoSans-Italic.ttf")),
      { subset: true },
    );
    const boldItalic = await doc.embedFont(
      fs.readFileSync(path.join(fontDir, "NotoSans-BoldItalic.ttf")),
      { subset: true },
    );
    return { regular, bold, italic, boldItalic };
  })();
  fontsByDoc.set(doc, promise);
  return promise;
}

// -----------------------------------------------------------------------------
// Text helpers
// -----------------------------------------------------------------------------

function wrapText(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let currentLine = "";

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const width = font.widthOfTextAtSize(testLine, fontSize);
    if (width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines;
}

function truncateToWidth(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number,
): string {
  if (font.widthOfTextAtSize(text, fontSize) <= maxWidth) return text;
  let truncated = text;
  while (
    truncated.length > 0 &&
    font.widthOfTextAtSize(`${truncated}…`, fontSize) > maxWidth
  ) {
    truncated = truncated.slice(0, -1);
  }
  return `${truncated}…`;
}

function drawParagraph({
  page,
  text,
  x,
  y,
  font,
  fontSize = 11,
  lineHeight = 1.5,
  maxWidth,
  color = rgb(0.1, 0.1, 0.1),
}: {
  page: ReturnType<typeof PDFDocument.prototype.addPage>;
  text: string;
  x: number;
  y: number;
  font: PDFFont;
  fontSize?: number;
  lineHeight?: number;
  maxWidth: number;
  color?: ReturnType<typeof rgb>;
}): number {
  const lines = wrapText(text, font, fontSize, maxWidth);
  let currentY = y;
  for (const line of lines) {
    page.drawText(line, { x, y: currentY, size: fontSize, font, color });
    currentY -= fontSize * lineHeight;
  }
  return currentY;
}

function drawHeading({
  page,
  text,
  x,
  y,
  font,
  fontSize = 18,
  color = rgb(0.1, 0.1, 0.1),
}: {
  page: ReturnType<typeof PDFDocument.prototype.addPage>;
  text: string;
  x: number;
  y: number;
  font: PDFFont;
  fontSize?: number;
  color?: ReturnType<typeof rgb>;
}): number {
  page.drawText(text, { x, y, size: fontSize, font, color });
  return y - fontSize * 1.4;
}

// -----------------------------------------------------------------------------
// PDF Generator
// -----------------------------------------------------------------------------

export interface GeneratePdfOptions {
  workflowId: WorkflowId;
  level?: "overview" | "standard" | "deep-dive";
  outputPath: string;
  includeTrace?: boolean;
  /** Font directory containing NotoSans-{Regular,Bold,Italic,BoldItalic}.ttf. */
  fontDir?: string;
  /** Override the base publishing model (optional; defaults to building from workflowId). */
  model?: PublishingModel;
}

interface SectionPages {
  introduction: number;
  diagram: number;
  steps: number;
  formulas: number;
  dataSources: number;
  summary: number;
  glossary: number;
  references: number;
  trace: number;
}

/**
 * Pre-computes which page each section starts on by rendering into a scratch
 * document. Used to build an accurate table of contents. pdf-lib has no cheap
 * way to query pagination before writing, so we render twice (scratch, then
 * real) — the output is deterministic, so the page map is stable.
 */
async function computeSectionPages(
  model: PublishingModel,
  includeTrace: boolean,
  fontDir: string,
): Promise<SectionPages> {
  const scratch = await PDFDocument.create();
  scratch.registerFontkit(fontkit);
  const fonts = await getFonts(scratch, fontDir);
  const regular = fonts.regular;
  const bold = fonts.bold;
  const italic = fonts.italic;

  const pages: SectionPages = {
    introduction: 0,
    diagram: 0,
    steps: 0,
    formulas: 0,
    dataSources: 0,
    summary: 0,
    glossary: 0,
    references: 0,
    trace: 0,
  };

  const before = () => scratch.getPageCount();

  await drawCoverPage(scratch, model, regular, bold, italic); // page 1
  await drawTableOfContentsPlaceholder(scratch, model, bold, regular); // page 2
  pages.introduction = before() + 1;
  await drawIntroductionPage(scratch, model, regular, bold);
  pages.diagram = before() + 1;
  await drawDiagramPage(scratch, model, regular, bold);
  pages.steps = before() + 1;
  await drawStepsPages(scratch, model, regular, bold, italic);
  pages.formulas = before() + 1;
  await drawFormulasPages(scratch, model, regular, bold, italic);
  pages.dataSources = before() + 1;
  await drawDataSourcesPages(scratch, model, regular, bold);
  pages.summary = before() + 1;
  await drawSummaryPage(scratch, model, regular, bold);
  pages.glossary = before() + 1;
  await drawGlossaryPage(scratch, model, regular, bold);
  pages.references = before() + 1;
  await drawReferencesPage(scratch, model, regular, bold);
  if (model.trace && includeTrace) {
    pages.trace = before() + 1;
    await drawTracePage(scratch, model.trace, regular, bold);
  }

  return pages;
}

// Placeholder TOC page used only during the scratch render (page numbering).
async function drawTableOfContentsPlaceholder(
  _doc: PDFDocument,
  _model: PublishingModel,
  _bold: PDFFont,
  _regular: PDFFont,
): Promise<void> {
  _doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
}

/**
 * Generate a PDF study guide from the publishing model. Definition-only
 * publishing is supported (omit `model` and pass `workflowId`); include
 * runtime-trace documents by passing a model with a trace and `includeTrace`.
 */
export async function generatePdf(options: GeneratePdfOptions): Promise<void> {
  const {
    workflowId,
    level = "overview",
    outputPath,
    includeTrace = false,
    fontDir = DEFAULT_FONT_DIR,
  } = options;

  const model: PublishingModel =
    options.model ?? buildPublishingModel({ workflowId, level, includeTrace });

  // Pre-compute real page numbers so the table of contents is accurate.
  const sectionPages = await computeSectionPages(model, includeTrace, fontDir);

  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const fonts = await getFonts(doc, fontDir);
  const regular = fonts.regular;
  const bold = fonts.bold;
  const italic = fonts.italic;

  // Cover page
  await drawCoverPage(doc, model, regular, bold, italic);

  // Table of contents (accurate page numbers)
  const tocPage = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  await drawTableOfContents(
    tocPage,
    model,
    sectionPages,
    includeTrace,
    bold,
    regular,
  );

  // Content pages
  await drawIntroductionPage(doc, model, regular, bold);
  await drawDiagramPage(doc, model, regular, bold);
  await drawStepsPages(doc, model, regular, bold, italic);
  await drawFormulasPages(doc, model, regular, bold, italic);
  await drawDataSourcesPages(doc, model, regular, bold);
  await drawSummaryPage(doc, model, regular, bold);
  await drawGlossaryPage(doc, model, regular, bold);
  await drawReferencesPage(doc, model, regular, bold);

  if (model.trace && includeTrace) {
    await drawTracePage(doc, model.trace, regular, bold);
  }

  // Back matter - publication info
  await drawBackMatterPage(doc, model, regular, bold, italic);

  // Deterministic PDF metadata: fixed creation/modification dates derived
  // from the publishing model's sourceHash so repeated builds produce stable
  // document headers regardless of wall-clock time. Base-14 fonts cannot
  // encode Unicode; Noto Sans is embedded via fontkit (see fonts section).
  const sourceHashHex = String(model.sourceHash).split(":").pop() ?? "0";
  const sourceHashInt = parseInt(sourceHashHex, 16) | 0;
  const deterministicDate = new Date(
    1767225600000 + (sourceHashInt % (365 * 24 * 60 * 60 * 1000)),
  ); // anchored 2026-01-01 plus a sourceHash-derived offset (<1 year)
  doc.setCreationDate(deterministicDate);
  doc.setModificationDate(deterministicDate);

  // Save
  const pdfBytes = await doc.save();
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, pdfBytes);
}

// -----------------------------------------------------------------------------
// Cover page
// -----------------------------------------------------------------------------

async function drawCoverPage(
  doc: PDFDocument,
  model: PublishingModel,
  regular: PDFFont,
  bold: PDFFont,
  italic: PDFFont,
): Promise<void> {
  const page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  const { workflow } = model;

  // Background accent
  page.drawRectangle({
    x: 0,
    y: PAGE_HEIGHT - 120,
    width: PAGE_WIDTH,
    height: 120,
    color: rgb(0.95, 0.97, 1.0),
  });

  // Title
  let y = PAGE_HEIGHT - 100;
  y = drawHeading({
    page,
    text: workflow.title,
    x: MARGIN,
    y,
    font: bold,
    fontSize: 32,
    color: rgb(0.05, 0.05, 0.1),
  });

  y -= 20;
  y = drawParagraph({
    page,
    text: workflow.domain,
    x: MARGIN,
    y,
    font: regular,
    fontSize: 14,
    maxWidth: CONTENT_WIDTH,
    color: rgb(0.3, 0.3, 0.3),
  });

  y -= 40;
  y = drawHeading({
    page,
    text: "Feed Formulation — Workflow Learning Series",
    x: MARGIN,
    y,
    font: bold,
    fontSize: 16,
    color: rgb(0.2, 0.2, 0.2),
  });

  y -= 30;
  y = drawParagraph({
    page,
    text: workflow.introduction,
    x: MARGIN,
    y,
    font: regular,
    fontSize: 12,
    maxWidth: CONTENT_WIDTH,
    lineHeight: 1.6,
    color: rgb(0.2, 0.2, 0.2),
  });

  // Footer info
  y = PAGE_HEIGHT - 700;
  page.drawText(`Workflow ID: ${workflow.workflowId}`, {
    x: MARGIN,
    y,
    size: 10,
    font: regular,
    color: rgb(0.5, 0.5, 0.5),
  });
  page.drawText(`Explanation level: ${model.explanationLevel}`, {
    x: MARGIN,
    y: y - 15,
    size: 10,
    font: regular,
    color: rgb(0.5, 0.5, 0.5),
  });
  page.drawText(`Steps: ${workflow.steps.length}`, {
    x: MARGIN,
    y: y - 30,
    size: 10,
    font: regular,
    color: rgb(0.5, 0.5, 0.5),
  });
  page.drawText(`Generated by W6 Publishing System`, {
    x: MARGIN,
    y: y - 45,
    size: 10,
    font: italic,
    color: rgb(0.5, 0.5, 0.5),
  });
}

// -----------------------------------------------------------------------------
// Table of contents
// -----------------------------------------------------------------------------

async function drawTableOfContents(
  page: ReturnType<typeof PDFDocument.prototype.addPage>,
  model: PublishingModel,
  sectionPages: SectionPages,
  includeTrace: boolean,
  bold: PDFFont,
  regular: PDFFont,
): Promise<void> {
  let y = PAGE_HEIGHT - MARGIN;
  y = drawHeading({
    page,
    text: "Contents",
    x: MARGIN,
    y,
    font: bold,
    fontSize: 22,
  });

  const entries: Array<{ label: string; page: number }> = [
    { label: "Introduction", page: sectionPages.introduction },
    { label: "Workflow Diagram", page: sectionPages.diagram },
    { label: "Step-by-Step Explanation", page: sectionPages.steps },
  ];

  // Only list the formulas section when the workflow actually has formulas.
  if (model.workflow.steps.some((s) => s.formula)) {
    entries.push({
      label: "Formulas & Calculations",
      page: sectionPages.formulas,
    });
  }

  entries.push(
    { label: "Data Sources & Provenance", page: sectionPages.dataSources },
    { label: "Summary", page: sectionPages.summary },
    { label: "Glossary", page: sectionPages.glossary },
    { label: "References", page: sectionPages.references },
  );
  if (model.trace && includeTrace) {
    entries.push({ label: "Runtime Trace", page: sectionPages.trace });
  }

  y -= 30;
  for (const entry of entries) {
    page.drawText(entry.label, { x: MARGIN, y, size: 12, font: regular });
    page.drawText(String(entry.page), {
      x: PAGE_WIDTH - MARGIN - 20,
      y,
      size: 12,
      font: regular,
    });
    y -= 22;
  }
}

// -----------------------------------------------------------------------------
// Introduction page
// -----------------------------------------------------------------------------

async function drawIntroductionPage(
  doc: PDFDocument,
  model: PublishingModel,
  regular: PDFFont,
  bold: PDFFont,
): Promise<void> {
  const page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  const { workflow } = model;
  let y = PAGE_HEIGHT - MARGIN;

  y = drawHeading({
    page,
    text: "Introduction",
    x: MARGIN,
    y,
    font: bold,
    fontSize: 20,
  });

  y -= 10;
  y = drawParagraph({
    page,
    text: workflow.introduction,
    x: MARGIN,
    y,
    font: regular,
    fontSize: 11,
    maxWidth: CONTENT_WIDTH,
    lineHeight: 1.6,
  });

  y -= 20;
  y = drawHeading({
    page,
    text: "Learning Objectives",
    x: MARGIN,
    y,
    font: bold,
    fontSize: 16,
  });

  y -= 10;
  for (const obj of workflow.learningObjectives) {
    page.drawText(`• ${obj}`, { x: MARGIN + 10, y, size: 11, font: regular });
    const lines = wrapText(obj, regular, 11, CONTENT_WIDTH - 20);
    y -= 11 * 1.5 * (lines.length - 1) + 11;
    y -= 8;
  }

  if (workflow.prerequisites.length > 0) {
    y -= 10;
    y = drawHeading({
      page,
      text: "Prerequisites",
      x: MARGIN,
      y,
      font: bold,
      fontSize: 16,
    });
    y -= 10;
    for (const prereq of workflow.prerequisites) {
      page.drawText(`• ${prereq}`, {
        x: MARGIN + 10,
        y,
        size: 11,
        font: regular,
      });
      const lines = wrapText(prereq, regular, 11, CONTENT_WIDTH - 20);
      y -= 11 * 1.5 * (lines.length - 1) + 11;
      y -= 8;
    }
  }
}

// -----------------------------------------------------------------------------
// Diagram page
// -----------------------------------------------------------------------------

async function drawDiagramPage(
  doc: PDFDocument,
  model: PublishingModel,
  regular: PDFFont,
  bold: PDFFont,
): Promise<void> {
  if (!model.workflow.diagramReference) return;

  const page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  const diagramPath = path.resolve(
    process.cwd(),
    model.workflow.diagramReference,
  );

  let image;
  try {
    const pngBuffer = fs.readFileSync(diagramPath.replace(/\.svg$/, ".png"));
    image = await doc.embedPng(pngBuffer);
  } catch {
    try {
      // pdf-lib doesn't support SVG directly; skip if no PNG
      return;
    } catch {
      return;
    }
  }

  const { width, height } = image.size();
  const aspect = width / height;
  const maxW = CONTENT_WIDTH;
  const maxH = PAGE_HEIGHT - MARGIN * 3;
  let drawW = maxW;
  let drawH = drawW / aspect;
  if (drawH > maxH) {
    drawH = maxH;
    drawW = drawH * aspect;
  }

  const x = (PAGE_WIDTH - drawW) / 2;
  const y = PAGE_HEIGHT - MARGIN - drawH - 20;

  page.drawImage(image, { x, y, width: drawW, height: drawH });

  page.drawText(`${model.workflow.title} — Workflow Diagram`, {
    x: MARGIN,
    y: PAGE_HEIGHT - MARGIN / 2,
    size: 12,
    font: bold,
  });
}

// -----------------------------------------------------------------------------
// Steps pages
// -----------------------------------------------------------------------------

async function drawStepsPages(
  doc: PDFDocument,
  model: PublishingModel,
  regular: PDFFont,
  bold: PDFFont,
  italic: PDFFont,
): Promise<void> {
  let page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = PAGE_HEIGHT - MARGIN;

  y = drawHeading({
    page,
    text: "Step-by-Step Explanation",
    x: MARGIN,
    y,
    font: bold,
    fontSize: 20,
  });
  y -= 16;

  for (const step of model.workflow.steps) {
    const stepHeading = `${step.stepId} — ${step.title}`;
    const headingHeight = 20;
    const contentHeight = estimateStepHeight(step, regular, bold, italic);

    if (y - headingHeight - contentHeight < MARGIN) {
      page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
      y = PAGE_HEIGHT - MARGIN;
    }

    y = drawHeading({
      page,
      text: stepHeading,
      x: MARGIN,
      y,
      font: bold,
      fontSize: 14,
    });
    y -= 6;

    y = drawParagraph({
      page,
      text: step.purpose,
      x: MARGIN,
      y,
      font: regular,
      fontSize: 11,
      maxWidth: CONTENT_WIDTH,
      lineHeight: 1.5,
    });
    y -= 10;

    if (step.logicalExplanation) {
      y = drawParagraph({
        page,
        text: step.logicalExplanation,
        x: MARGIN,
        y,
        font: regular,
        fontSize: 10.5,
        maxWidth: CONTENT_WIDTH,
        lineHeight: 1.5,
        color: rgb(0.2, 0.2, 0.2),
      });
      y -= 10;
    }

    if (step.inputs.length > 0) {
      y = drawHeading({
        page,
        text: "Inputs",
        x: MARGIN,
        y,
        font: bold,
        fontSize: 11,
      });
      y -= 4;
      for (const input of step.inputs) {
        page.drawText(`• ${input.name}`, {
          x: MARGIN + 10,
          y,
          size: 10,
          font: regular,
        });
        y -= 11;
        page.drawText(input.meaning, {
          x: MARGIN + 20,
          y,
          size: 9,
          font: italic,
        });
        y -= 10;
      }
    }

    y -= 6;
  }
}

function estimateStepHeight(
  step: NonNullable<PublishingModel["workflow"]["steps"][number]>,
  regular: PDFFont,
  _bold: PDFFont,
  _italic: PDFFont,
): number {
  let h = 20 + 16; // heading + gap
  h += wrapText(step.purpose, regular, 11, CONTENT_WIDTH).length * 11 * 1.5;
  h += 10;
  if (step.logicalExplanation) {
    h +=
      wrapText(step.logicalExplanation, regular, 10.5, CONTENT_WIDTH).length *
      10.5 *
      1.5;
    h += 10;
  }
  if (step.inputs.length > 0) {
    h += 11 + step.inputs.length * 21;
  }
  h += 6;
  return h;
}

// -----------------------------------------------------------------------------
// Formulas pages
// -----------------------------------------------------------------------------

async function drawFormulasPages(
  doc: PDFDocument,
  model: PublishingModel,
  regular: PDFFont,
  bold: PDFFont,
  italic: PDFFont,
): Promise<void> {
  const stepsWithFormulas = model.workflow.steps.filter((s) => s.formula);
  if (stepsWithFormulas.length === 0) return;

  let page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = PAGE_HEIGHT - MARGIN;

  y = drawHeading({
    page,
    text: "Formulas & Calculations",
    x: MARGIN,
    y,
    font: bold,
    fontSize: 20,
  });
  y -= 16;

  for (const step of stepsWithFormulas) {
    const formula = step.formula!;
    const formulaHeight = estimateFormulaHeight(formula, regular, bold);

    if (y - formulaHeight < MARGIN) {
      page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
      y = PAGE_HEIGHT - MARGIN;
    }

    page.drawText(`${formula.formulaId} — ${formula.name}`, {
      x: MARGIN,
      y,
      size: 13,
      font: bold,
    });
    y -= 14;

    y = drawParagraph({
      page,
      text: formula.purpose,
      x: MARGIN,
      y,
      font: italic,
      fontSize: 10,
      lineHeight: 1.4,
      maxWidth: CONTENT_WIDTH,
    });
    y -= 6;

    y = drawParagraph({
      page,
      text: `General formula: ${formula.expression}`,
      x: MARGIN,
      y,
      font: regular,
      fontSize: 10,
      lineHeight: 1.4,
      maxWidth: CONTENT_WIDTH,
    });
    y -= 4;

    // Substitution (may contain newlines for multi-line results)
    const subLines = formula.substitution
      .split("\n")
      .flatMap((l) => wrapText(l, regular, 10, CONTENT_WIDTH));
    for (const line of subLines) {
      page.drawText(line, { x: MARGIN, y, size: 10, font: regular });
      y -= 14;
    }
    y -= 6;

    // Symbols table
    page.drawText("Symbols:", { x: MARGIN, y, size: 10, font: bold });
    y -= 14;
    for (const sym of formula.symbols) {
      page.drawText(`  ${sym.name}`, { x: MARGIN, y, size: 10, font: regular });
      page.drawText(`  ${sym.meaning}`, {
        x: MARGIN + 110,
        y,
        size: 10,
        font: regular,
      });
      page.drawText(`  ${sym.unit ?? ""}`, {
        x: MARGIN + 330,
        y,
        size: 10,
        font: regular,
      });
      y -= 14;
    }
    y -= 6;

    // Input values table
    page.drawText("Input values:", { x: MARGIN, y, size: 10, font: bold });
    y -= 14;
    for (const iv of formula.inputValues) {
      page.drawText(`  ${iv.symbol}`, {
        x: MARGIN,
        y,
        size: 10,
        font: regular,
      });
      page.drawText(truncateToWidth(iv.value, regular, 10, 210), {
        x: MARGIN + 110,
        y,
        size: 10,
        font: regular,
      });
      page.drawText(truncateToWidth(`[${iv.source}]`, regular, 9, 210), {
        x: MARGIN + 330,
        y,
        size: 9,
        font: regular,
      });
      y -= 14;
    }
    y -= 6;

    // Intermediate results
    if (formula.intermediateResults.length > 0) {
      page.drawText("Intermediate results:", {
        x: MARGIN,
        y,
        size: 10,
        font: bold,
      });
      y -= 14;
      for (const ir of formula.intermediateResults) {
        page.drawText(`  ${ir.step}`, {
          x: MARGIN,
          y,
          size: 10,
          font: regular,
        });
        page.drawText(`  ${ir.expression}`, {
          x: MARGIN + 110,
          y,
          size: 10,
          font: regular,
        });
        page.drawText(`  = ${ir.result}${ir.unit ? ` ${ir.unit}` : ""}`, {
          x: MARGIN + 330,
          y,
          size: 10,
          font: regular,
        });
        y -= 14;
      }
      y -= 6;
    }

    y = drawParagraph({
      page,
      text: `Result: ${formula.finalResult}${formula.finalUnit ? ` ${formula.finalUnit}` : ""}`,
      x: MARGIN,
      y,
      font: regular,
      fontSize: 10,
      lineHeight: 1.4,
      maxWidth: CONTENT_WIDTH,
    });
    y -= 6;

    if (formula.ranges && formula.ranges.length > 0) {
      for (const r of formula.ranges) {
        page.drawText(`Range: ${r}`, { x: MARGIN, y, size: 10, font: regular });
        y -= 14;
      }
      y -= 6;
    }

    if (formula.interpretation) {
      y = drawParagraph({
        page,
        text: `Interpretation: ${formula.interpretation}`,
        x: MARGIN,
        y,
        font: italic,
        fontSize: 10,
        lineHeight: 1.4,
        maxWidth: CONTENT_WIDTH,
      });
    }
    y -= 20;
  }
}

function estimateFormulaHeight(
  formula: NonNullable<
    NonNullable<PublishingModel["workflow"]["steps"][number]["formula"]>
  >,
  regular: PDFFont,
  _bold: PDFFont,
): number {
  const bodySize = 10;
  const lineH = bodySize * 1.4;
  let h = 14; // title
  h += wrapText(formula.purpose, regular, 10, CONTENT_WIDTH).length * lineH; // purpose
  h += 6;
  h +=
    wrapText(
      `General formula: ${formula.expression}`,
      regular,
      bodySize,
      CONTENT_WIDTH,
    ).length * lineH;
  h += 4;
  // substitution may contain newlines; wrap each line
  const subLines = formula.substitution
    .split("\n")
    .flatMap((l) => wrapText(l, regular, bodySize, CONTENT_WIDTH));
  h += subLines.length * lineH;
  h += 6;
  // symbols table (one row each)
  h += formula.symbols.length * lineH;
  h += 4;
  // input values table (one row each)
  h += formula.inputValues.length * lineH;
  h += 4;
  // intermediate results (one row each)
  h += formula.intermediateResults.length * lineH;
  h += 6;
  h +=
    wrapText(
      `Result: ${formula.finalResult}${formula.finalUnit ? ` ${formula.finalUnit}` : ""}`,
      regular,
      bodySize,
      CONTENT_WIDTH,
    ).length * lineH;
  h += 6;
  if (formula.ranges && formula.ranges.length > 0) {
    h += formula.ranges.length * lineH;
    h += 4;
  }
  if (formula.interpretation) {
    h +=
      wrapText(
        `Interpretation: ${formula.interpretation}`,
        regular,
        bodySize,
        CONTENT_WIDTH,
      ).length * lineH;
  }
  h += 16; // block gap
  return h;
}

// -----------------------------------------------------------------------------
// Data sources pages
// -----------------------------------------------------------------------------

async function drawDataSourcesPages(
  doc: PDFDocument,
  model: PublishingModel,
  regular: PDFFont,
  bold: PDFFont,
): Promise<void> {
  const stepsWithSources = model.workflow.steps.filter((s) => s.dataSource);
  if (stepsWithSources.length === 0) return;

  let page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = PAGE_HEIGHT - MARGIN;

  y = drawHeading({
    page,
    text: "Data Sources & Provenance",
    x: MARGIN,
    y,
    font: bold,
    fontSize: 20,
  });
  y -= 16;

  for (const step of stepsWithSources) {
    const source = step.dataSource!;
    page.drawText(`Step ${step.stepNumber}: ${step.title}`, {
      x: MARGIN,
      y,
      size: 12,
      font: bold,
    });
    y -= 12;

    page.drawText(`${source.sourceName} — ${source.description}`, {
      x: MARGIN,
      y,
      size: 10,
      font: regular,
    });
    y -= 10;

    page.drawText(
      `Category: ${source.category} ${source.lookupKey ? `• Lookup: ${source.lookupKey}` : ""}`,
      { x: MARGIN, y, size: 9, font: regular },
    );
    y -= 14;

    if (y < MARGIN + 50) {
      page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
      y = PAGE_HEIGHT - MARGIN;
    }
  }
}

// -----------------------------------------------------------------------------
// Summary page
// -----------------------------------------------------------------------------

async function drawSummaryPage(
  doc: PDFDocument,
  model: PublishingModel,
  regular: PDFFont,
  bold: PDFFont,
): Promise<void> {
  const page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = PAGE_HEIGHT - MARGIN;

  y = drawHeading({
    page,
    text: "Summary",
    x: MARGIN,
    y,
    font: bold,
    fontSize: 20,
  });

  drawParagraph({
    page,
    text: model.workflow.summary,
    x: MARGIN,
    y: y - 10,
    font: regular,
    fontSize: 11,
    maxWidth: CONTENT_WIDTH,
    lineHeight: 1.6,
  });
}

// -----------------------------------------------------------------------------
// Glossary page
// -----------------------------------------------------------------------------

async function drawGlossaryPage(
  doc: PDFDocument,
  model: PublishingModel,
  regular: PDFFont,
  bold: PDFFont,
): Promise<void> {
  if (model.workflow.glossary.length === 0) return;

  const page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = PAGE_HEIGHT - MARGIN;

  y = drawHeading({
    page,
    text: "Glossary",
    x: MARGIN,
    y,
    font: bold,
    fontSize: 20,
  });

  y -= 16;
  for (const entry of model.workflow.glossary) {
    page.drawText(entry.term, { x: MARGIN, y, size: 11, font: bold });
    const lines = wrapText(entry.definition, regular, 10, CONTENT_WIDTH - 100);
    page.drawText(entry.definition, {
      x: MARGIN,
      y: y - 4,
      size: 10,
      font: regular,
    });
    y -= lines.length * 10 * 1.5 + 10;
    if (y < MARGIN) break;
  }
}

// -----------------------------------------------------------------------------
// References page
// -----------------------------------------------------------------------------

async function drawReferencesPage(
  doc: PDFDocument,
  model: PublishingModel,
  regular: PDFFont,
  bold: PDFFont,
): Promise<void> {
  if (model.workflow.references.length === 0) return;

  const page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = PAGE_HEIGHT - MARGIN;

  y = drawHeading({
    page,
    text: "References",
    x: MARGIN,
    y,
    font: bold,
    fontSize: 20,
  });

  y -= 16;
  for (const ref of model.workflow.references) {
    page.drawText(`• ${ref}`, { x: MARGIN, y, size: 10, font: regular });
    y -= 14;
    if (y < MARGIN) break;
  }
}

// -----------------------------------------------------------------------------
// Trace page
// -----------------------------------------------------------------------------

async function drawTracePage(
  doc: PDFDocument,
  trace: NonNullable<PublishingModel["trace"]>,
  regular: PDFFont,
  bold: PDFFont,
): Promise<void> {
  const page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = PAGE_HEIGHT - MARGIN;

  y = drawHeading({
    page,
    text: "Actual Execution Trace",
    x: MARGIN,
    y,
    font: bold,
    fontSize: 20,
  });

  y -= 10;
  page.drawText(`Trace ID: ${trace.traceId}`, {
    x: MARGIN,
    y,
    size: 10,
    font: regular,
  });
  page.drawText(`Execution ID: ${trace.executionId}`, {
    x: MARGIN,
    y: y - 12,
    size: 10,
    font: regular,
  });
  page.drawText(`Status: ${trace.status}`, {
    x: MARGIN,
    y: y - 24,
    size: 10,
    font: regular,
  });
  page.drawText(`Actual execution: Yes`, {
    x: MARGIN,
    y: y - 36,
    size: 10,
    font: regular,
  });
  y -= 50;

  for (const step of trace.steps) {
    page.drawText(`${step.stepId} — ${step.status}`, {
      x: MARGIN,
      y,
      size: 10,
      font: bold,
    });
    y -= 12;
    for (const evt of step.events.slice(0, 3)) {
      page.drawText(`  ${evt.type}: ${JSON.stringify(evt.data).slice(0, 80)}`, {
        x: MARGIN,
        y,
        size: 8,
        font: regular,
      });
      y -= 10;
    }
    y -= 6;
    if (y < MARGIN) {
      break;
    }
  }
}

// -----------------------------------------------------------------------------
// Back matter page
// -----------------------------------------------------------------------------

async function drawBackMatterPage(
  doc: PDFDocument,
  model: PublishingModel,
  regular: PDFFont,
  bold: PDFFont,
  italic: PDFFont,
): Promise<void> {
  const page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = PAGE_HEIGHT - MARGIN;

  y = drawHeading({
    page,
    text: "Publication Information",
    x: MARGIN,
    y,
    font: bold,
    fontSize: 20,
  });

  y -= 20;
  page.drawText(`Workflow: ${model.workflow.workflowId}`, {
    x: MARGIN,
    y,
    size: 11,
    font: regular,
  });
  page.drawText(`Title: ${model.workflow.title}`, {
    x: MARGIN,
    y: y - 15,
    size: 11,
    font: regular,
  });
  page.drawText(`Level: ${model.explanationLevel}`, {
    x: MARGIN,
    y: y - 30,
    size: 11,
    font: regular,
  });
  page.drawText(
    `Source: Canonical W2 workflow definition + W4 educational metadata`,
    { x: MARGIN, y: y - 45, size: 10, font: regular },
  );
  page.drawText(`Diagrams: W3 Educational Design System`, {
    x: MARGIN,
    y: y - 60,
    size: 10,
    font: regular,
  });
  page.drawText(`Web and PDF share the same educational content source.`, {
    x: MARGIN,
    y: y - 75,
    size: 10,
    font: italic,
  });
}

// -----------------------------------------------------------------------------
// CLI entry point
// -----------------------------------------------------------------------------

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const workflowId = args[0] as WorkflowId | undefined;
  const level =
    (args[1] as "overview" | "standard" | "deep-dive") ?? "overview";
  const outputDir = args[2] ?? "docs/pdf";
  const includeTrace = args.includes("--trace");
  const fontDir = process.env.FEED_FLOWFONT_DIR ?? DEFAULT_FONT_DIR;

  if (!workflowId) {
    console.error(
      "Usage: tsx pdf-generator.ts <workflowId|all> [level] [outputDir] [--trace]",
    );
    process.exit(1);
  }

  if (workflowId === "all") {
    const publishable = listPublishableWorkflows();
    for (const wf of publishable) {
      const outputPath = path.join(
        outputDir,
        `${wf}-${level}${includeTrace ? "-trace" : ""}.pdf`,
      );
      await generatePdf({
        workflowId: wf,
        level,
        outputPath,
        includeTrace,
        fontDir,
      });
      console.log(`PDF generated: ${outputPath}`);
    }
    return;
  }

  const publishable = listPublishableWorkflows();
  if (!publishable.includes(workflowId)) {
    console.error(`Workflow ${workflowId} is not publishable`);
    process.exit(1);
  }

  const outputPath = path.join(
    outputDir,
    `${workflowId}-${level}${includeTrace ? "-trace" : ""}.pdf`,
  );
  await generatePdf({
    workflowId,
    level,
    outputPath,
    includeTrace,
    fontDir,
  });
  console.log(`PDF generated: ${outputPath}`);
}

const isDirectRun =
  typeof process !== "undefined" &&
  process.argv[1] !== undefined &&
  fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

if (isDirectRun) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
