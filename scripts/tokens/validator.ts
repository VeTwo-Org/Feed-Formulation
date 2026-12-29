import { readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = resolve(HERE, '..', '..');

export const TOKEN_FILES = {
  colorCss: 'tokens/Color.css',
  tokensCss: 'tokens/tokens.css',
  globalsCss: 'styles/globals.css',
  tokensJson: 'tokens/design-tokens.json',
} as const;

/**
 * Variables supplied by runtime integrations rather than token files:
 * - `--font-*`: injected by next/font on <html> (app/layout.tsx).
 * - `--radix-accordion-content-height`: injected by Radix Accordion.
 */
export const RUNTIME_PROVIDED_VARIABLES = new Set([
  '--font-geist',
  '--font-geist-mono',
  '--radix-accordion-content-height',
]);

/**
 * Structural tokens declared once on :root and intentionally inherited by .dark.
 * Every other token in tokens/tokens.css must have an explicit light and dark value.
 */
export const STRUCTURAL_ROOT_ONLY_TOKENS = new Set([
  '--content-max-width',
  '--reading-max-width',
  '--radius',
  '--focus-ring-width',
  '--focus-ring-offset',
]);

export type TokenDiagnosticCode =
  | 'JSON_PARSE_ERROR'
  | 'DUPLICATE_JSON_KEY'
  | 'DUPLICATE_CSS_KEY'
  | 'MISSING_TOKEN_REFERENCE'
  | 'CIRCULAR_TOKEN_REFERENCE'
  | 'INVALID_HEX'
  | 'LIGHT_DARK_PARITY'
  | 'CONTRAST_FAILURE'
  | 'JSON_CSS_MISMATCH'
  | 'UNMAPPED_JSON_TOKEN'
  | 'UNRESOLVED_COLOR';

export interface TokenDiagnostic {
  code: TokenDiagnosticCode;
  file: string;
  token?: string;
  message: string;
}

export interface ContrastCheck {
  theme: 'light' | 'dark';
  foreground: string;
  background: string;
  ratio: number;
  threshold: number;
  kind: 'text' | 'non-text';
  pass: boolean;
}

export interface TokenStats {
  primitives: number;
  rootTokens: number;
  darkTokens: number;
  references: number;
}

export interface TokenValidationResult {
  ok: boolean;
  diagnostics: TokenDiagnostic[];
  contrastChecks: ContrastCheck[];
  stats: TokenStats;
}

export interface TokenSources {
  colorCss: string;
  tokensCss: string;
  globalsCss?: string;
  tokensJson: string;
}

interface CssDeclaration {
  name: string;
  value: string;
  line: number;
}

export interface CssBlock {
  selector: string;
  declarations: CssDeclaration[];
}

export interface RgbaColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

interface ContrastPair {
  foreground: string;
  background: string;
  threshold: number;
  kind: 'text' | 'non-text';
}

type JsonMappingKind = 'color' | 'px' | 'remToPx' | 'string';

interface JsonMapping {
  jsonPath: readonly string[];
  theme: 'light' | 'dark';
  token: string;
  kind: JsonMappingKind;
}

const SURFACE_BACKGROUNDS = [
  '--background',
  '--card',
  '--popover',
  '--muted',
  '--secondary',
] as const;

const INPUT_BACKGROUNDS = [
  '--background',
  '--card',
  '--popover',
  '--muted',
  '--secondary',
  '--sidebar',
] as const;

/**
 * WCAG 2.2 contrast matrix for runtime text and control/focus tokens.
 * Decorative `--border` is intentionally excluded (below 3:1 by design).
 */
export const CONTRAST_PAIRS: readonly ContrastPair[] = [
  { foreground: '--foreground', background: '--background', threshold: 4.5, kind: 'text' },
  { foreground: '--foreground', background: '--card', threshold: 4.5, kind: 'text' },
  { foreground: '--foreground', background: '--popover', threshold: 4.5, kind: 'text' },
  { foreground: '--foreground', background: '--muted', threshold: 4.5, kind: 'text' },
  { foreground: '--foreground', background: '--secondary', threshold: 4.5, kind: 'text' },
  { foreground: '--foreground', background: '--sidebar', threshold: 4.5, kind: 'text' },
  { foreground: '--card-foreground', background: '--card', threshold: 4.5, kind: 'text' },
  { foreground: '--popover-foreground', background: '--popover', threshold: 4.5, kind: 'text' },
  { foreground: '--primary-foreground', background: '--primary', threshold: 4.5, kind: 'text' },
  { foreground: '--secondary-foreground', background: '--secondary', threshold: 4.5, kind: 'text' },
  { foreground: '--accent-foreground', background: '--accent', threshold: 4.5, kind: 'text' },
  {
    foreground: '--destructive-foreground',
    background: '--destructive',
    threshold: 4.5,
    kind: 'text',
  },
  { foreground: '--destructive', background: '--background', threshold: 4.5, kind: 'text' },
  { foreground: '--destructive', background: '--card', threshold: 4.5, kind: 'text' },
  { foreground: '--sidebar-foreground', background: '--sidebar', threshold: 4.5, kind: 'text' },
  {
    foreground: '--sidebar-primary-foreground',
    background: '--sidebar-primary',
    threshold: 4.5,
    kind: 'text',
  },
  {
    foreground: '--sidebar-accent-foreground',
    background: '--sidebar-accent',
    threshold: 4.5,
    kind: 'text',
  },
  ...SURFACE_BACKGROUNDS.map((background) => ({
    foreground: '--muted-foreground',
    background,
    threshold: 4.5,
    kind: 'text' as const,
  })),
  ...INPUT_BACKGROUNDS.map((background) => ({
    foreground: '--input',
    background,
    threshold: 3,
    kind: 'non-text' as const,
  })),
  ...SURFACE_BACKGROUNDS.map((background) => ({
    foreground: '--ring',
    background,
    threshold: 3,
    kind: 'non-text' as const,
  })),
  { foreground: '--sidebar-ring', background: '--sidebar', threshold: 3, kind: 'non-text' },
];

/**
 * Every colour field in `color` / `colorLight` must mirror a runtime token and every
 * mapped layout field below is compared against the CSS runtime value.
 */
export const JSON_RUNTIME_MAPPINGS: readonly JsonMapping[] = [
  { jsonPath: ['color', 'background'], theme: 'dark', token: '--background', kind: 'color' },
  { jsonPath: ['color', 'surface'], theme: 'dark', token: '--background', kind: 'color' },
  { jsonPath: ['color', 'elevated'], theme: 'dark', token: '--card', kind: 'color' },
  { jsonPath: ['color', 'popover'], theme: 'dark', token: '--popover', kind: 'color' },
  { jsonPath: ['color', 'secondary'], theme: 'dark', token: '--secondary', kind: 'color' },
  { jsonPath: ['color', 'primaryText'], theme: 'dark', token: '--foreground', kind: 'color' },
  {
    jsonPath: ['color', 'secondaryText'],
    theme: 'dark',
    token: '--muted-foreground',
    kind: 'color',
  },
  { jsonPath: ['color', 'accent'], theme: 'dark', token: '--accent', kind: 'color' },
  { jsonPath: ['color', 'border'], theme: 'dark', token: '--border', kind: 'color' },
  { jsonPath: ['color', 'input'], theme: 'dark', token: '--input', kind: 'color' },
  { jsonPath: ['color', 'onAccent'], theme: 'dark', token: '--accent-foreground', kind: 'color' },
  {
    jsonPath: ['colorLight', 'background'],
    theme: 'light',
    token: '--background',
    kind: 'color',
  },
  { jsonPath: ['colorLight', 'surface'], theme: 'light', token: '--background', kind: 'color' },
  { jsonPath: ['colorLight', 'elevated'], theme: 'light', token: '--secondary', kind: 'color' },
  { jsonPath: ['colorLight', 'popover'], theme: 'light', token: '--popover', kind: 'color' },
  { jsonPath: ['colorLight', 'secondary'], theme: 'light', token: '--secondary', kind: 'color' },
  {
    jsonPath: ['colorLight', 'primaryText'],
    theme: 'light',
    token: '--foreground',
    kind: 'color',
  },
  {
    jsonPath: ['colorLight', 'secondaryText'],
    theme: 'light',
    token: '--muted-foreground',
    kind: 'color',
  },
  { jsonPath: ['colorLight', 'accent'], theme: 'light', token: '--accent', kind: 'color' },
  { jsonPath: ['colorLight', 'border'], theme: 'light', token: '--border', kind: 'color' },
  { jsonPath: ['colorLight', 'input'], theme: 'light', token: '--input', kind: 'color' },
  {
    jsonPath: ['colorLight', 'onAccent'],
    theme: 'light',
    token: '--accent-foreground',
    kind: 'color',
  },
  {
    jsonPath: ['layout', 'contentMaxWidth'],
    theme: 'light',
    token: '--content-max-width',
    kind: 'px',
  },
  {
    jsonPath: ['layout', 'readingMaxWidth'],
    theme: 'light',
    token: '--reading-max-width',
    kind: 'px',
  },
  { jsonPath: ['layout', 'radius', 'control'], theme: 'light', token: '--radius', kind: 'remToPx' },
  { jsonPath: ['layout', 'radius', 'card'], theme: 'light', token: '--radius', kind: 'remToPx' },
  { jsonPath: ['layout', 'border', 'subtle'], theme: 'dark', token: '--border', kind: 'color' },
  {
    jsonPath: ['layout', 'border', 'subtleLight'],
    theme: 'light',
    token: '--border',
    kind: 'color',
  },
  { jsonPath: ['layout', 'shadow', 'card'], theme: 'dark', token: '--shadow-card', kind: 'string' },
  {
    jsonPath: ['layout', 'shadow', 'elevated'],
    theme: 'dark',
    token: '--shadow-elevated',
    kind: 'string',
  },
  {
    jsonPath: ['layout', 'shadowLight', 'card'],
    theme: 'light',
    token: '--shadow-card',
    kind: 'string',
  },
  {
    jsonPath: ['layout', 'shadowLight', 'elevated'],
    theme: 'light',
    token: '--shadow-elevated',
    kind: 'string',
  },
  { jsonPath: ['layout', 'focus', 'ring'], theme: 'light', token: '--ring', kind: 'color' },
  { jsonPath: ['layout', 'focus', 'ringDark'], theme: 'dark', token: '--ring', kind: 'color' },
  {
    jsonPath: ['layout', 'focus', 'width'],
    theme: 'light',
    token: '--focus-ring-width',
    kind: 'px',
  },
  {
    jsonPath: ['layout', 'focus', 'offset'],
    theme: 'light',
    token: '--focus-ring-offset',
    kind: 'px',
  },
];

class CircularReferenceError extends Error {
  constructor(public readonly chain: string[]) {
    super(`Circular token reference: ${chain.join(' -> ')}`);
  }
}

class MissingReferenceError extends Error {
  constructor(public readonly token: string) {
    super(`Missing token reference: ${token}`);
  }
}

export function stripCssComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '));
}

