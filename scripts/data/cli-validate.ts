import { DATA_DIR } from './paths';
import { runValidate } from './validate';

try {
  await runValidate(DATA_DIR);
} catch (err) {
  console.error((err as Error).message);
  process.exit(1);
}
