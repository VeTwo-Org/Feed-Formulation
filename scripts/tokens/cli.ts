import { validateRepositoryTokens } from './validator';

const args = new Set(process.argv.slice(2));
const showMatrix = args.has('--matrix');
const result = await validateRepositoryTokens();

const lightChecks = result.contrastChecks.filter((check) => check.theme === 'light');
const darkChecks = result.contrastChecks.filter((check) => check.theme === 'dark');
const passedChecks = result.contrastChecks.filter((check) => check.pass).length;

console.log(
  `Token validation ${result.ok ? 'PASS' : 'FAIL'} — ${result.stats.primitives} primitives, ${result.stats.rootTokens} root tokens, ${result.stats.darkTokens} dark tokens, ${result.stats.references} CSS references, ${passedChecks}/${result.contrastChecks.length} contrast checks passed.`
);
console.log(
  `Contrast matrix: light ${lightChecks.filter((check) => check.pass).length}/${lightChecks.length}, dark ${darkChecks.filter((check) => check.pass).length}/${darkChecks.length}.`
);

if (result.diagnostics.length > 0) {
  console.error('\nDiagnostics:');
  for (const diagnostic of result.diagnostics) {
    const token = diagnostic.token ? ` [${diagnostic.token}]` : '';
    console.error(`  - ${diagnostic.code}${token} (${diagnostic.file}): ${diagnostic.message}`);
  }
}

if (showMatrix || !result.ok) {
  console.log('\nWCAG 2.2 contrast matrix (runtime tokens):');
  console.log(
    'theme  kind      foreground             background             ratio   required  result'
  );
  for (const check of result.contrastChecks) {
    console.log(
      `${check.theme.padEnd(6)} ${check.kind.padEnd(9)} ${check.foreground.padEnd(22)} ${check.background.padEnd(22)} ${check.ratio.toFixed(2).padStart(5)}:1 ${String(check.threshold).padStart(5)}:1   ${check.pass ? 'PASS' : 'FAIL'}`
    );
  }
}

if (!result.ok) {
  process.exitCode = 1;
}
