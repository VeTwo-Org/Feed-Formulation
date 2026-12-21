#!/usr/bin/env tsx
//==========================================================================================//
//  Animal Condition & Status — Interactive TUI Test Harness                                //
//  Enter animal data, see resolved status output visually in the terminal.                 //
//==========================================================================================//

import readline from "readline";
import chalk from "chalk";
import {
  resolveAnimalStatus,
  speciesResolverRegistry,
  type AnimalStatusResult,
} from "../calc/animal-status";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(prompt: string): Promise<string> {
  return new Promise((resolve) => rl.question(prompt, resolve));
}

function printHeader() {
  console.clear();
  console.log(
    chalk.bold.cyan(
      "╔════════════════════════════════════════════════════════════╗",
    ),
  );
  console.log(
    chalk.bold.cyan(
      "║     ANIMAL CONDITION & STATUS — INTERACTIVE TEST HARNESS     ║",
    ),
  );
  console.log(
    chalk.bold.cyan(
      "╚════════════════════════════════════════════════════════════╝",
    ),
  );
  console.log();
  console.log(chalk.gray("Enter animal data to resolve its condition status."));
  console.log(chalk.gray("Type 'quit' or 'exit' at any prompt to leave.\n"));
}

function printResult(result: AnimalStatusResult) {
  console.log();
  console.log(
    chalk.bold.cyan(
      "┌────────────────────────────────────────────────────────────┐",
    ),
  );
  console.log(
    chalk.bold.cyan(
      "│                    RESOLUTION RESULT                       │",
    ),
  );
  console.log(
    chalk.bold.cyan(
      "└────────────────────────────────────────────────────────────┘",
    ),
  );
  console.log();

  if (!result.success) {
    console.log(chalk.bold.red("  Status: FAILED (Validation Error)"));
    console.log();
    console.log(chalk.red("  Code:"), result.code);
    console.log(chalk.red("  Message:"), result.message);
    if (result.species) console.log(chalk.red("  Species:"), result.species);
    if (result.field) console.log(chalk.red("  Field:"), result.field);
    if (result.parameterDetails) {
      console.log(
        chalk.red("  Details:"),
        JSON.stringify(result.parameterDetails),
      );
    }
    console.log();
    return;
  }

  console.log(chalk.bold.green("  Status: OK"));
  console.log();
  console.log(chalk.gray("  Output Contract:"));
  console.log(`    ${chalk.bold("species:")}        ${result.species}`);
  console.log(`    ${chalk.bold("statusId:")}       ${result.statusId}`);
  console.log(
    `    ${chalk.bold("weightKg:")}       ${result.parametersUsed.weightKg ?? "N/A"} kg`,
  );
  if (result.parametersUsed.ageInMonths !== undefined) {
    console.log(
      `    ${chalk.bold("ageInMonths:")}  ${result.parametersUsed.ageInMonths} months`,
    );
  }
  if (result.metadata) {
    console.log(chalk.gray("  Metadata:"), JSON.stringify(result.metadata));
  }
  console.log();
}

async function promptManualInput() {
  console.log(chalk.bold("\n  Manual Mode — enter a status ID directly"));
  console.log(
    chalk.gray(
      "  Example status IDs: growing_4m, working_light, adult_average, pregnant_5m, stallions_breeding",
    ),
  );

  const species = await question("  Species (horse): ");
  if (["quit", "exit"].includes(species.toLowerCase())) return null;

  const season = await question("  Season (summer/winter): ");
  if (["quit", "exit"].includes(season.toLowerCase())) return null;

  const weightStr = await question("  Weight (kg): ");
  if (["quit", "exit"].includes(weightStr.toLowerCase())) return null;

  const statusId = await question("  Status ID: ");
  if (["quit", "exit"].includes(statusId.toLowerCase())) return null;

  return {
    species: species.toLowerCase(),
    season: season as "summer" | "winter",
    weightKg: parseFloat(weightStr),
    statusId,
  };
}

