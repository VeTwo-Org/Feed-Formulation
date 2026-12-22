export interface FeedRow {
    feedStuff: string;
    amount: string | number;
    cp: string | number;
    de: string | number;
}
export interface CalculationResult {
    title: string;
    rows: FeedRow[];
    comment: string;
}
export interface NutrientValues {
    de: number;
    cp: number;
    ca: number;
    p: number;
    [key: string]: number;
}
export interface HorseRequirements {
    requirements: {
        [bw: string]: {
            [condition: string]: NutrientValues;
        };
    };
    consumptionRange: {
        [condition: string]: {
            forage: number[];
            concentrate: number[];
            total: number[];
        };
    };
}
export type WorkLevel = "minimum" | "average" | "high" | "light" | "moderate" | "heavy" | "very_heavy";
export interface BaseParams {
    ageInMonths: number;
    work: WorkLevel;
}
export interface MaleParams extends BaseParams {
    sex: "male";
    isBreeding: boolean;
    pregnantMonth?: never;
    lactatingMonth?: never;
}
export interface FemaleParams extends BaseParams {
    sex: "female";
    isBreeding?: never;
    pregnantMonth?: number;
    lactatingMonth?: number;
}
export interface GeldingParams extends BaseParams {
    sex: "gelding";
    isBreeding?: never;
    pregnantMonth?: never;
    lactatingMonth?: never;
}
export type HorseInput = MaleParams | FemaleParams | GeldingParams;
//# sourceMappingURL=horse.types.d.ts.map