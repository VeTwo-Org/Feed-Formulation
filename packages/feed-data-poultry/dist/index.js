// src/feeds.ts
var feeds = {};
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
// src/requirements.ts
var requirements = {};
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
  feedCatalog,
  feedConstraints,
  feeds,
  manifest,
  requirements,
  species,
  units
};

//# debugId=5D4C7A05FCD9F56E64756E2164756E21
