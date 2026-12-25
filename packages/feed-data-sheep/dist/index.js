// src/requirements.ts
var requirements = {
  "concentrationsPercent": {
    "early_weaned_lambs": {
      "10": {
        "ca": 0.82,
        "concentrate": 90,
        "cp": 26.2,
        "forage": 10,
        "p": 0.38,
        "tdn": 80
      },
      "20": {
        "ca": 0.54,
        "concentrate": 85,
        "cp": 16.9,
        "forage": 15,
        "p": 0.24,
        "tdn": 78
      },
      "30": {
        "ca": 0.51,
        "concentrate": 85,
        "cp": 15.1,
        "forage": 15,
        "p": 0.24,
        "tdn": 78
      },
      "40": {
        "ca": 0.55,
        "concentrate": 85,
        "cp": 14.5,
        "forage": 15,
        "p": 0.28,
        "tdn": 78
      },
      "50": {
        "ca": 0.55,
        "concentrate": 85,
        "cp": 14.5,
        "forage": 15,
        "p": 0.28,
        "tdn": 78
      },
      "60": {
        "ca": 0.55,
        "concentrate": 85,
        "cp": 14.5,
        "forage": 15,
        "p": 0.28,
        "tdn": 78
      }
    },
    "ewe_lambs": {
      "gestation_early": {
        "55": {
          "ca": 0.35,
          "concentrate": 15,
          "cp": 10.6,
          "forage": 85,
          "p": 0.22,
          "tdn": 59
        }
      },
      "gestation_late_high_rate": {
        "55": {
          "ca": 0.48,
          "concentrate": 40,
          "cp": 12.8,
          "forage": 60,
          "p": 0.25,
          "tdn": 66
        }
      },
      "gestation_late_moderate_rate": {
        "55": {
          "ca": 0.39,
          "concentrate": 30,
          "cp": 11.8,
          "forage": 70,
          "p": 0.22,
          "tdn": 63
        }
      },
      "lactation_early_singles": {
        "55": {
          "ca": 0.3,
          "concentrate": 40,
          "cp": 13.1,
          "forage": 60,
          "p": 0.22,
          "tdn": 66
        }
      },
      "lactation_early_twins": {
        "55": {
          "ca": 0.37,
          "concentrate": 50,
          "cp": 13.7,
          "forage": 50,
          "p": 0.26,
          "tdn": 69
        }
      }
    },
    "ewes": {
      "flushing": {
        "70": {
          "ca": 0.32,
          "concentrate": 15,
          "cp": 9.1,
          "forage": 85,
          "p": 0.18,
          "tdn": 59
        }
      },
      "gestation_early": {
        "70": {
          "ca": 0.25,
          "concentrate": 0,
          "cp": 9.3,
          "forage": 100,
          "p": 0.2,
          "tdn": 55
        }
      },
      "gestation_late_singles_or_lactation_late_singles": {
        "70": {
          "ca": 0.35,
          "concentrate": 15,
          "cp": 10.7,
          "forage": 85,
          "p": 0.23,
          "tdn": 59
        }
      },
      "gestation_late_twins_high_rate": {
        "70": {
          "ca": 0.4,
          "concentrate": 35,
          "cp": 11.3,
          "forage": 65,
          "p": 0.24,
          "tdn": 65
        }
      },
      "lactation_early_singles_or_lactation_late_twins": {
        "70": {
          "ca": 0.32,
          "concentrate": 35,
          "cp": 13.4,
          "forage": 65,
          "p": 0.26,
          "tdn": 65
        }
      },
      "lactation_early_twins": {
        "70": {
          "ca": 0.39,
          "concentrate": 35,
          "cp": 15,
          "forage": 65,
          "p": 0.29,
          "tdn": 65
        }
      },
      "maintenance": {
        "70": {
          "ca": 0.2,
          "concentrate": 0,
          "cp": 9.4,
          "forage": 100,
          "p": 0.2,
          "tdn": 55
        }
      }
    },
    "lambs_finishing": {
      "30": {
        "ca": 0.51,
        "concentrate": 60,
        "cp": 14.7,
        "forage": 40,
        "p": 0.24,
        "tdn": 72
      },
      "40": {
        "ca": 0.42,
        "concentrate": 75,
        "cp": 11.6,
        "forage": 25,
        "p": 0.21,
        "tdn": 76
      },
      "50": {
        "ca": 0.35,
        "concentrate": 80,
        "cp": 10,
        "forage": 20,
        "p": 0.19,
        "tdn": 77
      }
    },
    "replacement_ewe_lambs": {
      "30": {
        "ca": 0.53,
        "concentrate": 35,
        "cp": 12.8,
        "forage": 65,
        "p": 0.22,
        "tdn": 65
      },
      "40": {
        "ca": 0.42,
        "concentrate": 35,
        "cp": 10.2,
        "forage": 65,
        "p": 0.18,
        "tdn": 65
      },
      "50": {
        "ca": 0.31,
        "concentrate": 15,
        "cp": 9.1,
        "forage": 85,
        "p": 0.17,
        "tdn": 59
      },
      "60": {
        "ca": 0.31,
        "concentrate": 15,
        "cp": 9.1,
        "forage": 85,
        "p": 0.17,
        "tdn": 59
      },
      "70": {
        "ca": 0.31,
        "concentrate": 15,
        "cp": 9.1,
        "forage": 85,
        "p": 0.17,
        "tdn": 59
      }
    },
    "replacement_ram_lambs": {
      "40": {
        "ca": 0.43,
        "concentrate": 30,
        "cp": 13.5,
        "forage": 70,
        "p": 0.21,
        "tdn": 63
      },
      "60": {
        "ca": 0.35,
        "concentrate": 30,
        "cp": 11,
        "forage": 70,
        "p": 0.18,
        "tdn": 63
      },
      "80": {
        "ca": 0.3,
        "concentrate": 30,
        "cp": 9.6,
        "forage": 70,
        "p": 0.16,
        "tdn": 63
      },
      "90": {
        "ca": 0.3,
        "concentrate": 30,
        "cp": 9.6,
        "forage": 70,
        "p": 0.16,
        "tdn": 63
      },
      "100": {
        "ca": 0.3,
        "concentrate": 30,
        "cp": 9.6,
        "forage": 70,
        "p": 0.16,
        "tdn": 63
      }
    }
  },
  "requirements": {
    "first_lambs_gestation_early": {
      "40": {
        "ca": 5.5,
        "cp": 156,
        "dm": 1.4,
        "dm_percent": 3.5,
        "p": 3,
        "tdn": 0.83
      },
      "50": {
        "ca": 5.2,
        "cp": 159,
        "dm": 1.5,
        "dm_percent": 3,
        "p": 3.1,
        "tdn": 0.88
      },
      "60": {
        "ca": 5.5,
        "cp": 161,
        "dm": 1.6,
        "dm_percent": 2.7,
        "p": 3.4,
        "tdn": 0.94
      }
    },
    "first_lambs_gestation_late": {
      "40": {
        "ca": 6.4,
        "cp": 187,
        "dm": 1.5,
        "dm_percent": 3.8,
        "p": 3.1,
        "tdn": 0.94
      },
      "50": {
        "ca": 6.3,
        "cp": 189,
        "dm": 1.6,
        "dm_percent": 3.2,
        "p": 3.4,
        "tdn": 1
      },
      "60": {
        "ca": 6.6,
        "cp": 192,
        "dm": 1.7,
        "dm_percent": 2.8,
        "p": 3.8,
        "tdn": 1.07
      }
    },
    "first_lambs_lactation_singles": {
      "40": {
        "ca": 6,
        "cp": 257,
        "dm": 1.7,
        "dm_percent": 4.2,
        "p": 4.3,
        "tdn": 1.12
      },
      "50": {
        "ca": 6.5,
        "cp": 282,
        "dm": 2.1,
        "dm_percent": 4.2,
        "p": 4.7,
        "tdn": 1.39
      },
      "60": {
        "ca": 6.8,
        "cp": 295,
        "dm": 2.3,
        "dm_percent": 3.8,
        "p": 5.1,
        "tdn": 1.52
      }
    },
    "first_lambs_lactation_twins": {
      "40": {
        "ca": 8.4,
        "cp": 306,
        "dm": 2.1,
        "dm_percent": 5.2,
        "p": 5.6,
        "tdn": 1.45
      },
      "50": {
        "ca": 8.7,
        "cp": 321,
        "dm": 2.3,
        "dm_percent": 4.6,
        "p": 6,
        "tdn": 1.59
      },
      "60": {
        "ca": 9,
        "cp": 336,
        "dm": 2.5,
        "dm_percent": 4.2,
        "p": 6.4,
        "tdn": 1.72
      }
    },
    "flushing": {
      "50": {
        "ca": 5.3,
        "cp": 150,
        "dm": 1.6,
        "dm_percent": 3.2,
        "p": 2.6,
        "tdn": 0.94
      },
      "60": {
        "ca": 5.5,
        "cp": 157,
        "dm": 1.7,
        "dm_percent": 2.8,
        "p": 2.9,
        "tdn": 1
      },
      "70": {
        "ca": 5.7,
        "cp": 164,
        "dm": 1.8,
        "dm_percent": 2.6,
        "p": 3.2,
        "tdn": 1.06
      }
    },
    "gestation_early": {
      "50": {
        "ca": 2.9,
        "cp": 112,
        "dm": 1.2,
        "dm_percent": 2.4,
        "p": 2.1,
        "tdn": 0.67
      },
      "60": {
        "ca": 3.2,
        "cp": 121,
        "dm": 1.3,
        "dm_percent": 2.2,
        "p": 2.5,
        "tdn": 0.72
      },
      "70": {
        "ca": 3.5,
        "cp": 130,
        "dm": 1.4,
        "dm_percent": 2,
        "p": 2.9,
        "tdn": 0.77
      }
    },
    "gestation_late_singles": {
      "50": {
        "ca": 5.9,
        "cp": 175,
        "dm": 1.6,
        "dm_percent": 3.2,
        "p": 4.8,
        "tdn": 0.94
      },
      "60": {
        "ca": 6,
        "cp": 184,
        "dm": 1.7,
        "dm_percent": 2.8,
        "p": 5.2,
        "tdn": 1
      },
      "70": {
        "ca": 6.2,
        "cp": 193,
        "dm": 1.8,
        "dm_percent": 2.6,
        "p": 5.6,
        "tdn": 1.06
      }
    },
    "lactation_early_singles": {
      "50": {
        "ca": 8.9,
        "cp": 304,
        "dm": 2.1,
        "dm_percent": 4.2,
        "p": 6.1,
        "tdn": 1.36
      },
      "60": {
        "ca": 9.1,
        "cp": 319,
        "dm": 2.3,
        "dm_percent": 3.8,
        "p": 6.6,
        "tdn": 1.5
      },
      "70": {
        "ca": 9.3,
        "cp": 334,
        "dm": 2.5,
        "dm_percent": 3.6,
        "p": 7,
        "tdn": 1.63
      }
    },
    "lactation_early_twins": {
      "50": {
        "ca": 10.5,
        "cp": 389,
        "dm": 2.4,
        "dm_percent": 4.8,
        "p": 7.3,
        "tdn": 1.56
      },
      "60": {
        "ca": 10.7,
        "cp": 405,
        "dm": 2.6,
        "dm_percent": 4.3,
        "p": 7.7,
        "tdn": 1.69
      },
      "70": {
        "ca": 11,
        "cp": 420,
        "dm": 2.8,
        "dm_percent": 4,
        "p": 8.1,
        "tdn": 1.82
      }
    },
    "lactation_late_singles": {
      "50": {
        "ca": 5.9,
        "cp": 175,
        "dm": 1.6,
        "dm_percent": 3.2,
        "p": 4.8,
        "tdn": 0.94
      },
      "60": {
        "ca": 6,
        "cp": 184,
        "dm": 1.7,
        "dm_percent": 2.8,
        "p": 5.2,
        "tdn": 1
      },
      "70": {
        "ca": 6.2,
        "cp": 193,
        "dm": 1.8,
        "dm_percent": 2.6,
        "p": 5.6,
        "tdn": 1.06
      }
    },
    "lactation_late_twins": {
      "50": {
        "ca": 8.9,
        "cp": 304,
        "dm": 2.1,
        "dm_percent": 4.2,
        "p": 6.1,
        "tdn": 1.36
      },
      "60": {
        "ca": 9.1,
        "cp": 319,
        "dm": 2.3,
        "dm_percent": 3.8,
        "p": 6.6,
        "tdn": 1.5
      },
      "70": {
        "ca": 9.3,
        "cp": 334,
        "dm": 2.5,
        "dm_percent": 3.6,
        "p": 7,
        "tdn": 1.63
      }
    },
    "lambs_early_weaned_moderate": {
      "10": {
        "ca": 4,
        "cp": 127,
        "dm": 0.5,
        "dm_percent": 5,
        "p": 1.9,
        "tdn": 0.4
      },
      "20": {
        "ca": 5.4,
        "cp": 167,
        "dm": 1,
        "dm_percent": 5,
        "p": 2.5,
        "tdn": 0.8
      },
      "30": {
        "ca": 6.7,
        "cp": 191,
        "dm": 1.3,
        "dm_percent": 4.3,
        "p": 3.2,
        "tdn": 1
      },
      "40": {
        "ca": 7.7,
        "cp": 202,
        "dm": 1.5,
        "dm_percent": 3.8,
        "p": 3.9,
        "tdn": 1.16
      },
      "50": {
        "ca": 7,
        "cp": 181,
        "dm": 1.5,
        "dm_percent": 3,
        "p": 3.8,
        "tdn": 1.16
      }
    },
    "lambs_early_weaned_rapid": {
      "10": {
        "ca": 4.9,
        "cp": 157,
        "dm": 0.6,
        "dm_percent": 6,
        "p": 2.2,
        "tdn": 0.48
      },
      "20": {
        "ca": 6.5,
        "cp": 205,
        "dm": 1.2,
        "dm_percent": 6,
        "p": 2.9,
        "tdn": 0.92
      },
      "30": {
        "ca": 7.2,
        "cp": 216,
        "dm": 1.4,
        "dm_percent": 4.7,
        "p": 3.4,
        "tdn": 1.1
      },
      "40": {
        "ca": 8.6,
        "cp": 234,
        "dm": 1.5,
        "dm_percent": 3.8,
        "p": 4.3,
        "tdn": 1.14
      },
      "50": {
        "ca": 9.4,
        "cp": 240,
        "dm": 1.7,
        "dm_percent": 3.4,
        "p": 4.8,
        "tdn": 1.29
      },
      "60": {
        "ca": 8.2,
        "cp": 240,
        "dm": 1.7,
        "dm_percent": 2.8,
        "p": 4.5,
        "tdn": 1.29
      }
    },
    "lambs_finishing": {
      "30": {
        "ca": 6.6,
        "cp": 191,
        "dm": 1.3,
        "dm_percent": 4.3,
        "p": 3.2,
        "tdn": 0.94
      },
      "40": {
        "ca": 6.6,
        "cp": 185,
        "dm": 1.6,
        "dm_percent": 4,
        "p": 3.3,
        "tdn": 1.22
      },
      "50": {
        "ca": 5.6,
        "cp": 160,
        "dm": 1.6,
        "dm_percent": 3.2,
        "p": 3,
        "tdn": 1.23
      }
    },
    "maintenance": {
      "50": {
        "ca": 2,
        "cp": 95,
        "dm": 1,
        "dm_percent": 2,
        "p": 1.8,
        "tdn": 0.55
      },
      "60": {
        "ca": 2.3,
        "cp": 104,
        "dm": 1.1,
        "dm_percent": 1.8,
        "p": 2.1,
        "tdn": 0.61
      },
      "70": {
        "ca": 2.5,
        "cp": 113,
        "dm": 1.2,
        "dm_percent": 1.7,
        "p": 2.4,
        "tdn": 0.66
      }
    },
    "replacement_ewe_lambs": {
      "30": {
        "ca": 6.4,
        "cp": 185,
        "dm": 1.2,
        "dm_percent": 4,
        "p": 2.6,
        "tdn": 0.78
      },
      "40": {
        "ca": 5.9,
        "cp": 176,
        "dm": 1.4,
        "dm_percent": 3.5,
        "p": 2.6,
        "tdn": 0.91
      },
      "50": {
        "ca": 4.8,
        "cp": 136,
        "dm": 1.5,
        "dm_percent": 3,
        "p": 2.4,
        "tdn": 0.88
      }
    },
    "replacement_ram_lambs": {
      "40": {
        "ca": 7.8,
        "cp": 243,
        "dm": 1.8,
        "dm_percent": 4.5,
        "p": 3.7,
        "tdn": 1.1
      },
      "60": {
        "ca": 8.4,
        "cp": 263,
        "dm": 2.4,
        "dm_percent": 4,
        "p": 4.2,
        "tdn": 1.5
      },
      "80": {
        "ca": 8.5,
        "cp": 268,
        "dm": 2.8,
        "dm_percent": 3.5,
        "p": 4.6,
        "tdn": 1.8
      }
    }
  }
};

