import { GENERATED_DIR } from "./paths";
import { cleanGenerated } from "./generate";

await cleanGenerated(GENERATED_DIR);
console.log(
  "generated datasets removed (package.json membership stubs kept, data/ untouched)",
);
