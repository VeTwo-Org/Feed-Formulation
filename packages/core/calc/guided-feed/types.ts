export interface GuidedFeedInput {
  species: string;
  status: string;
  lowEndDFI: number;
}

export interface GuidedFeedProportions {
  conc: number;
  hay: number;
}

export interface GuidedFeedQuantities {
  concKg: number;
  hayKg: number;
}

export interface GuidedFeedResult {
  species: string;
  status: string;
  lowEndDFI: number;
  proportions: GuidedFeedProportions;
  quantities: GuidedFeedQuantities;
  unit: "kg/day";
}