function lineAt(source: string, index: number): number {
  let line = 1;
  for (let i = 0; i < index && i < source.length; i += 1) {
    if (source[i] === '\n') line += 1;
  }
  return line;
}

function parseDeclarations(
  cssWithoutComments: string,
  body: string,
  bodyStart: number
): CssDeclaration[] {
  const declarations: CssDeclaration[] = [];
  let segmentStart = 0;

  for (let i = 0; i <= body.length; i += 1) {
    if (i !== body.length && body[i] !== ';') continue;
    const segment = body.slice(segmentStart, i);
    const colon = segment.indexOf(':');
    if (colon !== -1) {
      const rawName = segment.slice(0, colon).trim();
      const value = segment.slice(colon + 1).trim();
      if (/^(?:--)?[a-zA-Z][a-zA-Z0-9-]*$/.test(rawName)) {
        declarations.push({
          name: rawName,
          value,
          line: lineAt(cssWithoutComments, bodyStart + segmentStart),
        });
      }
    }
    segmentStart = i + 1;
  }

  return declarations;
}

/**
 * Parses top-level CSS blocks (selector + declarations). Intended for the flat
 * token files (Color.css / tokens.css), not nested global utility CSS.
 */
export function parseCssBlocks(source: string): CssBlock[] {
  const css = stripCssComments(source);
  const blocks: CssBlock[] = [];
  let index = 0;
  let preludeStart = 0;

  while (index < css.length) {
    const char = css[index];
    if (char === ';' || char === '}') {
      preludeStart = index + 1;
      index += 1;
      continue;
    }
    if (char !== '{') {
      index += 1;
      continue;
    }

    const selector = css.slice(preludeStart, index).trim().replace(/\s+/g, ' ');
    let depth = 1;
    let cursor = index + 1;
    while (cursor < css.length && depth > 0) {
      if (css[cursor] === '{') depth += 1;
      else if (css[cursor] === '}') depth -= 1;
      cursor += 1;
    }
    if (depth !== 0) break;

    const body = css.slice(index + 1, cursor - 1);
    blocks.push({
      selector,
      declarations: parseDeclarations(css, body, index + 1),
    });
    index = cursor;
    preludeStart = cursor;
  }

  return blocks;
}

