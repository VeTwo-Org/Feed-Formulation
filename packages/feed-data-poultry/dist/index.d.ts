declare const feeds: {};
type feeds = typeof feeds;

declare const feedConstraints: {
    readonly alfalfa_hay: {};
    readonly animal_tallow_commercial: {};
    readonly barley: {};
    readonly barley_straw: {};
    readonly berseem_green: {};
    readonly berseem_hay: {};
    readonly berseem_straw: {};
    readonly blood_meal_spray_dried: {};
    readonly bone_meal: {};
    readonly brewers_yeast: {};
    readonly broad_bean_hulls: {};
    readonly broad_bean_straw: {};
    readonly calcium_phosphate_dibasic: {};
    readonly calcium_phosphate_dibasic_local: {};
    readonly corn_ears: {};
    readonly corn_gluten_feed20: {};
    readonly corn_gluten_meal40: {};
    readonly corn_gluten_meal60: {};
    readonly corn_oil_refined: {};
    readonly corn_silage: {};
    readonly cotton_seed: {};
    readonly cotton_seed_meal_decorticated_solvent: {};
    readonly cotton_seed_meal_undecorticated_mechanical: {};
    readonly cotton_seed_meal_undecorticated_solvent: {};
    readonly cotton_seed_oil: {};
    readonly dl_methionine99: {};
    readonly dl_methionine_analog86_ca: {};
    readonly fish_meal45: {};
    readonly fish_meal70: {};
    readonly fish_meal_herring: {};
    readonly fish_meal_low_fat65: {};
    readonly l_lysine_hcl98: {};
    readonly lime_stone: {};
    readonly linseed_flaxseed: {};
    readonly linseed_meal_undecorticated_mechanical: {};
    readonly meat_and_bone_meal45_low_fat: {};
    readonly meat_and_bone_meal50: {};
    readonly meat_and_bone_meal55: {};
    readonly meat_meal50_low_fat: {};
    readonly meat_meal55_low_fat: {};
    readonly meat_meal60_low_fat: {};
    readonly millet: {};
    readonly oyster_shell_ground: {};
    readonly peanut: {};
    readonly peanut_kernel_meal_solvent: {};
    readonly poultry_by_product_meal: {};
    readonly poultry_fat: {};
    readonly rice_bran: {};
    readonly rice_husks: {};
    readonly rice_straw: {};
    readonly safflower_seed: {};
    readonly skimmed_milk_powder: {};
    readonly sodium_phosphate_dibasic: {};
    readonly soybean_oil_refined: {};
    readonly soybean_seed: {};
    readonly soybean_solvent_extracted44: {};
    readonly soybean_solvent_extracted48: {};
    readonly sugar_cane_molasses: {};
    readonly sunflower_oil_refined: {};
    readonly sunflower_seed_meal_undecorticated_solvent: {};
    readonly urea: {};
    readonly wheat_bran: {};
    readonly wheat_straw: {};
    readonly whey_powder: {};
    readonly white_corn: {};
    readonly yellow_corn: {};
};
type feedConstraints = typeof feedConstraints;

declare const requirements: {};
type requirements = typeof requirements;

declare const displayNames: {};
type displayNames = typeof displayNames;

