// src/feeds.ts
var feeds = {};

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

// src/requirements.ts
var requirements = {};

// src/displayNames.ts
var displayNames = {};

// src/units.ts
var units = {
  "animal": {
    "bodyWeight": "kg",
    "dailyIntake": "kg/day",
    "dryMatterIntake": "kg DM/day",
    "milkYield": "kg/day",
    "weightGain": "kg/day"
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

// src/feedCatalog.ts
var feedCatalog = {
  "feeds": [],
  "species": "poultry"
};

// src/manifest.ts
var manifest = {
  "dataVersion": "1.0.0",
  "datasets": [
    {
      "file": "display-names.json",
      "name": "displayNames",
      "records": 0
    },
    {
      "file": "derived:feeds",
      "name": "feedCatalog",
      "records": 0
    },
    {
      "file": "feed-constraints.json",
      "name": "feedConstraints",
      "records": 66
    },
    {
      "file": "feeds.json",
      "name": "feeds",
      "records": 0
    },
    {
      "file": "requirements.json",
      "name": "requirements",
      "records": 0
    },
    {
      "file": "poultry-unit.json",
      "name": "units",
      "records": 7
    }
  ],
  "displayName": "Poultry",
  "embeddedShared": [
    "shared/units.json"
  ],
  "generator": "scripts/data",
  "generatorVersion": "1.0.0",
  "packageName": "@vetwo/feed-data-poultry",
  "sourceDir": "data/poultry",
  "speciesId": "poultry"
};

// src/index.ts
var species = "poultry";
export {
  displayNames,
  feedCatalog,
  feedConstraints,
  feeds,
  manifest,
  requirements,
  species,
  units
};
//# sourceMappingURL=index.js.map