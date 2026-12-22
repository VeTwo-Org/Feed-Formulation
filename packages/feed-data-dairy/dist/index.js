// src/requirements.ts
var requirements = {
  "maintenance_mature_lactating_cows": {
    "400": {
      "ca": 16,
      "cp": 318,
      "me": 12,
      "ne_l": 7,
      "p": 11,
      "tdn": 3,
      "vit_a": 30000,
      "vit_d": 12000
    },
    "450": {
      "ca": 18,
      "cp": 341,
      "me": 13,
      "ne_l": 8,
      "p": 13,
      "tdn": 3,
      "vit_a": 34000,
      "vit_d": 14000
    },
    "500": {
      "ca": 20,
      "cp": 364,
      "me": 14,
      "ne_l": 8,
      "p": 14,
      "tdn": 4,
      "vit_a": 38000,
      "vit_d": 15000
    },
    "550": {
      "ca": 22,
      "cp": 386,
      "me": 15,
      "ne_l": 9,
      "p": 16,
      "tdn": 4,
      "vit_a": 42000,
      "vit_d": 17000
    },
    "600": {
      "ca": 24,
      "cp": 406,
      "me": 16,
      "ne_l": 10,
      "p": 17,
      "tdn": 4,
      "vit_a": 46000,
      "vit_d": 18000
    },
    "650": {
      "ca": 26,
      "cp": 428,
      "me": 17,
      "ne_l": 10,
      "p": 19,
      "tdn": 5,
      "vit_a": 49000,
      "vit_d": 20000
    },
    "700": {
      "ca": 28,
      "cp": 449,
      "me": 18,
      "ne_l": 11,
      "p": 20,
      "tdn": 5,
      "vit_a": 53000,
      "vit_d": 21000
    },
    "750": {
      "ca": 30,
      "cp": 468,
      "me": 19,
      "ne_l": 11,
      "p": 21,
      "tdn": 5,
      "vit_a": 57000,
      "vit_d": 23000
    },
    "800": {
      "ca": 32,
      "cp": 486,
      "me": 20,
      "ne_l": 12,
      "p": 23,
      "tdn": 5,
      "vit_a": 61000,
      "vit_d": 24000
    }
  },
  "maintenance_plus_last_2_months_gestation": {
    "400": {
      "ca": 26,
      "cp": 890,
      "me": 15,
      "ne_l": 9,
      "p": 16,
      "tdn": 4,
      "vit_a": 30000,
      "vit_d": 12000
    },
    "450": {
      "ca": 30,
      "cp": 973,
      "me": 17,
      "ne_l": 10,
      "p": 18,
      "tdn": 5,
      "vit_a": 34000,
      "vit_d": 14000
    },
    "500": {
      "ca": 33,
      "cp": 1053,
      "me": 18,
      "ne_l": 11,
      "p": 20,
      "tdn": 5,
      "vit_a": 38000,
      "vit_d": 15000
    },
    "550": {
      "ca": 36,
      "cp": 1131,
      "me": 19,
      "ne_l": 12,
      "p": 22,
      "tdn": 5,
      "vit_a": 42000,
      "vit_d": 17000
    },
    "600": {
      "ca": 39,
      "cp": 1207,
      "me": 21,
      "ne_l": 13,
      "p": 24,
      "tdn": 6,
      "vit_a": 46000,
      "vit_d": 18000
    },
    "650": {
      "ca": 43,
      "cp": 1281,
      "me": 22,
      "ne_l": 13,
      "p": 26,
      "tdn": 6,
      "vit_a": 49000,
      "vit_d": 20000
    },
    "700": {
      "ca": 46,
      "cp": 1355,
      "me": 23,
      "ne_l": 14,
      "p": 28,
      "tdn": 6,
      "vit_a": 53000,
      "vit_d": 21000
    },
    "750": {
      "ca": 49,
      "cp": 1427,
      "me": 24,
      "ne_l": 15,
      "p": 30,
      "tdn": 7,
      "vit_a": 57000,
      "vit_d": 23000
    },
    "800": {
      "ca": 53,
      "cp": 1497,
      "me": 26,
      "ne_l": 16,
      "p": 32,
      "tdn": 7,
      "vit_a": 61000,
      "vit_d": 24000
    }
  }
};
// src/milkProduction.ts
var milkProduction = {
  "3.0_fat": {
    "ca": 3,
    "cp": 78,
    "me": 1,
    "ne_l": 1,
    "p": 2,
    "tdn": 0
  },
  "3.5_fat": {
    "ca": 3,
    "cp": 84,
    "me": 1,
    "ne_l": 1,
    "p": 2,
    "tdn": 0
  },
  "4.0_fat": {
    "ca": 3,
    "cp": 90,
    "me": 1,
    "ne_l": 1,
    "p": 2,
    "tdn": 0
  },
  "4.5_fat": {
    "ca": 3,
    "cp": 96,
    "me": 1,
    "ne_l": 1,
    "p": 2,
    "tdn": 0
  },
  "5.0_fat": {
    "ca": 4,
    "cp": 101,
    "me": 1,
    "ne_l": 1,
    "p": 2,
    "tdn": 0
  },
  "5.5_fat": {
    "ca": 4,
    "cp": 107,
    "me": 1,
    "ne_l": 1,
    "p": 2,
    "tdn": 0
  }
};
// src/lactation.ts
var lactation = {
  "weight_gain": {
    "cp": 320,
    "me": 9,
    "ne_l": 5,
    "tdn": 2
  },
  "weight_loss": {
    "cp": -320,
    "me": -8,
    "ne_l": -5,
    "tdn": -2
  }
};
// src/dryMatterIntake.ts
var dryMatterIntake = {
  "data": {
    "10_fcm": {
      "400": 3,
      "500": 2,
      "600": 2,
      "700": 2,
      "800": 2
    },
    "15_fcm": {
      "400": 3,
      "500": 3,
      "600": 3,
      "700": 2,
      "800": 2
    },
    "20_fcm": {
      "400": 4,
      "500": 3,
      "600": 3,
      "700": 3,
      "800": 2
    },
    "25_fcm": {
      "400": 4,
      "500": 4,
      "600": 3,
      "700": 3,
      "800": 3
    },
    "30_fcm": {
      "400": 4,
      "500": 4,
      "600": 4,
      "700": 3,
      "800": 3
    },
    "35_fcm": {
      "400": 5,
      "500": 4,
      "600": 4,
      "700": 3,
      "800": 3
    },
    "40_fcm": {
      "400": 6,
      "500": 5,
      "600": 4,
      "700": 4,
      "800": 3
    },
    "45_fcm": {
      "400": 0,
      "500": 5,
      "600": 4,
      "700": 4,
      "800": 4
    },
    "50_fcm": {
      "400": 0,
      "500": 5,
      "600": 5,
      "700": 4,
      "800": 4
    },
    "55_fcm": {
      "400": 0,
      "500": 0,
      "600": 5,
      "700": 4,
      "800": 4
    },
    "60_fcm": {
      "400": 0,
      "500": 0,
      "600": 5,
      "700": 5,
      "800": 4
    }
  }
};
// src/feedConstraints.ts
var feedConstraints = {
  "Alfalfa_Hay": {},
  "Animal_Tallow_Commercial": {},
  "Barley": {},
  "Barley_Straw": {},
  "Berseem_Green": {},
  "Berseem_Hay": {},
  "Berseem_Straw": {},
  "Blood_Meal_Spray_Dried": {},
  "Bone_Meal": {},
  "Brewers_Yeast": {},
  "Broad_Bean_Hulls": {},
  "Broad_Bean_Straw": {},
  "Calcium_Phosphate_Dibasic": {},
  "Calcium_Phosphate_Dibasic_Local": {},
  "Corn_Ears": {},
  "Corn_Gluten_Feed20": {},
  "Corn_Gluten_Meal40": {},
  "Corn_Gluten_Meal60": {},
  "Corn_Oil_Refined": {},
  "Corn_Silage": {},
  "Cotton_Seed": {},
  "Cotton_Seed_Meal_Decorticated_Solvent": {},
  "Cotton_Seed_Meal_Undecorticated_Mechanical": {},
  "Cotton_Seed_Meal_Undecorticated_Solvent": {},
  "Cotton_Seed_Oil": {},
  "Dl_Methionine99": {},
  "Dl_Methionine_Analog86_Ca": {},
  "Fish_Meal45": {},
  "Fish_Meal70": {},
  "Fish_Meal_Herring": {},
  "Fish_Meal_Low_Fat65": {},
  "L_Lysine_Hcl98": {},
  "Lime_Stone": {},
  "Linseed_Flaxseed": {},
  "Linseed_Meal_Undecorticated_Mechanical": {},
  "Meat_And_Bone_Meal45_Low_Fat": {},
  "Meat_And_Bone_Meal50": {},
  "Meat_And_Bone_Meal55": {},
  "Meat_Meal50_Low_Fat": {},
  "Meat_Meal55_Low_Fat": {},
  "Meat_Meal60_Low_Fat": {},
  "Millet": {},
  "Oyster_Shell_Ground": {},
  "Peanut": {},
  "Peanut_Kernel_Meal_Solvent": {},
  "Poultry_By_Product_Meal": {},
  "Poultry_Fat": {},
  "Rice_Bran": {},
  "Rice_Husks": {},
  "Rice_Straw": {},
  "Safflower_Seed": {},
  "Skimmed_Milk_Powder": {},
  "Sodium_Phosphate_Dibasic": {},
  "Soybean_Oil_Refined": {},
  "Soybean_Seed": {},
  "Soybean_Solvent_Extracted44": {},
  "Soybean_Solvent_Extracted48": {},
  "Sugar_Cane_Molasses": {},
  "Sunflower_Oil_Refined": {},
  "Sunflower_Seed_Meal_Undecorticated_Solvent": {},
  "Urea": {},
  "Wheat_Bran": {},
  "Wheat_Straw": {},
  "Whey_Powder": {},
  "White_Corn": {},
  "Yellow_Corn": {}
};
// src/units.ts
var units = {
  "animal": {
    "bodyWeight": "kg",
    "dailyIntake": "kg/day",
    "dryMatterIntake": "kg DM/day",
    "milkYield": "kg/day",
    "weightGain": "kg/day"
  },
  "dryMatterIntake": {
    "units": "% BW"
  },
  "economics": {
    "dietCost": "currency/day",
    "feedPrice": "currency/kg"
  },
  "feed": {
    "asFed": {
      "adf": "%",
      "amount": "kg",
      "ash": "%",
      "availableP": "%",
      "ca": "%",
      "cf": "%",
      "cl": "%",
      "co": "mg/kg",
      "cp": "%",
      "cu": "mg/kg",
      "de": "Mcal/kg",
      "dm": "%",
      "ee": "%",
      "fe": "mg/kg",
      "i": "mg/kg",
      "k": "%",
      "lys": "%",
      "me": "Kcal/kg",
      "metCys": "%",
      "methionine": "%",
      "mg": "%",
      "mn": "mg/kg",
      "na": "%",
      "ndf": "%",
      "nel": "Mcal/kg",
      "p": "%",
      "s": "%",
      "se": "mg/kg",
      "starch": "%",
      "sugar": "%",
      "tdn": "%",
      "vitA": "IU/kg",
      "vitD": "IU/kg",
      "vitE": "IU/kg",
      "zn": "mg/kg"
    },
    "dryMatterBasis": {
      "adf": "%DM",
      "ash": "%DM",
      "availableP": "%DM",
      "ca": "%DM",
      "cf": "%DM",
      "cl": "%DM",
      "co": "mg/kg DM",
      "cp": "%DM",
      "cu": "mg/kg DM",
      "de": "Mcal/kg DM",
      "ee": "%DM",
      "fe": "mg/kg DM",
      "i": "mg/kg DM",
      "k": "%DM",
      "lys": "%DM",
      "me": "Kcal/kg DM",
      "metCys": "%DM",
      "methionine": "%DM",
      "mg": "%DM",
      "mn": "mg/kg DM",
      "na": "%DM",
      "ndf": "%DM",
      "nel": "Mcal/kg DM",
      "p": "%DM",
      "s": "%DM",
      "se": "mg/kg DM",
      "starch": "%DM",
      "sugar": "%DM",
      "tdn": "%DM",
      "vitA": "IU/kg DM",
      "vitD": "IU/kg DM",
      "vitE": "IU/kg DM",
      "zn": "mg/kg DM"
    }
  },
  "feedConstraints": {
    "fraction": "%",
    "maxFraction": "%",
    "maxKg": "kg/day",
    "minKg": "kg/day",
    "warningFraction": "%",
    "warningKg": "kg/day"
  },
  "mineralsLimits": {
    "max": "g/day",
    "min": "g/day",
    "tolerance": "%"
  },
  "requirements": {
    "availableP": "g/day",
    "ca": "g/day",
    "cl": "g/day",
    "co": "mg/day",
    "cp": "g/day",
    "cu": "mg/day",
    "de": "Mcal/day",
    "fe": "mg/day",
    "i": "mg/day",
    "k": "g/day",
    "lys": "g/day",
    "me": "Kcal/day",
    "metCys": "g/day",
    "methionine": "g/day",
    "mg": "g/day",
    "mn": "mg/day",
    "na": "g/day",
    "nel": "Mcal/day",
    "p": "g/day",
    "s": "g/day",
    "se": "mg/day",
    "vitA": "IU/day",
    "vitD": "IU/day",
    "vitE": "IU/day",
    "zn": "mg/day"
  },
  "requirementsUnits": {
    "ca": "g",
    "cp": "g",
    "me": "Mcal",
    "ne_l": "Mcal",
    "p": "g",
    "tdn": "Kg",
    "vit_a": "UI",
    "vit_d": "UI"
  },
  "solver": {
    "caEquation": "g/day",
    "clEquation": "g/day",
    "cpEquation": "kg/day",
    "deEquation": "Mcal/day",
    "decisionVariable": "kg/day",
    "kEquation": "g/day",
    "mgEquation": "g/day",
    "naEquation": "g/day",
    "objectiveCost": "currency/day",
    "pEquation": "g/day",
    "sEquation": "g/day",
    "traceMinerals": "mg/day"
  }
};
// src/feeds.ts
var feeds = {
  "Alfalfa_Hay": {
    "ash": 8,
    "ca": 1.3,
    "cf": 25,
    "cp": 15.5,
    "dm": 90,
    "ee": 2,
    "lysine": 0.78,
    "metCys": 0.37,
    "methionine": 0.2,
    "nel": 1.07,
    "pAvailable": 0,
    "pTotal": 0.23,
    "poultryMe": 0,
    "rabbitDe": 0,
    "ruminantTdn": 49,
    "type": "roughage"
  },
  "Animal_Tallow_Commercial": {
    "ash": 0,
    "ca": 0,
    "cf": 0,
    "cp": 0,
    "dm": 0,
    "ee": 0,
    "lysine": 0,
    "metCys": 0,
    "methionine": 0,
    "nel": 0,
    "pAvailable": 0,
    "pTotal": 0,
    "poultryMe": 8080,
    "rabbitDe": 0,
    "ruminantTdn": 0,
    "type": "energy"
  },
  "Barley": {
    "ash": 2.7,
    "ca": 0.06,
    "cf": 6.3,
    "cp": 9.6,
    "dm": 89,
    "ee": 2,
    "lysine": 0.35,
    "metCys": 0.36,
    "methionine": 0.16,
    "nel": 1.81,
    "pAvailable": 0.17,
    "pTotal": 0.35,
    "poultryMe": 2600,
    "rabbitDe": 3000,
    "ruminantTdn": 75,
    "type": "energy"
  },
  "Barley_Straw": {
    "ash": 7,
    "ca": 0.33,
    "cf": 40,
    "cp": 4,
    "dm": 90,
    "ee": 1.6,
    "lysine": 0,
    "metCys": 0,
    "methionine": 0,
    "nel": 0.91,
    "pAvailable": 0,
    "pTotal": 0.08,
    "poultryMe": 0,
    "rabbitDe": 0,
    "ruminantTdn": 43,
    "type": "roughage"
  },
  "Berseem_Green": {
    "ash": 2.3,
    "ca": 0.57,
    "cf": 3.7,
    "cp": 2.7,
    "dm": 16,
    "ee": 0.6,
    "lysine": 0,
    "metCys": 0,
    "methionine": 0,
    "nel": 0.22,
    "pAvailable": 0,
    "pTotal": 0.05,
    "poultryMe": 0,
    "rabbitDe": 0,
    "ruminantTdn": 10,
    "type": "roughage"
  },
  "Berseem_Hay": {
    "ash": 11.6,
    "ca": 2.28,
    "cf": 21.9,
    "cp": 13.7,
    "dm": 90,
    "ee": 2.2,
    "lysine": 0,
    "metCys": 0,
    "methionine": 0,
    "nel": 1.19,
    "pAvailable": 0,
    "pTotal": 0.26,
    "poultryMe": 0,
    "rabbitDe": 0,
    "ruminantTdn": 52,
    "type": "roughage"
  },
  "Berseem_Straw": {
    "ash": 0,
    "ca": 0,
    "cf": 39,
    "cp": 6,
    "dm": 90,
    "ee": 0.8,
    "lysine": 0,
    "metCys": 0,
    "methionine": 0,
    "nel": 0.94,
    "pAvailable": 0,
    "pTotal": 0,
    "poultryMe": 0,
    "rabbitDe": 0,
    "ruminantTdn": 40,
    "type": "roughage"
  },
  "Blood_Meal_Spray_Dried": {
    "ash": 5.7,
    "ca": 0.3,
    "cf": 1,
    "cp": 85.6,
    "dm": 93,
    "ee": 1.5,
    "lysine": 8,
    "metCys": 1.9,
    "methionine": 1,
    "nel": 0,
    "pAvailable": 0.18,
    "pTotal": 0.2,
    "poultryMe": 2700,
    "rabbitDe": 0,
    "ruminantTdn": 85,
    "type": "protein"
  },
  "Bone_Meal": {
    "ash": 75,
    "ca": 27.5,
    "cf": 0,
    "cp": 7,
    "dm": 93,
    "ee": 1.5,
    "lysine": 0,
    "metCys": 0,
    "methionine": 0,
    "nel": 0,
    "pAvailable": 12,
    "pTotal": 13,
    "poultryMe": 400,
    "rabbitDe": 0,
    "ruminantTdn": 0,
    "type": "mineral_phosphorus"
  },
  "Brewers_Yeast": {
    "ash": 7,
    "ca": 0.15,
    "cf": 2.7,
    "cp": 46,
    "dm": 93,
    "ee": 1.5,
    "lysine": 3.3,
    "metCys": 1.2,
    "methionine": 0.7,
    "nel": 1.69,
    "pAvailable": 0.91,
    "pTotal": 1.4,
    "poultryMe": 2200,
    "rabbitDe": 2990,
    "ruminantTdn": 73,
    "type": "protein"
  },
  "Broad_Bean_Hulls": {
    "ash": 5.2,
    "ca": 0.58,
    "cf": 33,
    "cp": 6,
    "dm": 90,
    "ee": 1.5,
    "lysine": 0,
    "metCys": 0,
    "methionine": 0,
    "nel": 0,
    "pAvailable": 0,
    "pTotal": 0.14,
    "poultryMe": 0,
    "rabbitDe": 0,
    "ruminantTdn": 56,
    "type": "roughage"
  },
  "Broad_Bean_Straw": {
    "ash": 12,
    "ca": 1.37,
    "cf": 40,
    "cp": 5.5,
    "dm": 90,
    "ee": 1,
    "lysine": 0,
    "metCys": 0,
    "methionine": 0,
    "nel": 0.93,
    "pAvailable": 0,
    "pTotal": 0.12,
    "poultryMe": 0,
    "rabbitDe": 0,
    "ruminantTdn": 45,
    "type": "roughage"
  },
  "Calcium_Phosphate_Dibasic": {
    "ash": 0,
    "ca": 22,
    "cf": 0,
    "cp": 0,
    "dm": 97,
    "ee": 0,
    "lysine": 0,
    "metCys": 0,
    "methionine": 0,
    "nel": 0,
    "pAvailable": 18.7,
    "pTotal": 18.7,
    "poultryMe": 0,
    "rabbitDe": 0,
    "ruminantTdn": 0,
    "type": "mineral_phosphorus"
  },
  "Calcium_Phosphate_Dibasic_Local": {
    "ash": 0,
    "ca": 24,
    "cf": 0,
    "cp": 0,
    "dm": 97,
    "ee": 0,
    "lysine": 0,
    "metCys": 0,
    "methionine": 0,
    "nel": 0,
    "pAvailable": 18,
    "pTotal": 18,
    "poultryMe": 0,
    "rabbitDe": 0,
    "ruminantTdn": 0,
    "type": "mineral_phosphorus"
  },
  "Corn_Ears": {
    "ash": 1.6,
    "ca": 0.08,
    "cf": 8,
    "cp": 8.3,
    "dm": 87,
    "ee": 3.5,
    "lysine": 0.17,
    "metCys": 0.26,
    "methionine": 0.14,
    "nel": 1.68,
    "pAvailable": 0.08,
    "pTotal": 0.27,
    "poultryMe": 2730,
    "rabbitDe": 0,
    "ruminantTdn": 72,
    "type": "energy"
  },
  "Corn_Gluten_Feed20": {
    "ash": 4.6,
    "ca": 0.2,
    "cf": 7.9,
    "cp": 20.2,
    "dm": 88,
    "ee": 2.6,
    "lysine": 0.6,
    "metCys": 1,
    "methionine": 0.4,
    "nel": 1.72,
    "pAvailable": 0.25,
    "pTotal": 0.75,
    "poultryMe": 1730,
    "rabbitDe": 2770,
    "ruminantTdn": 72,
    "type": "protein"
  },
  "Corn_Gluten_Meal40": {
    "ash": 3.1,
    "ca": 0.15,
    "cf": 4.4,
    "cp": 42.7,
    "dm": 88,
    "ee": 2.2,
    "lysine": 0.8,
    "metCys": 1.7,
    "methionine": 1,
    "nel": 1.9,
    "pAvailable": 0.12,
    "pTotal": 0.45,
    "poultryMe": 2990,
    "rabbitDe": 0,
    "ruminantTdn": 78,
    "type": "protein"
  },
  "Corn_Gluten_Meal60": {
    "ash": 1.6,
    "ca": 0.07,
    "cf": 2,
    "cp": 62,
    "dm": 90,
    "ee": 2.2,
    "lysine": 1,
    "metCys": 2.8,
    "methionine": 1.7,
    "nel": 1.9,
    "pAvailable": 0.19,
    "pTotal": 0.48,
    "poultryMe": 3690,
    "rabbitDe": 0,
    "ruminantTdn": 81,
    "type": "protein"
  },
  "Corn_Oil_Refined": {
    "ash": 0,
    "ca": 0,
    "cf": 0,
    "cp": 0,
    "dm": 0,
    "ee": 0,
    "lysine": 0,
    "metCys": 0,
    "methionine": 0,
    "nel": 0,
    "pAvailable": 0,
    "pTotal": 0,
    "poultryMe": 9640,
    "rabbitDe": 0,
    "ruminantTdn": 0,
    "type": "energy"
  },
  "Corn_Silage": {
    "ash": 1.5,
    "ca": 0,
    "cf": 6.6,
    "cp": 2.2,
    "dm": 30,
    "ee": 0.8,
    "lysine": 0,
    "metCys": 0,
    "methionine": 0,
    "nel": 0.37,
    "pAvailable": 0,
    "pTotal": 0,
    "poultryMe": 0,
    "rabbitDe": 0.75,
    "ruminantTdn": 18,
    "type": "roughage"
  },
  "Cotton_Seed": {
    "ash": 4.4,
    "ca": 0.14,
    "cf": 19.1,
    "cp": 22,
    "dm": 92,
    "ee": 21,
    "lysine": 1.28,
    "metCys": 1.01,
    "methionine": 0.47,
    "nel": 2.01,
    "pAvailable": 0.2,
    "pTotal": 0.68,
    "poultryMe": 2390,
    "rabbitDe": 0,
    "ruminantTdn": 88,
    "type": "protein"
  },
  "Cotton_Seed_Meal_Decorticated_Solvent": {
    "ash": 6.4,
    "ca": 0.2,
    "cf": 14,
    "cp": 41,
    "dm": 91,
    "ee": 1.5,
    "lysine": 1.6,
    "metCys": 1.2,
    "methionine": 0.55,
    "nel": 1.67,
    "pAvailable": 0.29,
    "pTotal": 1,
    "poultryMe": 2160,
    "rabbitDe": 2790,
    "ruminantTdn": 72,
    "type": "protein"
  },
  "Cotton_Seed_Meal_Undecorticated_Mechanical": {
    "ash": 6,
    "ca": 0.3,
    "cf": 23,
    "cp": 24,
    "dm": 92,
    "ee": 6,
    "lysine": 0.95,
    "metCys": 0.85,
    "methionine": 0.4,
    "nel": 1.61,
    "pAvailable": 0.25,
    "pTotal": 0.85,
    "poultryMe": 1500,
    "rabbitDe": 0,
    "ruminantTdn": 61,
    "type": "protein"
  },
  "Cotton_Seed_Meal_Undecorticated_Solvent": {
    "ash": 5,
    "ca": 0.27,
    "cf": 24,
    "cp": 26,
    "dm": 90,
    "ee": 1.5,
    "lysine": 1,
    "metCys": 0.59,
    "methionine": 0.26,
    "nel": 1.61,
    "pAvailable": 0.18,
    "pTotal": 0.76,
    "poultryMe": 1200,
    "rabbitDe": 0,
    "ruminantTdn": 60,
    "type": "protein"
  },
  "Cotton_Seed_Oil": {
    "ash": 0,
    "ca": 0,
    "cf": 0,
    "cp": 0,
    "dm": 0,
    "ee": 0,
    "lysine": 0,
    "metCys": 0,
    "methionine": 0,
    "nel": 0,
    "pAvailable": 0,
    "pTotal": 0,
    "poultryMe": 8700,
    "rabbitDe": 0,
    "ruminantTdn": 0,
    "type": "energy"
  },
  "Dl_Methionine99": {
    "ash": 0,
    "ca": 0,
    "cf": 0,
    "cp": 57.5,
    "dm": 0,
    "ee": 0,
    "lysine": 0,
    "metCys": 98,
    "methionine": 98,
    "nel": 0,
    "pAvailable": 0,
    "pTotal": 0,
    "poultryMe": 3645,
    "rabbitDe": 0,
    "ruminantTdn": 0,
    "type": "amino_acid"
  },
  "Dl_Methionine_Analog86_Ca": {
    "ash": 0,
    "ca": 0,
    "cf": 0,
    "cp": 0,
    "dm": 0,
    "ee": 0,
    "lysine": 0,
    "metCys": 70,
    "methionine": 70,
    "nel": 0,
    "pAvailable": 0,
    "pTotal": 0,
    "poultryMe": 2771,
    "rabbitDe": 0,
    "ruminantTdn": 0,
    "type": "amino_acid"
  },
  "Fish_Meal45": {
    "ash": 35,
    "ca": 12.5,
    "cf": 2,
    "cp": 45,
    "dm": 90,
    "ee": 10,
    "lysine": 2.43,
    "metCys": 1.37,
    "methionine": 0.95,
    "nel": 1.5,
    "pAvailable": 4.86,
    "pTotal": 5.4,
    "poultryMe": 2300,
    "rabbitDe": 0,
    "ruminantTdn": 0,
    "type": "protein"
  },
  "Fish_Meal70": {
    "ash": 13,
    "ca": 3.5,
    "cf": 1,
    "cp": 70,
    "dm": 92,
    "ee": 8,
    "lysine": 5,
    "metCys": 2.66,
    "methionine": 2,
    "nel": 0,
    "pAvailable": 2.34,
    "pTotal": 2.6,
    "poultryMe": 3200,
    "rabbitDe": 4280,
    "ruminantTdn": 74,
    "type": "protein"
  },
  "Fish_Meal_Herring": {
    "ash": 12,
    "ca": 2.5,
    "cf": 0.6,
    "cp": 72,
    "dm": 92,
    "ee": 10,
    "lysine": 5.7,
    "metCys": 2.85,
    "methionine": 2.2,
    "nel": 0,
    "pAvailable": 1.62,
    "pTotal": 1.8,
    "poultryMe": 3200,
    "rabbitDe": 4300,
    "ruminantTdn": 76,
    "type": "protein"
  },
  "Fish_Meal_Low_Fat65": {
    "ash": 18.5,
    "ca": 5.5,
    "cf": 8,
    "cp": 65,
    "dm": 92,
    "ee": 5.5,
    "lysine": 5,
    "metCys": 2.4,
    "methionine": 1.85,
    "nel": 1.65,
    "pAvailable": 2.7,
    "pTotal": 3,
    "poultryMe": 2950,
    "rabbitDe": 0,
    "ruminantTdn": 70,
    "type": "protein"
  },
  "L_Lysine_Hcl98": {
    "ash": 0,
    "ca": 0,
    "cf": 0,
    "cp": 94.2,
    "dm": 0,
    "ee": 0,
    "lysine": 78.4,
    "metCys": 0,
    "methionine": 0,
    "nel": 0,
    "pAvailable": 0,
    "pTotal": 0,
    "poultryMe": 3606,
    "rabbitDe": 0,
    "ruminantTdn": 0,
    "type": "amino_acid"
  },
  "Lime_Stone": {
    "ash": 0,
    "ca": 37,
    "cf": 0,
    "cp": 0,
    "dm": 94,
    "ee": 0,
    "lysine": 0,
    "metCys": 0,
    "methionine": 0,
    "nel": 0,
    "pAvailable": 0,
    "pTotal": 0,
    "poultryMe": 0,
    "rabbitDe": 0,
    "ruminantTdn": 0,
    "type": "mineral_calcium"
  },
  "Linseed_Flaxseed": {
    "ash": 5,
    "ca": 0.25,
    "cf": 7,
    "cp": 22,
    "dm": 91,
    "ee": 34,
    "lysine": 0.92,
    "metCys": 0.77,
    "methionine": 0.35,
    "nel": 1.19,
    "pAvailable": 0.11,
    "pTotal": 0.5,
    "poultryMe": 4350,
    "rabbitDe": 4560,
    "ruminantTdn": 107,
    "type": "protein"
  },
  "Linseed_Meal_Undecorticated_Mechanical": {
    "ash": 6,
    "ca": 0.4,
    "cf": 9,
    "cp": 34,
    "dm": 90,
    "ee": 5,
    "lysine": 1.15,
    "metCys": 1.2,
    "methionine": 0.6,
    "nel": 1.55,
    "pAvailable": 0.1,
    "pTotal": 0.8,
    "poultryMe": 1600,
    "rabbitDe": 3250,
    "ruminantTdn": 75,
    "type": "protein"
  },
  "Meat_And_Bone_Meal45_Low_Fat": {
    "ash": 41.1,
    "ca": 12.9,
    "cf": 1,
    "cp": 42.7,
    "dm": 93,
    "ee": 7.4,
    "lysine": 2.11,
    "metCys": 0.91,
    "methionine": 0.53,
    "nel": 1.52,
    "pAvailable": 5.49,
    "pTotal": 6.1,
    "poultryMe": 1820,
    "rabbitDe": 2670,
    "ruminantTdn": 60,
    "type": "protein"
  },
  "Meat_And_Bone_Meal50": {
    "ash": 29.5,
    "ca": 10.3,
    "cf": 2,
    "cp": 50,
    "dm": 93,
    "ee": 11,
    "lysine": 2.6,
    "metCys": 1.15,
    "methionine": 0.69,
    "nel": 1.52,
    "pAvailable": 4.59,
    "pTotal": 5.1,
    "poultryMe": 2100,
    "rabbitDe": 3200,
    "ruminantTdn": 67,
    "type": "protein"
  },
  "Meat_And_Bone_Meal55": {
    "ash": 20.5,
    "ca": 7,
    "cf": 2,
    "cp": 55,
    "dm": 93,
    "ee": 9.3,
    "lysine": 3.2,
    "metCys": 1.1,
    "methionine": 7,
    "nel": 1.52,
    "pAvailable": 3.5,
    "pTotal": 3.9,
    "poultryMe": 2500,
    "rabbitDe": 3000,
    "ruminantTdn": 66,
    "type": "protein"
  },
  "Meat_Meal50_Low_Fat": {
    "ash": 32.6,
    "ca": 10.2,
    "cf": 1,
    "cp": 50,
    "dm": 93,
    "ee": 5,
    "lysine": 2.8,
    "metCys": 1.2,
    "methionine": 0.7,
    "nel": 1.53,
    "pAvailable": 4.37,
    "pTotal": 4.85,
    "poultryMe": 2100,
    "rabbitDe": 2720,
    "ruminantTdn": 61,
    "type": "protein"
  },
  "Meat_Meal55_Low_Fat": {
    "ash": 28.8,
    "ca": 9,
    "cf": 0.5,
    "cp": 56,
    "dm": 93,
    "ee": 5,
    "lysine": 2.95,
    "metCys": 1.29,
    "methionine": 0.77,
    "nel": 1.53,
    "pAvailable": 3.87,
    "pTotal": 4.3,
    "poultryMe": 2300,
    "rabbitDe": 2700,
    "ruminantTdn": 62,
    "type": "protein"
  },
  "Meat_Meal60_Low_Fat": {
    "ash": 22.5,
    "ca": 7,
    "cf": 1,
    "cp": 60,
    "dm": 93,
    "ee": 4,
    "lysine": 3.45,
    "metCys": 1.39,
    "methionine": 0.85,
    "nel": 1.53,
    "pAvailable": 3.06,
    "pTotal": 3.4,
    "poultryMe": 2500,
    "rabbitDe": 2800,
    "ruminantTdn": 66,
    "type": "protein"
  },
  "Millet": {
    "ash": 3.2,
    "ca": 0.03,
    "cf": 7,
    "cp": 11.6,
    "dm": 88,
    "ee": 3.6,
    "lysine": 0.25,
    "metCys": 0.5,
    "methionine": 0.3,
    "nel": 1.6,
    "pAvailable": 0.11,
    "pTotal": 0.3,
    "poultryMe": 2900,
    "rabbitDe": 0,
    "ruminantTdn": 74,
    "type": "energy"
  },
  "Oyster_Shell_Ground": {
    "ash": 0,
    "ca": 38,
    "cf": 0,
    "cp": 0,
    "dm": 96,
    "ee": 0,
    "lysine": 0,
    "metCys": 0,
    "methionine": 0,
    "nel": 0,
    "pAvailable": 0,
    "pTotal": 0,
    "poultryMe": 0,
    "rabbitDe": 0,
    "ruminantTdn": 0,
    "type": "mineral_calcium"
  },
  "Peanut": {
    "ash": 2.8,
    "ca": 0.15,
    "cf": 17.4,
    "cp": 25,
    "dm": 94.2,
    "ee": 35,
    "lysine": 0,
    "metCys": 0,
    "methionine": 0,
    "nel": 1.51,
    "pAvailable": 0.1,
    "pTotal": 0.4,
    "poultryMe": 3950,
    "rabbitDe": 5770,
    "ruminantTdn": 103,
    "type": "protein"
  },
  "Peanut_Kernel_Meal_Solvent": {
    "ash": 5.9,
    "ca": 0.14,
    "cf": 5.2,
    "cp": 54,
    "dm": 91,
    "ee": 1.3,
    "lysine": 1.79,
    "metCys": 1.3,
    "methionine": 0.6,
    "nel": 1.63,
    "pAvailable": 0.3,
    "pTotal": 0.6,
    "poultryMe": 2710,
    "rabbitDe": 0,
    "ruminantTdn": 71,
    "type": "protein"
  },
  "Poultry_By_Product_Meal": {
    "ash": 16,
    "ca": 3.5,
    "cf": 2,
    "cp": 58,
    "dm": 93,
    "ee": 14,
    "lysine": 3,
    "metCys": 2.1,
    "methionine": 1.1,
    "nel": 1.68,
    "pAvailable": 1.62,
    "pTotal": 1.8,
    "poultryMe": 2900,
    "rabbitDe": 0,
    "ruminantTdn": 74,
    "type": "protein"
  },
  "Poultry_Fat": {
    "ash": 0,
    "ca": 0,
    "cf": 0,
    "cp": 0,
    "dm": 0,
    "ee": 0,
    "lysine": 0,
    "metCys": 0,
    "methionine": 0,
    "nel": 0,
    "pAvailable": 0,
    "pTotal": 0,
    "poultryMe": 8080,
    "rabbitDe": 0,
    "ruminantTdn": 0,
    "type": "energy"
  },
  "Rice_Bran": {
    "ash": 11.6,
    "ca": 0.07,
    "cf": 11.6,
    "cp": 12.7,
    "dm": 91,
    "ee": 13.7,
    "lysine": 0.49,
    "metCys": 0.33,
    "methionine": 0.23,
    "nel": 1.41,
    "pAvailable": 0.21,
    "pTotal": 1.54,
    "poultryMe": 2110,
    "rabbitDe": 2350,
    "ruminantTdn": 65,
    "type": "energy"
  },
  "Rice_Husks": {
    "ash": 18.9,
    "ca": 0.1,
    "cf": 39.4,
    "cp": 3,
    "dm": 92,
    "ee": 7,
    "lysine": 0,
    "metCys": 0,
    "methionine": 0,
    "nel": 0,
    "pAvailable": 0,
    "pTotal": 0.08,
    "poultryMe": 0,
    "rabbitDe": 0,
    "ruminantTdn": 11,
    "type": "roughage"
  },
  "Rice_Straw": {
    "ash": 16,
    "ca": 0,
    "cf": 40,
    "cp": 4,
    "dm": 90,
    "ee": 1,
    "lysine": 0,
    "metCys": 0,
    "methionine": 0,
    "nel": 0.91,
    "pAvailable": 0,
    "pTotal": 0,
    "poultryMe": 0,
    "rabbitDe": 0,
    "ruminantTdn": 40,
    "type": "roughage"
  },
  "Safflower_Seed": {
    "ash": 2.9,
    "ca": 0.24,
    "cf": 29,
    "cp": 16,
    "dm": 94,
    "ee": 29,
    "lysine": 0.53,
    "metCys": 0.52,
    "methionine": 0.25,
    "nel": 0.89,
    "pAvailable": 0.15,
    "pTotal": 0.6,
    "poultryMe": 0,
    "rabbitDe": 0,
    "ruminantTdn": 84,
    "type": "energy"
  },
  "Skimmed_Milk_Powder": {
    "ash": 7.8,
    "ca": 1.3,
    "cf": 0.1,
    "cp": 34,
    "dm": 94,
    "ee": 1,
    "lysine": 2.8,
    "metCys": 1.2,
    "methionine": 0.9,
    "nel": 0,
    "pAvailable": 1,
    "pTotal": 1,
    "poultryMe": 2650,
    "rabbitDe": 4000,
    "ruminantTdn": 82,
    "type": "protein"
  },
  "Sodium_Phosphate_Dibasic": {
    "ash": 0,
    "ca": 0,
    "cf": 0,
    "cp": 0,
    "dm": 97,
    "ee": 0,
    "lysine": 0,
    "metCys": 0,
    "methionine": 0,
    "nel": 0,
    "pAvailable": 20,
    "pTotal": 20,
    "poultryMe": 0,
    "rabbitDe": 0,
    "ruminantTdn": 0,
    "type": "mineral_phosphorus"
  },
  "Soybean_Oil_Refined": {
    "ash": 0,
    "ca": 0,
    "cf": 0,
    "cp": 0,
    "dm": 0,
    "ee": 0,
    "lysine": 0,
    "metCys": 0,
    "methionine": 0,
    "nel": 0,
    "pAvailable": 0,
    "pTotal": 0,
    "poultryMe": 8375,
    "rabbitDe": 0,
    "ruminantTdn": 0,
    "type": "energy"
  },
  "Soybean_Seed": {
    "ash": 4.5,
    "ca": 0.25,
    "cf": 6,
    "cp": 37,
    "dm": 89,
    "ee": 18,
    "lysine": 2.35,
    "metCys": 1.15,
    "methionine": 0.52,
    "nel": 1.9,
    "pAvailable": 0.11,
    "pTotal": 0.75,
    "poultryMe": 3360,
    "rabbitDe": 4400,
    "ruminantTdn": 83,
    "type": "protein"
  },
  "Soybean_Solvent_Extracted44": {
    "ash": 6.5,
    "ca": 0.3,
    "cf": 7.3,
    "cp": 44,
    "dm": 87,
    "ee": 1.5,
    "lysine": 2.95,
    "metCys": 1.34,
    "methionine": 0.65,
    "nel": 1.66,
    "pAvailable": 0.27,
    "pTotal": 0.65,
    "poultryMe": 2230,
    "rabbitDe": 3200,
    "ruminantTdn": 75,
    "type": "protein"
  },
  "Soybean_Solvent_Extracted48": {
    "ash": 5.5,
    "ca": 0.27,
    "cf": 3.2,
    "cp": 48.6,
    "dm": 88,
    "ee": 1.2,
    "lysine": 3.18,
    "metCys": 1.45,
    "methionine": 0.72,
    "nel": 1.75,
    "pAvailable": 0.24,
    "pTotal": 0.63,
    "poultryMe": 2440,
    "rabbitDe": 3400,
    "ruminantTdn": 78,
    "type": "protein"
  },
  "Sugar_Cane_Molasses": {
    "ash": 9.8,
    "ca": 0.75,
    "cf": 0,
    "cp": 4.4,
    "dm": 75,
    "ee": 0.1,
    "lysine": 0.02,
    "metCys": 0.04,
    "methionine": 0.02,
    "nel": 1.51,
    "pAvailable": 0.04,
    "pTotal": 0.08,
    "poultryMe": 1930,
    "rabbitDe": 2550,
    "ruminantTdn": 54,
    "type": "energy"
  },
  "Sunflower_Oil_Refined": {
    "ash": 0,
    "ca": 0,
    "cf": 0,
    "cp": 0,
    "dm": 0,
    "ee": 0,
    "lysine": 0,
    "metCys": 0,
    "methionine": 0,
    "nel": 0,
    "pAvailable": 0,
    "pTotal": 0,
    "poultryMe": 9660,
    "rabbitDe": 0,
    "ruminantTdn": 0,
    "type": "energy"
  },
  "Sunflower_Seed_Meal_Undecorticated_Solvent": {
    "ash": 6.2,
    "ca": 0.34,
    "cf": 25,
    "cp": 28,
    "dm": 89,
    "ee": 2,
    "lysine": 1,
    "metCys": 1.35,
    "methionine": 0.65,
    "nel": 1.4,
    "pAvailable": 0.28,
    "pTotal": 1,
    "poultryMe": 1400,
    "rabbitDe": 1900,
    "ruminantTdn": 50,
    "type": "protein"
  },
  "Urea": {
    "ash": 0,
    "ca": 0,
    "cf": 0,
    "cp": 287,
    "dm": 98,
    "ee": 0,
    "lysine": 0,
    "metCys": 0,
    "methionine": 0,
    "nel": 0,
    "pAvailable": 0,
    "pTotal": 0,
    "poultryMe": 0,
    "rabbitDe": 0,
    "ruminantTdn": 0,
    "type": "protein"
  },
  "Wheat_Bran": {
    "ash": 6,
    "ca": 0.15,
    "cf": 11,
    "cp": 15,
    "dm": 88,
    "ee": 4,
    "lysine": 0.65,
    "metCys": 0.62,
    "methionine": 0.25,
    "nel": 1.41,
    "pAvailable": 0.37,
    "pTotal": 0.92,
    "poultryMe": 1300,
    "rabbitDe": 2550,
    "ruminantTdn": 63,
    "type": "energy"
  },
  "Wheat_Straw": {
    "ash": 8,
    "ca": 0.16,
    "cf": 42.1,
    "cp": 3.2,
    "dm": 90,
    "ee": 1.5,
    "lysine": 0,
    "metCys": 0,
    "methionine": 0,
    "nel": 0.86,
    "pAvailable": 0,
    "pTotal": 0.05,
    "poultryMe": 0,
    "rabbitDe": 0,
    "ruminantTdn": 44,
    "type": "roughage"
  },
  "Whey_Powder": {
    "ash": 9,
    "ca": 0.9,
    "cf": 0.2,
    "cp": 13,
    "dm": 94,
    "ee": 0.7,
    "lysine": 1,
    "metCys": 0.5,
    "methionine": 0.2,
    "nel": 0,
    "pAvailable": 0.8,
    "pTotal": 0.8,
    "poultryMe": 1950,
    "rabbitDe": 0,
    "ruminantTdn": 78,
    "type": "energy"
  },
  "White_Corn": {
    "ash": 1.4,
    "ca": 0.02,
    "cf": 1.9,
    "cp": 8.9,
    "dm": 88,
    "ee": 4.3,
    "lysine": 0.27,
    "metCys": 0.37,
    "methionine": 0.19,
    "nel": 1.81,
    "pAvailable": 0.08,
    "pTotal": 0.23,
    "poultryMe": 3350,
    "rabbitDe": 3260,
    "ruminantTdn": 80,
    "type": "energy"
  },
  "Yellow_Corn": {
    "ash": 1.4,
    "ca": 0.02,
    "cf": 2.3,
    "cp": 7.7,
    "dm": 88,
    "ee": 3.8,
    "lysine": 0.24,
    "metCys": 0.35,
    "methionine": 0.2,
    "nel": 1.81,
    "pAvailable": 0.1,
    "pTotal": 0.26,
    "poultryMe": 3350,
    "rabbitDe": 3260,
    "ruminantTdn": 80,
    "type": "energy"
  }
};
// src/feedUnits.ts
var feedUnits = {
  "feedUnits": {
    "ca": "%",
    "cf": "%",
    "cp": "%",
    "de": "Mcal/Kg",
    "dm": "%",
    "ee": "%",
    "lys": "%",
    "p": "%"
  },
  "generalFeedsUnits": {
    "ash": "%",
    "ca": "%",
    "cf": "%",
    "cp": "%",
    "dm": "%",
    "ee": "%",
    "lysine": "%",
    "metCys": "%",
    "methionine": "%",
    "nel": "Mcal/Kg",
    "pAvailable": "%",
    "pTotal": "%",
    "poultryMe": "Kcal/Kg",
    "rabbitDe": "Kcal/Kg",
    "ruminantTdn": "%"
  }
};
// src/feedCatalog.ts
var feedCatalog = {
  "feeds": [
    {
      "id": "Alfalfa_Hay",
      "name": "Alfalfa_Hay"
    },
    {
      "id": "Animal_Tallow_Commercial",
      "name": "Animal_Tallow_Commercial"
    },
    {
      "id": "Barley",
      "name": "Barley"
    },
    {
      "id": "Barley_Straw",
      "name": "Barley_Straw"
    },
    {
      "id": "Berseem_Green",
      "name": "Berseem_Green"
    },
    {
      "id": "Berseem_Hay",
      "name": "Berseem_Hay"
    },
    {
      "id": "Berseem_Straw",
      "name": "Berseem_Straw"
    },
    {
      "id": "Blood_Meal_Spray_Dried",
      "name": "Blood_Meal_Spray_Dried"
    },
    {
      "id": "Bone_Meal",
      "name": "Bone_Meal"
    },
    {
      "id": "Brewers_Yeast",
      "name": "Brewers_Yeast"
    },
    {
      "id": "Broad_Bean_Hulls",
      "name": "Broad_Bean_Hulls"
    },
    {
      "id": "Broad_Bean_Straw",
      "name": "Broad_Bean_Straw"
    },
    {
      "id": "Calcium_Phosphate_Dibasic",
      "name": "Calcium_Phosphate_Dibasic"
    },
    {
      "id": "Calcium_Phosphate_Dibasic_Local",
      "name": "Calcium_Phosphate_Dibasic_Local"
    },
    {
      "id": "Corn_Ears",
      "name": "Corn_Ears"
    },
    {
      "id": "Corn_Gluten_Feed20",
      "name": "Corn_Gluten_Feed20"
    },
    {
      "id": "Corn_Gluten_Meal40",
      "name": "Corn_Gluten_Meal40"
    },
    {
      "id": "Corn_Gluten_Meal60",
      "name": "Corn_Gluten_Meal60"
    },
    {
      "id": "Corn_Oil_Refined",
      "name": "Corn_Oil_Refined"
    },
    {
      "id": "Corn_Silage",
      "name": "Corn_Silage"
    },
    {
      "id": "Cotton_Seed",
      "name": "Cotton_Seed"
    },
    {
      "id": "Cotton_Seed_Meal_Decorticated_Solvent",
      "name": "Cotton_Seed_Meal_Decorticated_Solvent"
    },
    {
      "id": "Cotton_Seed_Meal_Undecorticated_Mechanical",
      "name": "Cotton_Seed_Meal_Undecorticated_Mechanical"
    },
    {
      "id": "Cotton_Seed_Meal_Undecorticated_Solvent",
      "name": "Cotton_Seed_Meal_Undecorticated_Solvent"
    },
    {
      "id": "Cotton_Seed_Oil",
      "name": "Cotton_Seed_Oil"
    },
    {
      "id": "Dl_Methionine99",
      "name": "Dl_Methionine99"
    },
    {
      "id": "Dl_Methionine_Analog86_Ca",
      "name": "Dl_Methionine_Analog86_Ca"
    },
    {
      "id": "Fish_Meal45",
      "name": "Fish_Meal45"
    },
    {
      "id": "Fish_Meal70",
      "name": "Fish_Meal70"
    },
    {
      "id": "Fish_Meal_Herring",
      "name": "Fish_Meal_Herring"
    },
    {
      "id": "Fish_Meal_Low_Fat65",
      "name": "Fish_Meal_Low_Fat65"
    },
    {
      "id": "L_Lysine_Hcl98",
      "name": "L_Lysine_Hcl98"
    },
    {
      "id": "Lime_Stone",
      "name": "Lime_Stone"
    },
    {
      "id": "Linseed_Flaxseed",
      "name": "Linseed_Flaxseed"
    },
    {
      "id": "Linseed_Meal_Undecorticated_Mechanical",
      "name": "Linseed_Meal_Undecorticated_Mechanical"
    },
    {
      "id": "Meat_And_Bone_Meal45_Low_Fat",
      "name": "Meat_And_Bone_Meal45_Low_Fat"
    },
    {
      "id": "Meat_And_Bone_Meal50",
      "name": "Meat_And_Bone_Meal50"
    },
    {
      "id": "Meat_And_Bone_Meal55",
      "name": "Meat_And_Bone_Meal55"
    },
    {
      "id": "Meat_Meal50_Low_Fat",
      "name": "Meat_Meal50_Low_Fat"
    },
    {
      "id": "Meat_Meal55_Low_Fat",
      "name": "Meat_Meal55_Low_Fat"
    },
    {
      "id": "Meat_Meal60_Low_Fat",
      "name": "Meat_Meal60_Low_Fat"
    },
    {
      "id": "Millet",
      "name": "Millet"
    },
    {
      "id": "Oyster_Shell_Ground",
      "name": "Oyster_Shell_Ground"
    },
    {
      "id": "Peanut",
      "name": "Peanut"
    },
    {
      "id": "Peanut_Kernel_Meal_Solvent",
      "name": "Peanut_Kernel_Meal_Solvent"
    },
    {
      "id": "Poultry_By_Product_Meal",
      "name": "Poultry_By_Product_Meal"
    },
    {
      "id": "Poultry_Fat",
      "name": "Poultry_Fat"
    },
    {
      "id": "Rice_Bran",
      "name": "Rice_Bran"
    },
    {
      "id": "Rice_Husks",
      "name": "Rice_Husks"
    },
    {
      "id": "Rice_Straw",
      "name": "Rice_Straw"
    },
    {
      "id": "Safflower_Seed",
      "name": "Safflower_Seed"
    },
    {
      "id": "Skimmed_Milk_Powder",
      "name": "Skimmed_Milk_Powder"
    },
    {
      "id": "Sodium_Phosphate_Dibasic",
      "name": "Sodium_Phosphate_Dibasic"
    },
    {
      "id": "Soybean_Oil_Refined",
      "name": "Soybean_Oil_Refined"
    },
    {
      "id": "Soybean_Seed",
      "name": "Soybean_Seed"
    },
    {
      "id": "Soybean_Solvent_Extracted44",
      "name": "Soybean_Solvent_Extracted44"
    },
    {
      "id": "Soybean_Solvent_Extracted48",
      "name": "Soybean_Solvent_Extracted48"
    },
    {
      "id": "Sugar_Cane_Molasses",
      "name": "Sugar_Cane_Molasses"
    },
    {
      "id": "Sunflower_Oil_Refined",
      "name": "Sunflower_Oil_Refined"
    },
    {
      "id": "Sunflower_Seed_Meal_Undecorticated_Solvent",
      "name": "Sunflower_Seed_Meal_Undecorticated_Solvent"
    },
    {
      "id": "Urea",
      "name": "Urea"
    },
    {
      "id": "Wheat_Bran",
      "name": "Wheat_Bran"
    },
    {
      "id": "Wheat_Straw",
      "name": "Wheat_Straw"
    },
    {
      "id": "Whey_Powder",
      "name": "Whey_Powder"
    },
    {
      "id": "White_Corn",
      "name": "White_Corn"
    },
    {
      "id": "Yellow_Corn",
      "name": "Yellow_Corn"
    }
  ],
  "species": "dairy"
};
// src/manifest.ts
var manifest = {
  "dataVersion": "1.0.0",
  "datasets": [
    {
      "file": "dry-matter-intake.json",
      "name": "dryMatterIntake",
      "records": 1
    },
    {
      "file": "derived:feeds",
      "name": "feedCatalog",
      "records": 66
    },
    {
      "file": "feed-constraints.json",
      "name": "feedConstraints",
      "records": 66
    },
    {
      "file": "shared/feed-units.json",
      "name": "feedUnits",
      "records": 2
    },
    {
      "file": "shared/feeds.json",
      "name": "feeds",
      "records": 66
    },
    {
      "file": "lactation.json",
      "name": "lactation",
      "records": 2
    },
    {
      "file": "milk-production.json",
      "name": "milkProduction",
      "records": 6
    },
    {
      "file": "requirements.json",
      "name": "requirements",
      "records": 2
    },
    {
      "file": "dairy-unit.json",
      "name": "units",
      "records": 9
    }
  ],
  "displayName": "Dairy",
  "embeddedShared": [
    "shared/feed-units.json",
    "shared/feeds.json",
    "shared/units.json"
  ],
  "generator": "scripts/data",
  "generatorVersion": "1.0.0",
  "packageName": "@vetwo/feed-data-dairy",
  "sourceDir": "data/dairy",
  "speciesId": "dairy"
};

// src/index.ts
var species = "dairy";
export {
  dryMatterIntake,
  feedCatalog,
  feedConstraints,
  feedUnits,
  feeds,
  lactation,
  manifest,
  milkProduction,
  requirements,
  species,
  units
};

//# debugId=16B408715E91F7C664756E2164756E21