function extractAllCustomPropertyDefinitions(css: string): Array<{ name: string; value: string }> {
  const clean = stripCssComments(css);
  const definitions: Array<{ name: string; value: string }> = [];
  const pattern = /(--[a-zA-Z0-9-]+)\s*:\s*([^;{}]+)/g;
  for (const match of clean.matchAll(pattern)) {
    const name = match[1];
    const value = match[2];
    if (name && value !== undefined) {
      definitions.push({ name, value: value.trim() });
    }
  }
  return definitions;
}

function findBlock(blocks: CssBlock[], selector: string): CssBlock | undefined {
  return blocks.find((block) => block.selector === selector);
}

function declarationsToMap(block: CssBlock | undefined): Map<string, string> {
  const map = new Map<string, string>();
  if (!block) return map;
  for (const declaration of block.declarations) {
    if (declaration.name.startsWith('--')) {
      map.set(declaration.name, declaration.value);
    }
  }
  return map;
}

function mergeVariables(...maps: Array<Map<string, string>>): Map<string, string> {
  const merged = new Map<string, string>();
  for (const map of maps) {
    for (const [name, value] of map) merged.set(name, value);
  }
  return merged;
}

function findTopLevelComma(value: string): number {
  let depth = 0;
  for (let i = 0; i < value.length; i += 1) {
    const char = value[i];
    if (char === '(') depth += 1;
    else if (char === ')') depth -= 1;
    else if (char === ',' && depth === 0) return i;
  }
  return -1;
}