// src/displayNames.ts
var displayNames = {
  "first_lambs_gestation_early": "First Lambs, Gestation, Early",
  "first_lambs_gestation_late": "First Lambs, Gestation, Late",
  "first_lambs_lactation_singles": "First Lambs, Lactation, Singles",
  "first_lambs_lactation_twins": "First Lambs, Lactation, Twins",
  "flushing": "Flushing",
  "gestation_early": "Gestation, Early",
  "gestation_late_singles": "Gestation, Late, Singles",
  "lactation_early_singles": "Lactation, Early, Singles",
  "lactation_early_twins": "Lactation, Early, Twins",
  "lactation_late_singles": "Lactation, Late, Singles",
  "lactation_late_twins": "Lactation, Late, Twins",
  "lambs_early_weaned_moderate": "Lambs, Early Weaned, Moderate",
  "lambs_early_weaned_rapid": "Lambs, Early Weaned, Rapid",
  "lambs_finishing": "Lambs, Finishing",
  "maintenance": "Maintenance",
  "replacement_ewe_lambs": "Replacement Ewe Lambs",
  "replacement_ram_lambs": "Replacement Ram Lambs"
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
    "dm": "Kg",
    "dm_percent": "% Body Weight",
    "p": "g",
    "tdn": "Kg"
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
  "species": "sheep"
};

// src/manifest.ts
var manifest = {
  "dataVersion": "1.0.0",
  "datasets": [
    {
      "file": "display-names.json",
      "name": "displayNames",
      "records": 17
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
      "file": "requirements.json",
      "name": "requirements",
      "records": 2
    },
    {
      "file": "sheep-unit.json",
      "name": "units",
      "records": 8
    }
  ],
  "displayName": "Sheep",
  "embeddedShared": [
    "shared/feed-units.json",
    "shared/feeds.json",
    "shared/units.json"
  ],
  "generator": "scripts/data",
  "generatorVersion": "1.0.0",
  "packageName": "@vetwo/feed-data-sheep",
  "sourceDir": "data/sheep",
  "speciesId": "sheep"
};

// src/index.ts
var species = "sheep";
export {
  displayNames,
  feedCatalog,
  feedConstraints,
  feedUnits,
  feeds,
  manifest,
  requirements,
  species,
  units
};
//# sourceMappingURL=index.js.map