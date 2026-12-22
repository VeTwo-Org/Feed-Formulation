import type { HorseInput } from "../../types/horse.types";
export declare function getHorseCondition(input: HorseInput): string;
export declare function DFI(BW: number, range1: number, range2: number): [number, number];
/**
 * 2. دالة حساب المعادن وتغطية العجز (الكالسيوم والفوسفور)
 */
export declare function calcMinerals(reqP: number, reqCa: number, providedP: number, providedCa: number): {
    dcp_Amount: number;
    dcp_Ca: number;
    dcp_P: number;
    limeStoneAmount: number;
    limeStone_Ca: number;
};
/**
 * 3. دالة حساب الإضافات (الأملاح، البريمكس، البافر) بناءً على الموسم
 */
export declare function calcAddons(totalFeed: number, season: string): {
    salt: number;
    premix: number;
    buffer: number;
};
export interface FeedItemInput {
    name: string;
    ratio?: number;
}
export interface DynamicPearsonResult {
    feedAmounts: Record<string, number>;
    totalCP_kg: number;
    totalDE_mcal: number;
    totalCa_g: number;
    totalP_g: number;
}
export declare function calculateDynamicPearson(roughageInputs: FeedItemInput[], concentrateInputs: FeedItemInput[], targetCP_Percent: number, // The required CP percentage for the mix
totalFeedAmountKg: number, // Total DFI required
feedDatabase: Record<string, any>): DynamicPearsonResult;
//# sourceMappingURL=func.d.ts.map