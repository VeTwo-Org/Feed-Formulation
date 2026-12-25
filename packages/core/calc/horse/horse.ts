//=========================================================================================//
//================================== { Import the Data } ==================================//
//=========================================================================================//
import Feed from "@vetwo/feed-data-horse/feeds.json";
import Requirement from "@vetwo/feed-data-horse/requirements.json";
import { calcAddons, calcMinerals, DFI, getHorseCondition } from "./funcs/func";
import type {
  HorseRequirements,
  HorseInput,
  CalculationResult,
} from "../types/horse.types";

//=====================================================================================//
//================================== { Saving Data } ==================================//
//=====================================================================================//

const feed = Feed;
const req = Requirement as unknown as HorseRequirements;

//============================================================================================//
//==================================== { Helper Functions } ==================================//
//============================================================================================//
/**
 * 1. دالة حساب الأعلاف الأساسية (الدريس والتبن)
 */
function calcBaseForage(CP: number, DE: number) {
  const hayAmount = (CP * 100) / feed.barseem_hay.cp;
  const hayEnergy = hayAmount * feed.barseem_hay.de;
  const hay_Ca = hayAmount * feed.barseem_hay.ca * 10;
  const hay_P = hayAmount * feed.barseem_hay.p * 10;

  const wheatStrawEnergy = DE - hayEnergy;
  const wheatStrawAmount = wheatStrawEnergy / feed.wheat_straw_horse.de;
  const wheatStraw_Ca = wheatStrawAmount * feed.wheat_straw_horse.ca * 10;
  const wheatStraw_P = wheatStrawAmount * feed.wheat_straw_horse.p * 10;

  return {
    hayAmount,
    hayEnergy,
    hay_Ca,
    hay_P,
    wheatStrawAmount,
    wheatStrawEnergy,
    wheatStraw_Ca,
    wheatStraw_P,
    totalForage: hayAmount + wheatStrawAmount,
  };
}

//=======================================================================================//
//================================== { Main Function } ==================================//
//=======================================================================================//

export function calculateSingelSource(
  bw: number,
  season: string,
  params: HorseInput,
): CalculationResult {
  const gender = params.sex;
  const horseCondition = getHorseCondition(params);
  const bwKey = bw.toString();

  // التحقق من وجود البيانات
  const requirement = req.requirements[bwKey]?.[horseCondition];
  if (!requirement) {
    throw new Error(
      `Data not found in requirements for BW: ${bw} and Condition: ${horseCondition}`,
    );
  }
  const range = req.consumptionRange?.[horseCondition];
  if (!range) {
    throw new Error(
      `Data not found in consumptionRange for Condition: ${horseCondition}`,
    );
  }

  // سحب المتطلبات الأساسية
  const CP: number = requirement.cp / 1000;
  const DE: number = requirement.de;
  const CA: number = requirement.ca;
  const P: number = requirement.p;

  const totalRange = range.total;
  const rangeMin = totalRange[0];
  const rangeMax = totalRange[1];
  if (rangeMin === undefined || rangeMax === undefined) {
    throw new Error(
      `Data not found in consumptionRange total for Condition: ${horseCondition}`,
    );
  }
  const feedAmount = DFI(bw, rangeMin, rangeMax);

  // --- { استدعاء الدوال المساعدة لتنفيذ العمليات } ---

  // 1. حساب الأعلاف
  const forage = calcBaseForage(CP, DE);

  // 2. حساب المعادن
  const provided_P = forage.hay_P + forage.wheatStraw_P;
  const provided_Ca = forage.hay_Ca + forage.wheatStraw_Ca;
  const minerals = calcMinerals(P, CA, provided_P, provided_Ca);

  // 3. حساب الإضافات
  const addons = calcAddons(forage.totalForage, season);

  // --- { تطبيق منطق الفصول (Season Logic) } ---

  let finalHayName = "Berseem Hay";
  let finalHayAmount = forage.hayAmount;
  let finalWheatStrawName = "Wheat Straw";
  let finalWheatStrawAmount = forage.wheatStrawAmount;

  let dynamicComment = "";

  if (season.toLowerCase() === "winter") {
    // finalHayName = "Green Barseem";
    // finalHayAmount = hayAmount * 5;
    dynamicComment = `Winter Diet: Berseem Hay replaced with Green Barseem (Factor x5).`;
  } else if (season.toLowerCase() === "summer") {
    // finalWheatStrawName = "Darahawah";
    // finalWheatStrawAmount = wheatStrawAmount * 4;
    dynamicComment = `Summer Diet: WheatStraw replaced with Darahawah (Factor x4).`;
  }

  // --- { حساب الإجمالي النهائي } ---
  const feedAddonsAmount =
    (addons.buffer +
      addons.premix +
      addons.salt +
      minerals.dcp_Amount +
      minerals.limeStoneAmount) /
    1000;
  const TotalAmount = forage.totalForage + feedAddonsAmount;

  // Final output
  return {
    title: `Nutrient Requirements & Feed Plan for ${horseCondition} ${gender} Horse (${bw}kg) - ${season.toUpperCase()}`,
    rows: [
      {
        feedStuff: "Nutrient Requirement (NR)",
        amount: `${feedAmount[0]}-${feedAmount[1]} Kg`,
        cp: CP.toFixed(3) + " Kg",
        de: DE.toFixed(2) + " Mcal/Kg",
        ca: CA + " g",
        p: P + " g",
      },
      {
        feedStuff: finalHayName,
        amount: finalHayAmount.toFixed(2) + " kg",
        cp: CP.toFixed(3),
        de: forage.hayEnergy.toFixed(2),
        ca: `${forage.hay_Ca.toFixed(2)} g`,
        p: `${forage.hay_P.toFixed(2)} g`,
      },
      {
        feedStuff: finalWheatStrawName,
        amount: finalWheatStrawAmount.toFixed(2) + " kg",
        cp: "---",
        de: forage.wheatStrawEnergy.toFixed(2),
        ca: `${forage.wheatStraw_Ca.toFixed(2)} g`,
        p: `${forage.wheatStraw_P.toFixed(2)} g`,
      },
      {
        feedStuff: "Salt",
        amount: `${addons.salt} g`,
        cp: "---",
        de: "---",
        ca: `---`,
        p: `---`,
      },
      {
        feedStuff: "Equine Premix",
        amount: `${addons.premix} g`,
        cp: "---",
        de: "---",
        ca: `---`,
        p: `---`,
      },
      {
        feedStuff: "Buffer",
        amount: `${addons.buffer} g`,
        cp: "---",
        de: "---",
        ca: `---`,
        p: `---`,
      },
      {
        feedStuff: "DCP",
        amount: `${minerals.dcp_Amount.toFixed(2)} g`,
        cp: "---",
        de: "---",
        ca: `${minerals.dcp_Ca.toFixed(2)} g`,
        p: `${minerals.dcp_P.toFixed(2)} g`,
      },
      {
        feedStuff: "Lime Stone",
        amount: `${minerals.limeStoneAmount.toFixed(2)} g`,
        cp: "---",
        de: "---",
        ca: `${minerals.limeStone_Ca.toFixed(2)} g`,
        p: `---`,
      },
      {
        feedStuff: "Total",
        amount: TotalAmount.toFixed(2) + " kg",
        cp: "---",
        de: "---",
      },
    ] as any,
    comment: dynamicComment,
  };
}

// Finish Person Square in general Functions in all animals

// Units package and implemnting it inside LP model

// Testing the person Square core engine

// Premix calculation according to BW - condition - Premix amount