/**
 * Resolves CSS `var(--token[, fallback])` references using the supplied variable map.
 * Throws MissingReferenceError / CircularReferenceError for validation.
 */
export function resolveCssVariables(
  input: string,
  variables: Map<string, string>,
  trail: string[] = []
): string {
  let output = '';
  let index = 0;

  while (index < input.length) {
    const start = input.indexOf('var(', index);
    if (start === -1) {
      output += input.slice(index);
      break;
    }
    output += input.slice(index, start);

    let depth = 1;
    let cursor = start + 4;
    while (cursor < input.length && depth > 0) {
      if (input[cursor] === '(') depth += 1;
      else if (input[cursor] === ')') depth -= 1;
      cursor += 1;
    }
    if (depth !== 0) {
      output += input.slice(start);
      break;
    }

    const inner = input.slice(start + 4, cursor - 1);
    const comma = findTopLevelComma(inner);
    const name = (comma === -1 ? inner : inner.slice(0, comma)).trim();
    const fallback = comma === -1 ? undefined : inner.slice(comma + 1).trim();

    if (!name.startsWith('--')) {
      output += input.slice(start, cursor);
    } else if (trail.includes(name)) {
      throw new CircularReferenceError([...trail, name]);
    } else if (variables.has(name)) {
      output += resolveCssVariables(variables.get(name) ?? '', variables, [...trail, name]);
    } else if (fallback !== undefined) {
      output += resolveCssVariables(fallback, variables, trail);
    } else {
      throw new MissingReferenceError(name);
    }

    index = cursor;
  }

  return output;
}

export function findDuplicateJsonKeys(source: string): string[] {
  const duplicates: string[] = [];
  const frames: Array<{ kind: 'object' | 'array'; keys: Set<string> }> = [];
  let index = 0;

  const skipWhitespace = () => {
    while (/\s/.test(source[index] ?? '')) index += 1;
  };

  while (index < source.length) {
    skipWhitespace();
    const char = source[index];
    if (char === '{') {
      frames.push({ kind: 'object', keys: new Set() });
      index += 1;
    } else if (char === '[') {
      frames.push({ kind: 'array', keys: new Set() });
      index += 1;
    } else if (char === '}' || char === ']') {
      frames.pop();
      index += 1;
    } else if (char === '"') {
      const start = index;
      index += 1;
      let escaped = false;
      while (index < source.length) {
        const current = source[index];
        index += 1;
        if (escaped) escaped = false;
        else if (current === '\\') escaped = true;
        else if (current === '"') break;
      }
      const raw = source.slice(start, index);
      skipWhitespace();
      const frame = frames.at(-1);
      if (source[index] === ':' && frame?.kind === 'object') {
        const key = JSON.parse(raw) as string;
        if (frame.keys.has(key)) duplicates.push(key);
        frame.keys.add(key);
      }
    } else {
      index += 1;
    }
  }

  return duplicates;
}

const VALID_HEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

export function isValidHexColor(value: string): boolean {
  return VALID_HEX.test(value.trim());
}

function collectJsonHexStrings(
  value: unknown,
  path: string[],
  output: Array<{ path: string; value: string }>
): void {
  if (typeof value === 'string') {
    if (value.trim().startsWith('#')) output.push({ path: path.join('.'), value });
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((entry, index) => collectJsonHexStrings(entry, [...path, String(index)], output));
    return;
  }
  if (typeof value === 'object' && value !== null) {
    for (const [key, entry] of Object.entries(value)) {
      collectJsonHexStrings(entry, [...path, key], output);
    }
  }
}

function getJsonPath(root: unknown, path: readonly string[]): unknown {
  return path.reduce<unknown>((current, part) => {
    if (typeof current !== 'object' || current === null || !(part in current)) return undefined;
    return (current as Record<string, unknown>)[part];
  }, root);
}

function formatNumber(value: number): string {
  return Number.isInteger(value)
    ? String(value)
    : value.toFixed(4).replace(/0+$/, '').replace(/\.$/, '');
}

