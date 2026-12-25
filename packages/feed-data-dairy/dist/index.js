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
      "vit_a": 3e4,
      "vit_d": 12e3
    },
    "450": {
      "ca": 18,
      "cp": 341,
      "me": 13,
      "ne_l": 8,
      "p": 13,
      "tdn": 3,
      "vit_a": 34e3,
      "vit_d": 14e3
    },
    "500": {
      "ca": 20,
      "cp": 364,
      "me": 14,
      "ne_l": 8,
      "p": 14,
      "tdn": 4,
      "vit_a": 38e3,
      "vit_d": 15e3
    },
    "550": {
      "ca": 22,
      "cp": 386,
      "me": 15,
      "ne_l": 9,
      "p": 16,
      "tdn": 4,
      "vit_a": 42e3,
      "vit_d": 17e3
    },
    "600": {
      "ca": 24,
      "cp": 406,
      "me": 16,
      "ne_l": 10,
      "p": 17,
      "tdn": 4,
      "vit_a": 46e3,
      "vit_d": 18e3
    },
    "650": {
      "ca": 26,
      "cp": 428,
      "me": 17,
      "ne_l": 10,
      "p": 19,
      "tdn": 5,
      "vit_a": 49e3,
      "vit_d": 2e4
    },
    "700": {
      "ca": 28,
      "cp": 449,
      "me": 18,
      "ne_l": 11,
      "p": 20,
      "tdn": 5,
      "vit_a": 53e3,
      "vit_d": 21e3
    },
    "750": {
      "ca": 30,
      "cp": 468,
      "me": 19,
      "ne_l": 11,
      "p": 21,
      "tdn": 5,
      "vit_a": 57e3,
      "vit_d": 23e3
    },
    "800": {
      "ca": 32,
      "cp": 486,
      "me": 20,
      "ne_l": 12,
      "p": 23,
      "tdn": 5,
      "vit_a": 61e3,
      "vit_d": 24e3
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
      "vit_a": 3e4,
      "vit_d": 12e3
    },
    "450": {
      "ca": 30,
      "cp": 973,
      "me": 17,
      "ne_l": 10,
      "p": 18,
      "tdn": 5,
      "vit_a": 34e3,
      "vit_d": 14e3
    },
    "500": {
      "ca": 33,
      "cp": 1053,
      "me": 18,
      "ne_l": 11,
      "p": 20,
      "tdn": 5,
      "vit_a": 38e3,
      "vit_d": 15e3
    },
    "550": {
      "ca": 36,
      "cp": 1131,
      "me": 19,
      "ne_l": 12,
      "p": 22,
      "tdn": 5,
      "vit_a": 42e3,
      "vit_d": 17e3
    },
    "600": {
      "ca": 39,
      "cp": 1207,
      "me": 21,
      "ne_l": 13,
      "p": 24,
      "tdn": 6,
      "vit_a": 46e3,
      "vit_d": 18e3
    },
    "650": {
      "ca": 43,
      "cp": 1281,
      "me": 22,
      "ne_l": 13,
      "p": 26,
      "tdn": 6,
      "vit_a": 49e3,
      "vit_d": 2e4
    },
    "700": {
      "ca": 46,
      "cp": 1355,
      "me": 23,
      "ne_l": 14,
      "p": 28,
      "tdn": 6,
      "vit_a": 53e3,
      "vit_d": 21e3
    },
    "750": {
      "ca": 49,
      "cp": 1427,
      "me": 24,
      "ne_l": 15,
      "p": 30,
      "tdn": 7,
      "vit_a": 57e3,
      "vit_d": 23e3
    },
    "800": {
      "ca": 53,
      "cp": 1497,
      "me": 26,
      "ne_l": 16,
      "p": 32,
      "tdn": 7,
      "vit_a": 61e3,
      "vit_d": 24e3
    }
  }
};

