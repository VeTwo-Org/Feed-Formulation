import { DATA_DIR, PACKAGES_DIR } from './paths';
import { runCheck } from './check';

try {
  await runCheck(DATA_DIR, PACKAGES_DIR);
} catch (err) {
  console.error((err as Error).message);
  process.exit(1);
}
