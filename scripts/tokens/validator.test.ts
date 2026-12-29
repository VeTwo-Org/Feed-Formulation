import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  contrastRatio,
  findDuplicateJsonKeys,
  isValidHexColor,
  loadTokenSources,
  parseColor,
  validateRepositoryTokens,
  validateTokenSources,
  relativeLuminance,
} from './validator';

function replaceOnce(source: string, search: string, replacement: string): string {
  assert.equal(source.includes(search), true, `expected fixture to contain: ${search}`);
  return source.replace(search, replacement);
}

describe('token math and parsing helpers', () => {
  it('validates 3/4/6/8 digit hex values', () => {
    assert.equal(isValidHexColor('#fff'), true);
    assert.equal(isValidHexColor('#ffff'), true);
    assert.equal(isValidHexColor('#737373'), true);
    assert.equal(isValidHexColor('#73737380'), true);
    assert.equal(isValidHexColor('#73737'), false);
    assert.equal(isValidHexColor('#GGGGGG'), false);
    assert.equal(isValidHexColor('737373'), false);
  });

  it('parses hex and rgb/rgba values', () => {
    assert.deepEqual(parseColor('#737373'), {
      r: 115,
      g: 115,
      b: 115,
      a: 1,
    });
    assert.deepEqual(parseColor('rgb(0 0 0 / 0.4)'), {
      r: 0,
      g: 0,
      b: 0,
      a: 0.4,
    });
    assert.deepEqual(parseColor('rgba(255, 255, 255, 0.16)'), {
      r: 255,
      g: 255,
      b: 255,
      a: 0.16,
    });
    assert.equal(parseColor('not-a-colour'), null);
  });

  it('computes WCAG relative luminance and contrast ratios', () => {
    const white = parseColor('#ffffff')!;
    const black = parseColor('#000000')!;
    const input = parseColor('#737373')!;
    const night = parseColor('#0c0c0c')!;

    assert.equal(Math.round(relativeLuminance(white) * 1000) / 1000, 1);
    assert.equal(Math.round(relativeLuminance(black) * 1000) / 1000, 0);
    assert.ok(Math.abs(contrastRatio(input, white) - 4.74) < 0.01);
    assert.ok(Math.abs(contrastRatio(input, night) - 4.13) < 0.01);
    assert.ok(Math.abs(contrastRatio(white, black) - 21) < 0.01);
  });

  it('detects duplicate JSON keys at any object depth', () => {
    assert.deepEqual(findDuplicateJsonKeys('{"a": 1, "b": {"x": 1, "x": 2}}'), ['x']);
    assert.deepEqual(findDuplicateJsonKeys('{"a": 1, "b": {"x": 1}, "c": {"x": 2}}'), []);
    assert.deepEqual(findDuplicateJsonKeys('{"a": 1, "a": 2}'), ['a']);
  });
});

