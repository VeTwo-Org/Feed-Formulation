import { z } from "zod";
export declare const MineralLimitSchema: z.ZodObject<{
    min: z.ZodNumber;
    max: z.ZodNumber;
    tolerancePercent: z.ZodNumber;
}, z.core.$strip>;
export declare const AnimalMineralLimitSchema: z.ZodObject<{
    calcium: z.ZodObject<{
        min: z.ZodNumber;
        max: z.ZodNumber;
        tolerancePercent: z.ZodNumber;
    }, z.core.$strip>;
    phosphorus: z.ZodObject<{
        min: z.ZodNumber;
        max: z.ZodNumber;
        tolerancePercent: z.ZodNumber;
    }, z.core.$strip>;
}, z.core.$strip>;
//# sourceMappingURL=mineral.schema.d.ts.map