declare const units: {
    readonly animal: {
        readonly bodyWeight: "kg";
        readonly dailyIntake: "kg/day";
        readonly dryMatterIntake: "kg DM/day";
        readonly milkYield: "kg/day";
        readonly weightGain: "kg/day";
    };
    readonly economics: {
        readonly dietCost: "currency/day";
        readonly feedPrice: "currency/kg";
    };
    readonly feed: {
        readonly asFed: {
            readonly adf: "%";
            readonly amount: "kg";
            readonly ash: "%";
            readonly availableP: "%";
            readonly ca: "%";
            readonly cf: "%";
            readonly cl: "%";
            readonly co: "mg/kg";
            readonly cp: "%";
            readonly cu: "mg/kg";
            readonly de: "Mcal/kg";
            readonly dm: "%";
            readonly ee: "%";
            readonly fe: "mg/kg";
            readonly i: "mg/kg";
            readonly k: "%";
            readonly lys: "%";
            readonly me: "Kcal/kg";
            readonly metCys: "%";
            readonly methionine: "%";
            readonly mg: "%";
            readonly mn: "mg/kg";
            readonly na: "%";
            readonly ndf: "%";
            readonly nel: "Mcal/kg";
            readonly p: "%";
            readonly s: "%";
            readonly se: "mg/kg";
            readonly starch: "%";
            readonly sugar: "%";
            readonly tdn: "%";
            readonly vitA: "IU/kg";
            readonly vitD: "IU/kg";
            readonly vitE: "IU/kg";
            readonly zn: "mg/kg";
        };
        readonly dryMatterBasis: {
            readonly adf: "%DM";
            readonly ash: "%DM";
            readonly availableP: "%DM";
            readonly ca: "%DM";
            readonly cf: "%DM";
            readonly cl: "%DM";
            readonly co: "mg/kg DM";
            readonly cp: "%DM";
            readonly cu: "mg/kg DM";
            readonly de: "Mcal/kg DM";
            readonly ee: "%DM";
            readonly fe: "mg/kg DM";
            readonly i: "mg/kg DM";
            readonly k: "%DM";
            readonly lys: "%DM";
            readonly me: "Kcal/kg DM";
            readonly metCys: "%DM";
            readonly methionine: "%DM";
            readonly mg: "%DM";
            readonly mn: "mg/kg DM";
            readonly na: "%DM";
            readonly ndf: "%DM";
            readonly nel: "Mcal/kg DM";
            readonly p: "%DM";
            readonly s: "%DM";
            readonly se: "mg/kg DM";
            readonly starch: "%DM";
            readonly sugar: "%DM";
            readonly tdn: "%DM";
            readonly vitA: "IU/kg DM";
            readonly vitD: "IU/kg DM";
            readonly vitE: "IU/kg DM";
            readonly zn: "mg/kg DM";
        };
    };
    readonly feedConstraints: {
        readonly fraction: "%";
        readonly maxFraction: "%";
        readonly maxKg: "kg/day";
        readonly minKg: "kg/day";
        readonly warningFraction: "%";
        readonly warningKg: "kg/day";
    };
    readonly mineralsLimits: {
        readonly max: "g/day";
        readonly min: "g/day";
        readonly tolerance: "%";
    };
    readonly requirements: {
        readonly availableP: "g/day";
        readonly ca: "g/day";
        readonly cl: "g/day";
        readonly co: "mg/day";
        readonly cp: "g/day";
        readonly cu: "mg/day";
        readonly de: "Mcal/day";
        readonly fe: "mg/day";
        readonly i: "mg/day";
        readonly k: "g/day";
        readonly lys: "g/day";
        readonly me: "Kcal/day";
        readonly metCys: "g/day";
        readonly methionine: "g/day";
        readonly mg: "g/day";
        readonly mn: "mg/day";
        readonly na: "g/day";
        readonly nel: "Mcal/day";
        readonly p: "g/day";
        readonly s: "g/day";
        readonly se: "mg/day";
        readonly vitA: "IU/day";
        readonly vitD: "IU/day";
        readonly vitE: "IU/day";
        readonly zn: "mg/day";
    };
    readonly solver: {
        readonly caEquation: "g/day";
        readonly clEquation: "g/day";
        readonly cpEquation: "kg/day";
        readonly deEquation: "Mcal/day";
        readonly decisionVariable: "kg/day";
        readonly kEquation: "g/day";
        readonly mgEquation: "g/day";
        readonly naEquation: "g/day";
        readonly objectiveCost: "currency/day";
        readonly pEquation: "g/day";
        readonly sEquation: "g/day";
        readonly traceMinerals: "mg/day";
    };
};
type units = typeof units;

declare const feedCatalog: {
    readonly feeds: readonly [];
    readonly species: "poultry";
};
type feedCatalog = typeof feedCatalog;

declare const manifest: {
    readonly dataVersion: "1.0.0";
    readonly datasets: readonly [{
        readonly file: "display-names.json";
        readonly name: "displayNames";
        readonly records: 0;
    }, {
        readonly file: "derived:feeds";
        readonly name: "feedCatalog";
        readonly records: 0;
    }, {
        readonly file: "feed-constraints.json";
        readonly name: "feedConstraints";
        readonly records: 66;
    }, {
        readonly file: "feeds.json";
        readonly name: "feeds";
        readonly records: 0;
    }, {
        readonly file: "requirements.json";
        readonly name: "requirements";
        readonly records: 0;
    }, {
        readonly file: "poultry-unit.json";
        readonly name: "units";
        readonly records: 7;
    }];
    readonly displayName: "Poultry";
    readonly embeddedShared: readonly ["shared/units.json"];
    readonly generator: "scripts/data";
    readonly generatorVersion: "1.0.0";
    readonly packageName: "@vetwo/feed-data-poultry";
    readonly sourceDir: "data/poultry";
    readonly speciesId: "poultry";
};
type manifest = typeof manifest;

declare const species: "poultry";
type species = typeof species;

export { displayNames, feedCatalog, feedConstraints, feeds, manifest, requirements, species, units };