describe('repository token validation', () => {
  it('passes the current token sources', async () => {
    const result = await validateRepositoryTokens();
    assert.equal(result.ok, true, JSON.stringify(result.diagnostics, null, 2));
    assert.equal(result.diagnostics.length, 0);
    assert.ok(result.contrastChecks.length >= 60);
    assert.equal(
      result.contrastChecks.every((check) => check.pass),
      true
    );
    assert.equal(result.stats.rootTokens, 47);
    assert.equal(result.stats.darkTokens, 42);
  });

  it('fails a duplicate JSON key', async () => {
    const sources = await loadTokenSources();
    const duplicate = replaceOnce(
      sources.tokensJson,
      '"background": "#0C0C0C",',
      '"background": "#0C0C0C",\n    "background": "#0C0C0C",'
    );
    const result = validateTokenSources({ ...sources, tokensJson: duplicate });
    assert.equal(result.ok, false);
    assert.ok(result.diagnostics.some((diagnostic) => diagnostic.code === 'DUPLICATE_JSON_KEY'));
  });

  it('fails a duplicate CSS custom property in the same scope', async () => {
    const sources = await loadTokenSources();
    const duplicate = replaceOnce(
      sources.tokensCss,
      '  --background: var(--color-white);',
      '  --background: var(--color-white);\n  --background: var(--color-white);'
    );
    const result = validateTokenSources({ ...sources, tokensCss: duplicate });
    assert.equal(result.ok, false);
    assert.ok(result.diagnostics.some((diagnostic) => diagnostic.code === 'DUPLICATE_CSS_KEY'));
  });

  it('fails a missing token reference', async () => {
    const sources = await loadTokenSources();
    const missing = replaceOnce(
      sources.tokensCss,
      '  --background: var(--color-white);',
      '  --background: var(--color-does-not-exist);'
    );
    const result = validateTokenSources({ ...sources, tokensCss: missing });
    assert.equal(result.ok, false);
    assert.ok(
      result.diagnostics.some(
        (diagnostic) =>
          diagnostic.code === 'MISSING_TOKEN_REFERENCE' &&
          diagnostic.token === '--color-does-not-exist'
      )
    );
  });

  it('fails an invalid hex literal', async () => {
    const sources = await loadTokenSources();
    const invalid = replaceOnce(
      sources.colorCss,
      '--color-ink-500: #737373;',
      '--color-ink-500: #73737;'
    );
    const result = validateTokenSources({ ...sources, colorCss: invalid });
    assert.equal(result.ok, false);
    assert.ok(result.diagnostics.some((diagnostic) => diagnostic.code === 'INVALID_HEX'));
  });

  it('fails light/dark parity when a themeable token loses its dark value', async () => {
    const sources = await loadTokenSources();
    const missingDark = replaceOnce(
      sources.tokensCss,
      '  --accent-foreground: var(--color-ink-950);',
      ''
    );
    const result = validateTokenSources({ ...sources, tokensCss: missingDark });
    assert.equal(result.ok, false);
    assert.ok(
      result.diagnostics.some(
        (diagnostic) =>
          diagnostic.code === 'LIGHT_DARK_PARITY' && diagnostic.token === '--accent-foreground'
      )
    );
  });

  it('fails on a WCAG contrast violation for a control token', async () => {
    const sources = await loadTokenSources();
    const lowContrastInput = replaceOnce(
      sources.tokensCss,
      '  --input: var(--color-ink-500);',
      '  --input: var(--color-ink-300);'
    );
    const result = validateTokenSources({ ...sources, tokensCss: lowContrastInput });
    assert.equal(result.ok, false);
    const failure = result.diagnostics.find((diagnostic) => diagnostic.code === 'CONTRAST_FAILURE');
    assert.ok(failure);
    assert.equal(failure.token, '--input on --background');
    assert.ok(result.contrastChecks.some((check) => check.theme === 'light' && !check.pass));
  });

  it('fails on a WCAG contrast violation for a text token', async () => {
    const sources = await loadTokenSources();
    const lowContrastText = replaceOnce(
      sources.tokensCss,
      '  --muted-foreground: var(--color-ink-600);',
      '  --muted-foreground: var(--color-ink-300);'
    );
    const result = validateTokenSources({ ...sources, tokensCss: lowContrastText });
    assert.equal(result.ok, false);
    const failure = result.diagnostics.find(
      (diagnostic) =>
        diagnostic.code === 'CONTRAST_FAILURE' &&
        diagnostic.token === '--muted-foreground on --background'
    );
    assert.ok(failure);
    assert.ok(
      result.contrastChecks.some(
        (check) => check.theme === 'light' && check.kind === 'text' && !check.pass
      )
    );
  });

  it('fails when the JSON catalogue drifts from runtime CSS', async () => {
    const sources = await loadTokenSources();
    const drifted = replaceOnce(
      sources.tokensJson,
      '"background": "#FFFFFF",',
      '"background": "#000000",'
    );
    const result = validateTokenSources({ ...sources, tokensJson: drifted });
    assert.equal(result.ok, false);
    const mismatch = result.diagnostics.find(
      (diagnostic) => diagnostic.code === 'JSON_CSS_MISMATCH'
    );
    assert.ok(mismatch);
    assert.equal(mismatch.token, 'colorLight.background');
  });
});