async function promptAutomaticInput() {
  console.log(chalk.bold("\n  Automatic Mode — enter animal attributes"));
  console.log(
    chalk.gray("  The system will calculate the status from your answers."),
  );

  const species = await question("  Species (horse): ");
  if (["quit", "exit"].includes(species.toLowerCase())) return null;

  const season = await question("  Season (summer/winter): ");
  if (["quit", "exit"].includes(season.toLowerCase())) return null;

  const weightStr = await question("  Weight (kg): ");
  if (["quit", "exit"].includes(weightStr.toLowerCase())) return null;

  const ageStr = await question("  Age (months): ");
  if (["quit", "exit"].includes(ageStr.toLowerCase())) return null;

  const age = parseInt(ageStr, 10);

  const input: Record<string, unknown> = {
    species: species.toLowerCase(),
    season: season as "summer" | "winter",
    weightKg: parseFloat(weightStr),
    ageMonths: age,
  };

  if (age < 24) {
    // --- Growing animal (0–23 months) ---
    console.log(chalk.gray("  → Growing animal (age < 24 months)"));
    const working = await question("  Is the animal working? (y/n): ");
    if (working.toLowerCase() === "y") {
      const wi = await question(
        "  Work intensity (light/moderate/heavy/very_heavy): ",
      );
      input.workIntensity = wi;
    }
  } else {
    // --- Adult animal (>= 24 months) ---
    console.log(chalk.gray("  → Adult animal (age >= 24 months)"));

    const sex = await question("  Sex (male/female/gelding): ");
    if (["quit", "exit"].includes(sex.toLowerCase())) return null;
    input.sex = sex as "male" | "female" | "gelding";

    const working = await question("  Is the animal working? (y/n): ");
    if (working.toLowerCase() === "y") {
      input.productionCategory = "worker";
      const wi = await question(
        "  Work intensity (light/moderate/heavy/very_heavy): ",
      );
      input.workIntensity = wi;
    } else {
      const breeding = await question("  Is the animal breeding? (y/n): ");
      if (breeding.toLowerCase() === "y") {
        input.productionCategory = "breeder";

        if (input.sex === "gelding") {
          console.log(
            chalk.red("  ⚠ Geldings cannot be classified as breeders."),
          );
          return null;
        }

        if (input.sex === "male") {
          const ib = await question("  Is the male breeding? (true/false): ");
          input.isBreeding = ib.toLowerCase() === "true";
        } else if (input.sex === "female") {
          const state = await question(
            "  Reproductive state (pregnant/lactating/neither): ",
          );
          if (state.toLowerCase() === "pregnant") {
            const month = await question("  Pregnant month (1–11): ");
            input.pregnantMonth = parseInt(month, 10);
          } else if (state.toLowerCase() === "lactating") {
            const month = await question("  Lactating month (1–6): ");
            input.lactatingMonth = parseInt(month, 10);
          }
        }
      } else {
        input.productionCategory = "maintained";
        const ml = await question(
          "  Maintenance level (minimum/average/high): ",
        );
        input.maintenanceLevel = ml;
      }
    }
  }

  return input as never;
}

async function main() {
  printHeader();

  while (true) {
    const modeStr = await question("  Mode (manual/automatic) or 'quit': ");
    if (["quit", "exit"].includes(modeStr.toLowerCase())) break;

    if (modeStr !== "manual" && modeStr !== "automatic") {
      console.log(chalk.red("  Invalid mode. Use 'manual' or 'automatic'.\n"));
      continue;
    }

    let input: unknown;
    if (modeStr === "manual") {
      input = await promptManualInput();
    } else {
      input = await promptAutomaticInput();
    }

    if (input === null) {
      console.log(chalk.gray("  Returning to mode selection.\n"));
      continue;
    }

    console.log(chalk.gray("\n  Resolving..."));

    if (modeStr === "manual") {
      const manualInput = input as {
        species: string;
        season: string;
        weightKg: number;
        statusId: string;
      };
      const resolver = speciesResolverRegistry.get(manualInput.species);
      if (!resolver) {
        printResult({
          success: false,
          code: "UNREGISTERED_SPECIES",
          message: `No resolver registered for species "${manualInput.species}".`,
          species: manualInput.species,
        });
        continue;
      }
      let definitions: Record<string, unknown>;
      try {
        definitions = resolver.loadDefinitions();
      } catch {
        printResult({
          success: false,
          code: "MISSING_DEFINITIONS",
          message: `Failed to load definitions for "${manualInput.species}".`,
          species: manualInput.species,
        });
        continue;
      }
      if (!(manualInput.statusId in definitions)) {
        printResult({
          success: false,
          code: "INVALID_STATUS_RESULT",
          message: `Status "${manualInput.statusId}" not found for "${manualInput.species}".`,
          species: manualInput.species,
          field: "statusId",
        });
        continue;
      }
      printResult({
        success: true,
        species: manualInput.species,
        statusId: manualInput.statusId,
        statusDefinition: definitions[manualInput.statusId],
        parametersUsed: {
          season: manualInput.season,
          weightKg: manualInput.weightKg,
        },
      });
    } else {
      const result = resolveAnimalStatus(input);
      printResult(result);
    }

    const again = await question("  Test another? (y/n): ");
    if (again.toLowerCase() !== "y") break;
    console.log();
  }

  console.log(chalk.bold.green("\n  Goodbye!\n"));
  rl.close();
}

main().catch((err) => {
  console.error(chalk.red("Fatal error:"), err);
  rl.close();
  process.exit(1);
});
