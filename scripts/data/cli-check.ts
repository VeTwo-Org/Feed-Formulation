import { DATA_DIR, GENERATED_DIR } from "./paths";
import { runCheck } from "./check";

try {
  await runCheck(DATA_DIR, GENERATED_DIR);
} catch (err) {
  console.error((err as Error).message);
  process.exit(1);
}
