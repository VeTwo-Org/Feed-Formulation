import { Quantity } from "@vetwo/units";
import {
  nutritionMath,
  coefficientResolver,
  BasisConverter,
} from "@vetwo/nutrition-units";

const intake = Quantity.of(10, "kg/day");

// Nutrient contributions — reporting unit chosen automatically per nutrient
nutritionMath.calculate(intake, Quantity.of(12, "%"), "cp"); // 1200 g/day
nutritionMath.calculate(intake, Quantity.of(0.9, "%"), "ca"); // 90 g/day
nutritionMath.calculate(intake, Quantity.of(80, "mg/kg"), "fe"); // 800 mg/day
nutritionMath.calculate(intake, Quantity.of(3.2, "Mcal/kg"), "de"); // 32 Mcal/day
nutritionMath.calculate(intake, Quantity.of(5000, "IU/kg"), "vitA"); // 50000 IU/day

// Diet cost
coefficientResolver.getCostCoefficient(intake, Quantity.of(0.35, "cur/kg")); // 3.5 cur/day

// As-fed <-> dry-matter conversion
const dm = Quantity.of(88, "%");
const cpDmBasis = Quantity.of(15, "% DM");
BasisConverter.toAsFed(cpDmBasis, dm); // 13.2 % (as-fed)

// Plain numeric coefficient for an LP solver — units never reach the solver
coefficientResolver.getCoefficient(
  Quantity.of(1, "kg/day"),
  Quantity.of(12, "%"),
  "cp",
); // 120

// console.log(result1)
