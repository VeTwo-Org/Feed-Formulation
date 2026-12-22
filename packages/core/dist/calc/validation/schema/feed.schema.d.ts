import { z } from "zod";
export declare const FeedConstraintSchema: z.ZodObject<{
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
}, z.core.$strip>;
export declare const FeedTypeSchema: z.ZodUnion<readonly [z.ZodEnum<{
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
export declare const FeedSchema: z.ZodObject<{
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
}, z.core.$strip>;
export declare const FeedDatabaseSchema: z.ZodRecord<z.ZodString, z.ZodObject<{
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
//# sourceMappingURL=feed.schema.d.ts.map