function normalizeCssValue(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

function parseDimensionToPx(value: string): number | null {
  const trimmed = value.trim().toLowerCase();
  if (trimmed.endsWith('rem')) {
    const parsed = Number.parseFloat(trimmed.slice(0, -3));
    return Number.isFinite(parsed) ? parsed * 16 : null;
  }
  if (trimmed.endsWith('px')) {
    const parsed = Number.parseFloat(trimmed.slice(0, -2));
    return Number.isFinite(parsed) ? parsed : null;
  }
  const parsed = Number.parseFloat(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

export function parseColor(value: string): RgbaColor | null {
  const input = value.trim().toLowerCase();

  if (input.startsWith('#')) {
    const hex = input.slice(1);
    if (!/^(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(hex)) return null;
    if (hex.length === 3 || hex.length === 4) {
      const r = Number.parseInt(hex[0]! + hex[0]!, 16);
      const g = Number.parseInt(hex[1]! + hex[1]!, 16);
      const b = Number.parseInt(hex[2]! + hex[2]!, 16);
      const a = hex.length === 4 ? Number.parseInt(hex[3]! + hex[3]!, 16) / 255 : 1;
      return { r, g, b, a };
    }
    const r = Number.parseInt(hex.slice(0, 2), 16);
    const g = Number.parseInt(hex.slice(2, 4), 16);
    const b = Number.parseInt(hex.slice(4, 6), 16);
    const a = hex.length === 8 ? Number.parseInt(hex.slice(6, 8), 16) / 255 : 1;
    return { r, g, b, a };
  }

  const rgbMatch = input.match(/^rgba?\(([^)]+)\)$/);
  if (!rgbMatch) return null;
  const parts = rgbMatch[1]!
    .replace(/\//g, ' ')
    .split(/[,\s]+/)
    .filter(Boolean);
  if (parts.length < 3 || parts.length > 4) return null;

  const parseChannel = (part: string, max: number): number | null => {
    if (part.endsWith('%')) {
      const parsed = Number.parseFloat(part.slice(0, -1));
      return Number.isFinite(parsed) ? (parsed / 100) * max : null;
    }
    const parsed = Number.parseFloat(part);
    return Number.isFinite(parsed) ? parsed : null;
  };

  const r = parseChannel(parts[0]!, 255);
  const g = parseChannel(parts[1]!, 255);
  const b = parseChannel(parts[2]!, 255);
  const a = parts.length === 4 ? parseChannel(parts[3]!, 1) : 1;
  if (r === null || g === null || b === null || a === null) return null;
  return { r, g, b, a };
}

function compositeOver(color: RgbaColor, background: RgbaColor): RgbaColor {
  if (color.a >= 1) return color;
  const alpha = Math.max(0, color.a);
  return {
    r: color.r * alpha + background.r * (1 - alpha),
    g: color.g * alpha + background.g * (1 - alpha),
    b: color.b * alpha + background.b * (1 - alpha),
    a: 1,
  };
}

export function relativeLuminance(color: RgbaColor): number {
  const linearize = (channel: number): number => {
    const normalized = Math.min(1, Math.max(0, channel / 255));
    return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linearize(color.r) + 0.7152 * linearize(color.g) + 0.0722 * linearize(color.b);
}

export function contrastRatio(foreground: RgbaColor, background: RgbaColor): number {
  const backdrop =
    background.a >= 1 ? background : compositeOver(background, { r: 255, g: 255, b: 255, a: 1 });
  const compositedForeground = compositeOver(foreground, backdrop);
  const lighter = Math.max(relativeLuminance(compositedForeground), relativeLuminance(backdrop));
  const darker = Math.min(relativeLuminance(compositedForeground), relativeLuminance(backdrop));
  return (lighter + 0.05) / (darker + 0.05);
}

function pushDiagnostic(diagnostics: TokenDiagnostic[], diagnostic: TokenDiagnostic): void {
  diagnostics.push(diagnostic);
}

function validateCssFile(file: string, source: string, diagnostics: TokenDiagnostic[]): CssBlock[] {
  const blocks = parseCssBlocks(source);
  const seenBySelector = new Map<string, Map<string, number>>();

  for (const block of blocks) {
    const seen = seenBySelector.get(block.selector) ?? new Map<string, number>();
    seenBySelector.set(block.selector, seen);
    for (const declaration of block.declarations) {
      const previousLine = seen.get(declaration.name);
      if (previousLine !== undefined) {
        pushDiagnostic(diagnostics, {
          code: 'DUPLICATE_CSS_KEY',
          file,
          token: declaration.name,
          message: `Duplicate custom property "${declaration.name}" in "${block.selector}" (lines ${previousLine} and ${declaration.line}).`,
        });
      } else {
        seen.set(declaration.name, declaration.line);
      }
    }
  }

  const clean = stripCssComments(source);
  for (const match of clean.matchAll(/#[^\s;:,{}()"']+/g)) {
    const literal = match[0];
    if (!isValidHexColor(literal)) {
      pushDiagnostic(diagnostics, {
        code: 'INVALID_HEX',
        file,
        message: `Invalid hex colour literal "${literal}". Use 3, 4, 6 or 8 hex digits.`,
      });
    }
  }

  return blocks;
}

function validateJsonCatalogue(
  tokensJson: string,
  diagnostics: TokenDiagnostic[]
): Record<string, unknown> | null {
  for (const duplicate of findDuplicateJsonKeys(tokensJson)) {
    pushDiagnostic(diagnostics, {
      code: 'DUPLICATE_JSON_KEY',
      file: TOKEN_FILES.tokensJson,
      token: duplicate,
      message: `Duplicate JSON key "${duplicate}" in ${TOKEN_FILES.tokensJson}.`,
    });
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(tokensJson);
  } catch (error) {
    pushDiagnostic(diagnostics, {
      code: 'JSON_PARSE_ERROR',
      file: TOKEN_FILES.tokensJson,
      message: `Unable to parse ${TOKEN_FILES.tokensJson}: ${(error as Error).message}`,
    });
    return null;
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    pushDiagnostic(diagnostics, {
      code: 'JSON_PARSE_ERROR',
      file: TOKEN_FILES.tokensJson,
      message: `${TOKEN_FILES.tokensJson} must contain a JSON object.`,
    });
    return null;
  }

  const document = parsed as Record<string, unknown>;
  const hexStrings: Array<{ path: string; value: string }> = [];
  collectJsonHexStrings(document, [], hexStrings);
  for (const entry of hexStrings) {
    if (!isValidHexColor(entry.value)) {
      pushDiagnostic(diagnostics, {
        code: 'INVALID_HEX',
        file: TOKEN_FILES.tokensJson,
        token: entry.path,
        message: `Invalid hex colour "${entry.value}" at ${entry.path}. Use 3, 4, 6 or 8 hex digits.`,
      });
    }
  }

  for (const themeKey of ['color', 'colorLight'] as const) {
    const collection = document[themeKey];
    if (typeof collection !== 'object' || collection === null || Array.isArray(collection)) {
      pushDiagnostic(diagnostics, {
        code: 'JSON_CSS_MISMATCH',
        file: TOKEN_FILES.tokensJson,
        token: themeKey,
        message: `Expected object "${themeKey}" in ${TOKEN_FILES.tokensJson}.`,
      });
      continue;
    }
    for (const [key, value] of Object.entries(collection as Record<string, unknown>)) {
      if (typeof value !== 'string' || !isValidHexColor(value)) {
        pushDiagnostic(diagnostics, {
          code: 'INVALID_HEX',
          file: TOKEN_FILES.tokensJson,
          token: `${themeKey}.${key}`,
          message: `Expected a valid hex colour at ${themeKey}.${key}.`,
        });
      }
    }
  }

  return document;
}

export function validateTokenSources(
  sources: TokenSources,
  fileLabels: Partial<Record<keyof TokenSources, string>> = {}
): TokenValidationResult {
  const diagnostics: TokenDiagnostic[] = [];
  const files = {
    colorCss: fileLabels.colorCss ?? TOKEN_FILES.colorCss,
    tokensCss: fileLabels.tokensCss ?? TOKEN_FILES.tokensCss,
    globalsCss: fileLabels.globalsCss ?? TOKEN_FILES.globalsCss,
    tokensJson: fileLabels.tokensJson ?? TOKEN_FILES.tokensJson,
  };

  const colorBlocks = validateCssFile(files.colorCss, sources.colorCss, diagnostics);
  const tokenBlocks = validateCssFile(files.tokensCss, sources.tokensCss, diagnostics);
  const globalsCss = sources.globalsCss ?? '';

  const colorRoot = declarationsToMap(findBlock(colorBlocks, ':root'));
  const tokenRoot = declarationsToMap(findBlock(tokenBlocks, ':root'));
  const tokenDark = declarationsToMap(findBlock(tokenBlocks, '.dark'));
  const lightVariables = mergeVariables(colorRoot, tokenRoot);
  const darkVariables = mergeVariables(colorRoot, tokenRoot, tokenDark);

  const globalDefinitions = extractAllCustomPropertyDefinitions(globalsCss);
  const allDefinedVariables = new Set<string>([
    ...RUNTIME_PROVIDED_VARIABLES,
    ...colorRoot.keys(),
    ...tokenRoot.keys(),
    ...tokenDark.keys(),
    ...globalDefinitions.map((definition) => definition.name),
  ]);

  let referenceCount = 0;
  const checkMissingReferences = (file: string, source: string) => {
    const clean = stripCssComments(source);
    const reported = new Set<string>();
    for (const match of clean.matchAll(/var\(\s*(--[a-zA-Z0-9-]+)/g)) {
      referenceCount += 1;
      const token = match[1];
      if (!token) continue;
      if (!allDefinedVariables.has(token) && !reported.has(token)) {
        reported.add(token);
        pushDiagnostic(diagnostics, {
          code: 'MISSING_TOKEN_REFERENCE',
          file,
          token,
          message: `Missing token reference "${token}" in ${file}.`,
        });
      }
    }
  };

  checkMissingReferences(files.colorCss, sources.colorCss);
  checkMissingReferences(files.tokensCss, sources.tokensCss);
  checkMissingReferences(files.globalsCss, globalsCss);

  const reportedCycles = new Set<string>();
  for (const [theme, variables] of [
    ['light', lightVariables],
    ['dark', darkVariables],
  ] as const) {
    for (const token of variables.keys()) {
      try {
        resolveCssVariables(`var(${token})`, variables);
      } catch (error) {
        if (error instanceof CircularReferenceError) {
          const chain = error.chain.join(' -> ');
          if (!reportedCycles.has(chain)) {
            reportedCycles.add(chain);
            pushDiagnostic(diagnostics, {
              code: 'CIRCULAR_TOKEN_REFERENCE',
              file: files.tokensCss,
              token,
              message: `Circular token reference in ${theme} theme: ${chain}.`,
            });
          }
        }
      }
    }
  }

  for (const token of tokenRoot.keys()) {
    if (!tokenDark.has(token) && !STRUCTURAL_ROOT_ONLY_TOKENS.has(token)) {
      pushDiagnostic(diagnostics, {
        code: 'LIGHT_DARK_PARITY',
        file: files.tokensCss,
        token,
        message: `Token "${token}" is declared in :root but has no .dark value (and is not an allowed structural root-only token).`,
      });
    }
  }
  for (const token of tokenDark.keys()) {
    if (!tokenRoot.has(token)) {
      pushDiagnostic(diagnostics, {
        code: 'LIGHT_DARK_PARITY',
        file: files.tokensCss,
        token,
        message: `Token "${token}" is declared in .dark but not in :root.`,
      });
    }
  }

  const contrastChecks: ContrastCheck[] = [];
  for (const theme of ['light', 'dark'] as const) {
    const variables = theme === 'light' ? lightVariables : darkVariables;
    for (const pair of CONTRAST_PAIRS) {
      try {
        const foregroundValue = resolveCssVariables(`var(${pair.foreground})`, variables);
        const backgroundValue = resolveCssVariables(`var(${pair.background})`, variables);
        const foreground = parseColor(foregroundValue);
        const background = parseColor(backgroundValue);
        if (!foreground || !background) {
          pushDiagnostic(diagnostics, {
            code: 'UNRESOLVED_COLOR',
            file: files.tokensCss,
            token: `${pair.foreground} on ${pair.background}`,
            message: `Unable to resolve ${theme} contrast pair ${pair.foreground} (${foregroundValue}) on ${pair.background} (${backgroundValue}).`,
          });
          continue;
        }
        const ratio = contrastRatio(foreground, background);
        const pass = ratio >= pair.threshold;
        contrastChecks.push({
          theme,
          foreground: pair.foreground,
          background: pair.background,
          ratio,
          threshold: pair.threshold,
          kind: pair.kind,
          pass,
        });
        if (!pass) {
          pushDiagnostic(diagnostics, {
            code: 'CONTRAST_FAILURE',
            file: files.tokensCss,
            token: `${pair.foreground} on ${pair.background}`,
            message: `${theme} ${pair.kind} contrast ${pair.foreground} (${foregroundValue}) on ${pair.background} (${backgroundValue}) is ${ratio.toFixed(2)}:1; required ${pair.threshold}:1.`,
          });
        }
      } catch (error) {
        if (error instanceof MissingReferenceError) {
          pushDiagnostic(diagnostics, {
            code: 'UNRESOLVED_COLOR',
            file: files.tokensCss,
            token: `${pair.foreground} on ${pair.background}`,
            message: `${theme} contrast pair references missing token "${error.token}".`,
          });
        } else {
          throw error;
        }
      }
    }
  }

  const jsonDocument = validateJsonCatalogue(sources.tokensJson, diagnostics);
  if (jsonDocument) {
    const mappedColorKeys = new Set(
      JSON_RUNTIME_MAPPINGS.filter(
        (mapping) => mapping.jsonPath[0] === 'color' || mapping.jsonPath[0] === 'colorLight'
      ).map((mapping) => mapping.jsonPath.join('.'))
    );

    for (const themeKey of ['color', 'colorLight'] as const) {
      const collection = jsonDocument[themeKey];
      if (typeof collection !== 'object' || collection === null || Array.isArray(collection)) {
        continue;
      }
      for (const key of Object.keys(collection as Record<string, unknown>)) {
        const path = `${themeKey}.${key}`;
        if (!mappedColorKeys.has(path)) {
          pushDiagnostic(diagnostics, {
            code: 'UNMAPPED_JSON_TOKEN',
            file: files.tokensJson,
            token: path,
            message: `JSON colour field "${path}" has no runtime CSS token mapping in scripts/tokens/validator.ts.`,
          });
        }
      }
    }

    for (const mapping of JSON_RUNTIME_MAPPINGS) {
      const jsonValue = getJsonPath(jsonDocument, mapping.jsonPath);
      const path = mapping.jsonPath.join('.');
      const cssMap = mapping.theme === 'light' ? lightVariables : darkVariables;
      let cssValue: string;
      try {
        cssValue = resolveCssVariables(`var(${mapping.token})`, cssMap);
      } catch (error) {
        if (error instanceof MissingReferenceError) {
          pushDiagnostic(diagnostics, {
            code: 'JSON_CSS_MISMATCH',
            file: files.tokensJson,
            token: path,
            message: `Mapped runtime token "${mapping.token}" is missing (${mapping.theme}).`,
          });
          continue;
        }
        throw error;
      }

      if (jsonValue === undefined) {
        pushDiagnostic(diagnostics, {
          code: 'JSON_CSS_MISMATCH',
          file: files.tokensJson,
          token: path,
          message: `JSON field "${path}" is missing (expected runtime ${mapping.theme} token "${mapping.token}").`,
        });
        continue;
      }

      if (mapping.kind === 'color') {
        const jsonString = typeof jsonValue === 'string' ? jsonValue.trim().toLowerCase() : '';
        const cssString = cssValue.trim().toLowerCase();
        if (jsonString !== cssString) {
          pushDiagnostic(diagnostics, {
            code: 'JSON_CSS_MISMATCH',
            file: files.tokensJson,
            token: path,
            message: `JSON "${path}" (${String(jsonValue)}) does not match runtime ${mapping.theme} ${mapping.token} (${cssValue}).`,
          });
        }
      } else if (mapping.kind === 'string') {
        if (
          typeof jsonValue !== 'string' ||
          normalizeCssValue(jsonValue) !== normalizeCssValue(cssValue)
        ) {
          pushDiagnostic(diagnostics, {
            code: 'JSON_CSS_MISMATCH',
            file: files.tokensJson,
            token: path,
            message: `JSON "${path}" (${String(jsonValue)}) does not match runtime ${mapping.theme} ${mapping.token} (${cssValue}).`,
          });
        }
      } else {
        const cssPx = parseDimensionToPx(cssValue);
        const jsonPx =
          mapping.kind === 'remToPx' || mapping.kind === 'px'
            ? typeof jsonValue === 'number'
              ? jsonValue
              : Number.parseFloat(String(jsonValue))
            : Number.NaN;
        if (cssPx === null || !Number.isFinite(jsonPx) || Math.abs(cssPx - jsonPx) > 1e-6) {
          pushDiagnostic(diagnostics, {
            code: 'JSON_CSS_MISMATCH',
            file: files.tokensJson,
            token: path,
            message: `JSON "${path}" (${String(jsonValue)}) does not match runtime ${mapping.theme} ${mapping.token} (${cssValue} = ${cssPx === null ? 'unparseable' : `${formatNumber(cssPx)}px`}).`,
          });
        }
      }
    }
  }

  return {
    ok: diagnostics.length === 0,
    diagnostics,
    contrastChecks,
    stats: {
      primitives: colorRoot.size,
      rootTokens: tokenRoot.size,
      darkTokens: tokenDark.size,
      references: referenceCount,
    },
  };
}

export async function loadTokenSources(repoRoot = REPO_ROOT): Promise<TokenSources> {
  const [colorCss, tokensCss, globalsCss, tokensJson] = await Promise.all([
    readFile(join(repoRoot, TOKEN_FILES.colorCss), 'utf8'),
    readFile(join(repoRoot, TOKEN_FILES.tokensCss), 'utf8'),
    readFile(join(repoRoot, TOKEN_FILES.globalsCss), 'utf8'),
    readFile(join(repoRoot, TOKEN_FILES.tokensJson), 'utf8'),
  ]);
  return { colorCss, tokensCss, globalsCss, tokensJson };
}

export async function validateRepositoryTokens(
  repoRoot = REPO_ROOT
): Promise<TokenValidationResult> {
  const sources = await loadTokenSources(repoRoot);
  return validateTokenSources(sources);
}
