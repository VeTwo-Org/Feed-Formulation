import { z } from "zod";
export declare const AnimalRequirementSchema: z.ZodObject<{
    totalIntakeKg: z.ZodUnion<readonly [z.ZodNumber, z.ZodObject<{
        min: z.ZodNumber;
        max: z.ZodNumber;
    }, z.core.$strip>]>;
    reqCP_kg: z.ZodNumber;
    reqDE_mcal: z.ZodNumber;
    reqCa_g: z.ZodNumber;
    reqP_g: z.ZodNumber;
}, z.core.$strip>;
export declare const UserFeedSchema: z.ZodObject<{
    name: z.ZodString;
    ratio: z.ZodOptional<z.ZodNumber>;
    minKg: z.ZodOptional<z.ZodNumber>;
    maxKg: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
//# sourceMappingURL=animal.schema.d.ts.map