import { z } from "zod";
export declare const DietInputSchema: z.ZodObject<{
    species: z.ZodString;
    feedDatabase: z.ZodRecord<z.ZodString, z.ZodObject<{
        type: z.ZodUnion<readonly [z.ZodEnum<{
            energy: "energy";
            mineral: "mineral";
            mineral_calcium: "mineral_calcium";
            mineral_phosphorus: "mineral_phosphorus";
            protein: "protein";
            roughage: "roughage";
        }>, z.ZodArray<z.ZodEnum<{
            mineral: "mineral";
            mineral_calcium: "mineral_calcium";
            mineral_phosphorus: "mineral_phosphorus";
        }>>]>;
        cp: z.ZodNumber;
        de: z.ZodNumber;
        ca: z.ZodNumber;
        p: z.ZodNumber;
        constraints: z.ZodOptional<z.ZodObject<{
            maxFraction: z.ZodOptional<z.ZodNumber>;
            warningFraction: z.ZodOptional<z.ZodNumber>;
            maxKg: z.ZodOptional<z.ZodNumber>;
            warningKg: z.ZodOptional<z.ZodNumber>;
            solver: z.ZodOptional<z.ZodEnum<{
                hard: "hard";
                none: "none";
                warning: "warning";
            }>>;
            warningMessage: z.ZodOptional<z.ZodString>;
            recommendation: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>;
    }, z.core.$strip>>;
    roughages: z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        ratio: z.ZodOptional<z.ZodNumber>;
        minKg: z.ZodOptional<z.ZodNumber>;
        maxKg: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strip>>;
    concentrates: z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        ratio: z.ZodOptional<z.ZodNumber>;
        minKg: z.ZodOptional<z.ZodNumber>;
        maxKg: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strip>>;
    minerals: z.ZodOptional<z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        ratio: z.ZodOptional<z.ZodNumber>;
        minKg: z.ZodOptional<z.ZodNumber>;
        maxKg: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strip>>>;
    forageFractionOverride: z.ZodOptional<z.ZodNumber>;
    cpTolerancePct: z.ZodOptional<z.ZodNumber>;
    roughageConcentrateRatio: z.ZodOptional<z.ZodObject<{
        roughage: z.ZodNumber;
        concentrate: z.ZodNumber;
    }, z.core.$strip>>;
    animal: z.ZodObject<{
        totalIntakeKg: z.ZodUnion<readonly [z.ZodNumber, z.ZodObject<{
            min: z.ZodNumber;
            max: z.ZodNumber;
        }, z.core.$strip>]>;
        reqCP_kg: z.ZodNumber;
        reqDE_mcal: z.ZodNumber;
        reqCa_g: z.ZodNumber;
        reqP_g: z.ZodNumber;
    }, z.core.$strip>;
}, z.core.$strip>;
//# sourceMappingURL=dietInput.schema.d.ts.map