// src/displayNames.ts
var displayNames = {
  "maintenance_mature_lactating_cows": "Maintenance, Mature Lactating Cows",
  "maintenance_plus_last_2_months_gestation": "Maintenance (Late Gestation)"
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
  "alfalfa_hay": {},
  "animal_tallow_commercial": {},
  "barley": {},
  "barley_straw": {},
  "berseem_green": {},
  "berseem_hay": {},
  "berseem_straw": {},
  "blood_meal_spray_dried": {},
  "bone_meal": {},
  "brewers_yeast": {},
  "broad_bean_hulls": {},
  "broad_bean_straw": {},
  "calcium_phosphate_dibasic": {},
  "calcium_phosphate_dibasic_local": {},
  "corn_ears": {},
  "corn_gluten_feed20": {},
  "corn_gluten_meal40": {},
  "corn_gluten_meal60": {},
  "corn_oil_refined": {},
  "corn_silage": {},
  "cotton_seed": {},
  "cotton_seed_meal_decorticated_solvent": {},
  "cotton_seed_meal_undecorticated_mechanical": {},
  "cotton_seed_meal_undecorticated_solvent": {},
  "cotton_seed_oil": {},
  "dl_methionine99": {},
  "dl_methionine_analog86_ca": {},
  "fish_meal45": {},
  "fish_meal70": {},
  "fish_meal_herring": {},
  "fish_meal_low_fat65": {},
  "l_lysine_hcl98": {},
  "lime_stone": {},
  "linseed_flaxseed": {},
  "linseed_meal_undecorticated_mechanical": {},
  "meat_and_bone_meal45_low_fat": {},
  "meat_and_bone_meal50": {},
  "meat_and_bone_meal55": {},
  "meat_meal50_low_fat": {},
  "meat_meal55_low_fat": {},
  "meat_meal60_low_fat": {},
  "millet": {},
  "oyster_shell_ground": {},
  "peanut": {},
  "peanut_kernel_meal_solvent": {},
  "poultry_by_product_meal": {},
  "poultry_fat": {},
  "rice_bran": {},
  "rice_husks": {},
  "rice_straw": {},
  "safflower_seed": {},
  "skimmed_milk_powder": {},
  "sodium_phosphate_dibasic": {},
  "soybean_oil_refined": {},
  "soybean_seed": {},
  "soybean_solvent_extracted44": {},
  "soybean_solvent_extracted48": {},
  "sugar_cane_molasses": {},
  "sunflower_oil_refined": {},
  "sunflower_seed_meal_undecorticated_solvent": {},
  "urea": {},
  "wheat_bran": {},
  "wheat_straw": {},
  "whey_powder": {},
  "white_corn": {},
  "yellow_corn": {}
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
  "alfalfa_hay": {
    "ash": 8,
    "ca": 1.3,
    "cf": 25,
    "cp": 15.5,
    "displayName": "Alfalfa Hay",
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
  "animal_tallow_commercial": {
    "ash": 0,
    "ca": 0,
    "cf": 0,
    "cp": 0,
    "displayName": "Animal Tallow, Commercial",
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
  "barley": {
    "ash": 2.7,
    "ca": 0.06,
    "cf": 6.3,
    "cp": 9.6,
    "displayName": "Barley",
    "dm": 89,
    "ee": 2,
    "lysine": 0.35,
    "metCys": 0.36,
    "methionine": 0.16,
    "nel": 1.81,
    "pAvailable": 0.17,
    "pTotal": 0.35,
    "poultryMe": 2600,
    "rabbitDe": 3e3,
    "ruminantTdn": 75,
    "type": "energy"
  },
  "barley_straw": {
    "ash": 7,
    "ca": 0.33,
    "cf": 40,
    "cp": 4,
    "displayName": "Barley Straw",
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
  "berseem_green": {
    "ash": 2.3,
    "ca": 0.57,
    "cf": 3.7,
    "cp": 2.7,
    "displayName": "Berseem Green",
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
  "berseem_hay": {
    "ash": 11.6,
    "ca": 2.28,
    "cf": 21.9,
    "cp": 13.7,
    "displayName": "Berseem Hay",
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
  "berseem_straw": {
    "ash": 0,
    "ca": 0,
    "cf": 39,
    "cp": 6,
    "displayName": "Berseem Straw",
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
  "blood_meal_spray_dried": {
    "ash": 5.7,
    "ca": 0.3,
    "cf": 1,
    "cp": 85.6,
    "displayName": "Blood Meal, Spray Dried",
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
  "bone_meal": {
    "ash": 75,
    "ca": 27.5,
    "cf": 0,
    "cp": 7,
    "displayName": "Bone Meal",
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
  "brewers_yeast": {
    "ash": 7,
    "ca": 0.15,
    "cf": 2.7,
    "cp": 46,
    "displayName": "Brewers Yeast",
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
  "broad_bean_hulls": {
    "ash": 5.2,
    "ca": 0.58,
    "cf": 33,
    "cp": 6,
    "displayName": "Broad Bean Hulls",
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
  "broad_bean_straw": {
    "ash": 12,
    "ca": 1.37,
    "cf": 40,
    "cp": 5.5,
    "displayName": "Broad Bean Straw",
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
  "calcium_phosphate_dibasic": {
    "ash": 0,
    "ca": 22,
    "cf": 0,
    "cp": 0,
    "displayName": "Calcium Phosphate, Dibasic",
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
  "calcium_phosphate_dibasic_local": {
    "ash": 0,
    "ca": 24,
    "cf": 0,
    "cp": 0,
    "displayName": "Calcium Phosphate, Dibasic, Local",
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
  "corn_ears": {
    "ash": 1.6,
    "ca": 0.08,
    "cf": 8,
    "cp": 8.3,
    "displayName": "Corn Ears",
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
  "corn_gluten_feed20": {
    "ash": 4.6,
    "ca": 0.2,
    "cf": 7.9,
    "cp": 20.2,
    "displayName": "Corn Gluten Feed 20%",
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
  "corn_gluten_meal40": {
    "ash": 3.1,
    "ca": 0.15,
    "cf": 4.4,
    "cp": 42.7,
    "displayName": "Corn Gluten Meal 40%",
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
  "corn_gluten_meal60": {
    "ash": 1.6,
    "ca": 0.07,
    "cf": 2,
    "cp": 62,
    "displayName": "Corn Gluten Meal 60%",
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
  "corn_oil_refined": {
    "ash": 0,
    "ca": 0,
    "cf": 0,
    "cp": 0,
    "displayName": "Corn Oil, Refined",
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
  "corn_silage": {
    "ash": 1.5,
    "ca": 0,
    "cf": 6.6,
    "cp": 2.2,
    "displayName": "Corn Silage",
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
  "cotton_seed": {
    "ash": 4.4,
    "ca": 0.14,
    "cf": 19.1,
    "cp": 22,
    "displayName": "Cotton Seed",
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
  "cotton_seed_meal_decorticated_solvent": {
    "ash": 6.4,
    "ca": 0.2,
    "cf": 14,
    "cp": 41,
    "displayName": "Cotton Seed Meal, Decorticated, Solvent Extraction",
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
  "cotton_seed_meal_undecorticated_mechanical": {
    "ash": 6,
    "ca": 0.3,
    "cf": 23,
    "cp": 24,
    "displayName": "Cotton Seed Meal, Undecorticated, Mechanical Extraction",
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
  "cotton_seed_meal_undecorticated_solvent": {
    "ash": 5,
    "ca": 0.27,
    "cf": 24,
    "cp": 26,
    "displayName": "Cotton Seed Meal, Undecorticated, Solvent Extraction",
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
  "cotton_seed_oil": {
    "ash": 0,
    "ca": 0,
    "cf": 0,
    "cp": 0,
    "displayName": "Cotton Seed Oil",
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
  "dl_methionine99": {
    "ash": 0,
    "ca": 0,
    "cf": 0,
    "cp": 57.5,
    "displayName": "DL-Methionine 99%",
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
  "dl_methionine_analog86_ca": {
    "ash": 0,
    "ca": 0,
    "cf": 0,
    "cp": 0,
    "displayName": "DL-Methionine Analog 86% Ca",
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
  "fish_meal45": {
    "ash": 35,
    "ca": 12.5,
    "cf": 2,
    "cp": 45,
    "displayName": "Fish Meal 45%",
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
  "fish_meal70": {
    "ash": 13,
    "ca": 3.5,
    "cf": 1,
    "cp": 70,
    "displayName": "Fish Meal 70%",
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
  "fish_meal_herring": {
    "ash": 12,
    "ca": 2.5,
    "cf": 0.6,
    "cp": 72,
    "displayName": "Fish Meal, Herring",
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
  "fish_meal_low_fat65": {
    "ash": 18.5,
    "ca": 5.5,
    "cf": 8,
    "cp": 65,
    "displayName": "Fish Meal, Low Fat 65%",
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
  "l_lysine_hcl98": {
    "ash": 0,
    "ca": 0,
    "cf": 0,
    "cp": 94.2,
    "displayName": "L-Lysine HCl 98%",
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
  "lime_stone": {
    "ash": 0,
    "ca": 37,
    "cf": 0,
    "cp": 0,
    "displayName": "Lime Stone",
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
  "linseed_flaxseed": {
    "ash": 5,
    "ca": 0.25,
    "cf": 7,
    "cp": 22,
    "displayName": "Linseed / Flaxseed",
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
  "linseed_meal_undecorticated_mechanical": {
    "ash": 6,
    "ca": 0.4,
    "cf": 9,
    "cp": 34,
    "displayName": "Linseed Meal, Undecorticated, Mechanical Extraction",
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
  "meat_and_bone_meal45_low_fat": {
    "ash": 41.1,
    "ca": 12.9,
    "cf": 1,
    "cp": 42.7,
    "displayName": "Meat and Bone Meal 45%, Low Fat",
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
  "meat_and_bone_meal50": {
    "ash": 29.5,
    "ca": 10.3,
    "cf": 2,
    "cp": 50,
    "displayName": "Meat and Bone Meal 50%",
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
  "meat_and_bone_meal55": {
    "ash": 20.5,
    "ca": 7,
    "cf": 2,
    "cp": 55,
    "displayName": "Meat and Bone Meal 55%",
    "dm": 93,
    "ee": 9.3,
    "lysine": 3.2,
    "metCys": 1.1,
    "methionine": 7,
    "nel": 1.52,
    "pAvailable": 3.5,
    "pTotal": 3.9,
    "poultryMe": 2500,
    "rabbitDe": 3e3,
    "ruminantTdn": 66,
    "type": "protein"
  },
  "meat_meal50_low_fat": {
    "ash": 32.6,
    "ca": 10.2,
    "cf": 1,
    "cp": 50,
    "displayName": "Meat Meal 50%, Low Fat",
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
  "meat_meal55_low_fat": {
    "ash": 28.8,
    "ca": 9,
    "cf": 0.5,
    "cp": 56,
    "displayName": "Meat Meal 55%, Low Fat",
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
  "meat_meal60_low_fat": {
    "ash": 22.5,
    "ca": 7,
    "cf": 1,
    "cp": 60,
    "displayName": "Meat Meal 60%, Low Fat",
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
  "millet": {
    "ash": 3.2,
    "ca": 0.03,
    "cf": 7,
    "cp": 11.6,
    "displayName": "Millet",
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
  "oyster_shell_ground": {
    "ash": 0,
    "ca": 38,
    "cf": 0,
    "cp": 0,
    "displayName": "Oyster Shell, Ground",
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
  "peanut": {
    "ash": 2.8,
    "ca": 0.15,
    "cf": 17.4,
    "cp": 25,
    "displayName": "Peanut",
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
  "peanut_kernel_meal_solvent": {
    "ash": 5.9,
    "ca": 0.14,
    "cf": 5.2,
    "cp": 54,
    "displayName": "Peanut Kernel Meal, Solvent Extraction",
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
  "poultry_by_product_meal": {
    "ash": 16,
    "ca": 3.5,
    "cf": 2,
    "cp": 58,
    "displayName": "Poultry By-Product Meal",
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
  "poultry_fat": {
    "ash": 0,
    "ca": 0,
    "cf": 0,
    "cp": 0,
    "displayName": "Poultry Fat",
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
  "rice_bran": {
    "ash": 11.6,
    "ca": 0.07,
    "cf": 11.6,
    "cp": 12.7,
    "displayName": "Rice Bran",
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
  "rice_husks": {
    "ash": 18.9,
    "ca": 0.1,
    "cf": 39.4,
    "cp": 3,
    "displayName": "Rice Husks",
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
  "rice_straw": {
    "ash": 16,
    "ca": 0,
    "cf": 40,
    "cp": 4,
    "displayName": "Rice Straw",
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
  "safflower_seed": {
    "ash": 2.9,
    "ca": 0.24,
    "cf": 29,
    "cp": 16,
    "displayName": "Safflower Seed",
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
  "skimmed_milk_powder": {
    "ash": 7.8,
    "ca": 1.3,
    "cf": 0.1,
    "cp": 34,
    "displayName": "Skimmed Milk Powder",
    "dm": 94,
    "ee": 1,
    "lysine": 2.8,
    "metCys": 1.2,
    "methionine": 0.9,
    "nel": 0,
    "pAvailable": 1,
    "pTotal": 1,
    "poultryMe": 2650,
    "rabbitDe": 4e3,
    "ruminantTdn": 82,
    "type": "protein"
  },
  "sodium_phosphate_dibasic": {
    "ash": 0,
    "ca": 0,
    "cf": 0,
    "cp": 0,
    "displayName": "Sodium Phosphate, Dibasic",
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
  "soybean_oil_refined": {
    "ash": 0,
    "ca": 0,
    "cf": 0,
    "cp": 0,
    "displayName": "Soybean Oil, Refined",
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
  "soybean_seed": {
    "ash": 4.5,
    "ca": 0.25,
    "cf": 6,
    "cp": 37,
    "displayName": "Soybean Seed",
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
  "soybean_solvent_extracted44": {
    "ash": 6.5,
    "ca": 0.3,
    "cf": 7.3,
    "cp": 44,
    "displayName": "Soybean Solvent Extracted 44%",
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
  "soybean_solvent_extracted48": {
    "ash": 5.5,
    "ca": 0.27,
    "cf": 3.2,
    "cp": 48.6,
    "displayName": "Soybean Solvent Extracted 48%",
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
  "sugar_cane_molasses": {
    "ash": 9.8,
    "ca": 0.75,
    "cf": 0,
    "cp": 4.4,
    "displayName": "Sugar Cane Molasses",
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
  "sunflower_oil_refined": {
    "ash": 0,
    "ca": 0,
    "cf": 0,
    "cp": 0,
    "displayName": "Sunflower Oil, Refined",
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
  "sunflower_seed_meal_undecorticated_solvent": {
    "ash": 6.2,
    "ca": 0.34,
    "cf": 25,
    "cp": 28,
    "displayName": "Sunflower Seed Meal, Undecorticated, Solvent Extraction",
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
  "urea": {
    "ash": 0,
    "ca": 0,
    "cf": 0,
    "cp": 287,
    "displayName": "Urea",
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
  "wheat_bran": {
    "ash": 6,
    "ca": 0.15,
    "cf": 11,
    "cp": 15,
    "displayName": "Wheat Bran",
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
  "wheat_straw": {
    "ash": 8,
    "ca": 0.16,
    "cf": 42.1,
    "cp": 3.2,
    "displayName": "Wheat Straw",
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
  "whey_powder": {
    "ash": 9,
    "ca": 0.9,
    "cf": 0.2,
    "cp": 13,
    "displayName": "Whey Powder",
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
  "white_corn": {
    "ash": 1.4,
    "ca": 0.02,
    "cf": 1.9,
    "cp": 8.9,
    "displayName": "White Corn",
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
  "yellow_corn": {
    "ash": 1.4,
    "ca": 0.02,
    "cf": 2.3,
    "cp": 7.7,
    "displayName": "Yellow Corn",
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
      "displayName": "Alfalfa Hay",
      "id": "alfalfa_hay",
      "name": "alfalfa_hay"
    },
    {
      "displayName": "Animal Tallow, Commercial",
      "id": "animal_tallow_commercial",
      "name": "animal_tallow_commercial"
    },
    {
      "displayName": "Barley",
      "id": "barley",
      "name": "barley"
    },
    {
      "displayName": "Barley Straw",
      "id": "barley_straw",
      "name": "barley_straw"
    },
    {
      "displayName": "Berseem Green",
      "id": "berseem_green",
      "name": "berseem_green"
    },
    {
      "displayName": "Berseem Hay",
      "id": "berseem_hay",
      "name": "berseem_hay"
    },
    {
      "displayName": "Berseem Straw",
      "id": "berseem_straw",
      "name": "berseem_straw"
    },
    {
      "displayName": "Blood Meal, Spray Dried",
      "id": "blood_meal_spray_dried",
      "name": "blood_meal_spray_dried"
    },
    {
      "displayName": "Bone Meal",
      "id": "bone_meal",
      "name": "bone_meal"
    },
    {
      "displayName": "Brewers Yeast",
      "id": "brewers_yeast",
      "name": "brewers_yeast"
    },
    {
      "displayName": "Broad Bean Hulls",
      "id": "broad_bean_hulls",
      "name": "broad_bean_hulls"
    },
    {
      "displayName": "Broad Bean Straw",
      "id": "broad_bean_straw",
      "name": "broad_bean_straw"
    },
    {
      "displayName": "Calcium Phosphate, Dibasic",
      "id": "calcium_phosphate_dibasic",
      "name": "calcium_phosphate_dibasic"
    },
    {
      "displayName": "Calcium Phosphate, Dibasic, Local",
      "id": "calcium_phosphate_dibasic_local",
      "name": "calcium_phosphate_dibasic_local"
    },
    {
      "displayName": "Corn Ears",
      "id": "corn_ears",
      "name": "corn_ears"
    },
    {
      "displayName": "Corn Gluten Feed 20%",
      "id": "corn_gluten_feed20",
      "name": "corn_gluten_feed20"
    },
    {
      "displayName": "Corn Gluten Meal 40%",
      "id": "corn_gluten_meal40",
      "name": "corn_gluten_meal40"
    },
    {
      "displayName": "Corn Gluten Meal 60%",
      "id": "corn_gluten_meal60",
      "name": "corn_gluten_meal60"
    },
    {
      "displayName": "Corn Oil, Refined",
      "id": "corn_oil_refined",
      "name": "corn_oil_refined"
    },
    {
      "displayName": "Corn Silage",
      "id": "corn_silage",
      "name": "corn_silage"
    },
    {
      "displayName": "Cotton Seed",
      "id": "cotton_seed",
      "name": "cotton_seed"
    },
    {
      "displayName": "Cotton Seed Meal, Decorticated, Solvent Extraction",
      "id": "cotton_seed_meal_decorticated_solvent",
      "name": "cotton_seed_meal_decorticated_solvent"
    },
    {
      "displayName": "Cotton Seed Meal, Undecorticated, Mechanical Extraction",
      "id": "cotton_seed_meal_undecorticated_mechanical",
      "name": "cotton_seed_meal_undecorticated_mechanical"
    },
    {
      "displayName": "Cotton Seed Meal, Undecorticated, Solvent Extraction",
      "id": "cotton_seed_meal_undecorticated_solvent",
      "name": "cotton_seed_meal_undecorticated_solvent"
    },
    {
      "displayName": "Cotton Seed Oil",
      "id": "cotton_seed_oil",
      "name": "cotton_seed_oil"
    },
    {
      "displayName": "DL-Methionine 99%",
      "id": "dl_methionine99",
      "name": "dl_methionine99"
    },
    {
      "displayName": "DL-Methionine Analog 86% Ca",
      "id": "dl_methionine_analog86_ca",
      "name": "dl_methionine_analog86_ca"
    },
    {
      "displayName": "Fish Meal 45%",
      "id": "fish_meal45",
      "name": "fish_meal45"
    },
    {
      "displayName": "Fish Meal 70%",
      "id": "fish_meal70",
      "name": "fish_meal70"
    },
    {
      "displayName": "Fish Meal, Herring",
      "id": "fish_meal_herring",
      "name": "fish_meal_herring"
    },
    {
      "displayName": "Fish Meal, Low Fat 65%",
      "id": "fish_meal_low_fat65",
      "name": "fish_meal_low_fat65"
    },
    {
      "displayName": "L-Lysine HCl 98%",
      "id": "l_lysine_hcl98",
      "name": "l_lysine_hcl98"
    },
    {
      "displayName": "Lime Stone",
      "id": "lime_stone",
      "name": "lime_stone"
    },
    {
      "displayName": "Linseed / Flaxseed",
      "id": "linseed_flaxseed",
      "name": "linseed_flaxseed"
    },
    {
      "displayName": "Linseed Meal, Undecorticated, Mechanical Extraction",
      "id": "linseed_meal_undecorticated_mechanical",
      "name": "linseed_meal_undecorticated_mechanical"
    },
    {
      "displayName": "Meat and Bone Meal 45%, Low Fat",
      "id": "meat_and_bone_meal45_low_fat",
      "name": "meat_and_bone_meal45_low_fat"
    },
    {
      "displayName": "Meat and Bone Meal 50%",
      "id": "meat_and_bone_meal50",
      "name": "meat_and_bone_meal50"
    },
    {
      "displayName": "Meat and Bone Meal 55%",
      "id": "meat_and_bone_meal55",
      "name": "meat_and_bone_meal55"
    },
    {
      "displayName": "Meat Meal 50%, Low Fat",
      "id": "meat_meal50_low_fat",
      "name": "meat_meal50_low_fat"
    },
    {
      "displayName": "Meat Meal 55%, Low Fat",
      "id": "meat_meal55_low_fat",
      "name": "meat_meal55_low_fat"
    },
    {
      "displayName": "Meat Meal 60%, Low Fat",
      "id": "meat_meal60_low_fat",
      "name": "meat_meal60_low_fat"
    },
    {
      "displayName": "Millet",
      "id": "millet",
      "name": "millet"
    },
    {
      "displayName": "Oyster Shell, Ground",
      "id": "oyster_shell_ground",
      "name": "oyster_shell_ground"
    },
    {
      "displayName": "Peanut",
      "id": "peanut",
      "name": "peanut"
    },
    {
      "displayName": "Peanut Kernel Meal, Solvent Extraction",
      "id": "peanut_kernel_meal_solvent",
      "name": "peanut_kernel_meal_solvent"
    },
    {
      "displayName": "Poultry By-Product Meal",
      "id": "poultry_by_product_meal",
      "name": "poultry_by_product_meal"
    },
    {
      "displayName": "Poultry Fat",
      "id": "poultry_fat",
      "name": "poultry_fat"
    },
    {
      "displayName": "Rice Bran",
      "id": "rice_bran",
      "name": "rice_bran"
    },
    {
      "displayName": "Rice Husks",
      "id": "rice_husks",
      "name": "rice_husks"
    },
    {
      "displayName": "Rice Straw",
      "id": "rice_straw",
      "name": "rice_straw"
    },
    {
      "displayName": "Safflower Seed",
      "id": "safflower_seed",
      "name": "safflower_seed"
    },
    {
      "displayName": "Skimmed Milk Powder",
      "id": "skimmed_milk_powder",
      "name": "skimmed_milk_powder"
    },
    {
      "displayName": "Sodium Phosphate, Dibasic",
      "id": "sodium_phosphate_dibasic",
      "name": "sodium_phosphate_dibasic"
    },
    {
      "displayName": "Soybean Oil, Refined",
      "id": "soybean_oil_refined",
      "name": "soybean_oil_refined"
    },
    {
      "displayName": "Soybean Seed",
      "id": "soybean_seed",
      "name": "soybean_seed"
    },
    {
      "displayName": "Soybean Solvent Extracted 44%",
      "id": "soybean_solvent_extracted44",
      "name": "soybean_solvent_extracted44"
    },
    {
      "displayName": "Soybean Solvent Extracted 48%",
      "id": "soybean_solvent_extracted48",
      "name": "soybean_solvent_extracted48"
    },
    {
      "displayName": "Sugar Cane Molasses",
      "id": "sugar_cane_molasses",
      "name": "sugar_cane_molasses"
    },
    {
      "displayName": "Sunflower Oil, Refined",
      "id": "sunflower_oil_refined",
      "name": "sunflower_oil_refined"
    },
    {
      "displayName": "Sunflower Seed Meal, Undecorticated, Solvent Extraction",
      "id": "sunflower_seed_meal_undecorticated_solvent",
      "name": "sunflower_seed_meal_undecorticated_solvent"
    },
    {
      "displayName": "Urea",
      "id": "urea",
      "name": "urea"
    },
    {
      "displayName": "Wheat Bran",
      "id": "wheat_bran",
      "name": "wheat_bran"
    },
    {
      "displayName": "Wheat Straw",
      "id": "wheat_straw",
      "name": "wheat_straw"
    },
    {
      "displayName": "Whey Powder",
      "id": "whey_powder",
      "name": "whey_powder"
    },
    {
      "displayName": "White Corn",
      "id": "white_corn",
      "name": "white_corn"
    },
    {
      "displayName": "Yellow Corn",
      "id": "yellow_corn",
      "name": "yellow_corn"
    }
  ],
  "species": "dairy"
};

// src/manifest.ts
var manifest = {
  "dataVersion": "1.0.0",
  "datasets": [
    {
      "file": "display-names.json",
      "name": "displayNames",
      "records": 2
    },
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
  displayNames,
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
//# sourceMappingURL=index.js.map