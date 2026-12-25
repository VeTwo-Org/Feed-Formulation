declare const requirements: {
    readonly maintenance_mature_lactating_cows: {
        readonly "400": {
            readonly ca: 16;
            readonly cp: 318;
            readonly me: 12;
            readonly ne_l: 7;
            readonly p: 11;
            readonly tdn: 3;
            readonly vit_a: 30000;
            readonly vit_d: 12000;
        };
        readonly "450": {
            readonly ca: 18;
            readonly cp: 341;
            readonly me: 13;
            readonly ne_l: 8;
            readonly p: 13;
            readonly tdn: 3;
            readonly vit_a: 34000;
            readonly vit_d: 14000;
        };
        readonly "500": {
            readonly ca: 20;
            readonly cp: 364;
            readonly me: 14;
            readonly ne_l: 8;
            readonly p: 14;
            readonly tdn: 4;
            readonly vit_a: 38000;
            readonly vit_d: 15000;
        };
        readonly "550": {
            readonly ca: 22;
            readonly cp: 386;
            readonly me: 15;
            readonly ne_l: 9;
            readonly p: 16;
            readonly tdn: 4;
            readonly vit_a: 42000;
            readonly vit_d: 17000;
        };
        readonly "600": {
            readonly ca: 24;
            readonly cp: 406;
            readonly me: 16;
            readonly ne_l: 10;
            readonly p: 17;
            readonly tdn: 4;
            readonly vit_a: 46000;
            readonly vit_d: 18000;
        };
        readonly "650": {
            readonly ca: 26;
            readonly cp: 428;
            readonly me: 17;
            readonly ne_l: 10;
            readonly p: 19;
            readonly tdn: 5;
            readonly vit_a: 49000;
            readonly vit_d: 20000;
        };
        readonly "700": {
            readonly ca: 28;
            readonly cp: 449;
            readonly me: 18;
            readonly ne_l: 11;
            readonly p: 20;
            readonly tdn: 5;
            readonly vit_a: 53000;
            readonly vit_d: 21000;
        };
        readonly "750": {
            readonly ca: 30;
            readonly cp: 468;
            readonly me: 19;
            readonly ne_l: 11;
            readonly p: 21;
            readonly tdn: 5;
            readonly vit_a: 57000;
            readonly vit_d: 23000;
        };
        readonly "800": {
            readonly ca: 32;
            readonly cp: 486;
            readonly me: 20;
            readonly ne_l: 12;
            readonly p: 23;
            readonly tdn: 5;
            readonly vit_a: 61000;
            readonly vit_d: 24000;
        };
    };
    readonly maintenance_plus_last_2_months_gestation: {
        readonly "400": {
            readonly ca: 26;
            readonly cp: 890;
            readonly me: 15;
            readonly ne_l: 9;
            readonly p: 16;
            readonly tdn: 4;
            readonly vit_a: 30000;
            readonly vit_d: 12000;
        };
        readonly "450": {
            readonly ca: 30;
            readonly cp: 973;
            readonly me: 17;
            readonly ne_l: 10;
            readonly p: 18;
            readonly tdn: 5;
            readonly vit_a: 34000;
            readonly vit_d: 14000;
        };
        readonly "500": {
            readonly ca: 33;
            readonly cp: 1053;
            readonly me: 18;
            readonly ne_l: 11;
            readonly p: 20;
            readonly tdn: 5;
            readonly vit_a: 38000;
            readonly vit_d: 15000;
        };
        readonly "550": {
            readonly ca: 36;
            readonly cp: 1131;
            readonly me: 19;
            readonly ne_l: 12;
            readonly p: 22;
            readonly tdn: 5;
            readonly vit_a: 42000;
            readonly vit_d: 17000;
        };
        readonly "600": {
            readonly ca: 39;
            readonly cp: 1207;
            readonly me: 21;
            readonly ne_l: 13;
            readonly p: 24;
            readonly tdn: 6;
            readonly vit_a: 46000;
            readonly vit_d: 18000;
        };
        readonly "650": {
            readonly ca: 43;
            readonly cp: 1281;
            readonly me: 22;
            readonly ne_l: 13;
            readonly p: 26;
            readonly tdn: 6;
            readonly vit_a: 49000;
            readonly vit_d: 20000;
        };
        readonly "700": {
            readonly ca: 46;
            readonly cp: 1355;
            readonly me: 23;
            readonly ne_l: 14;
            readonly p: 28;
            readonly tdn: 6;
            readonly vit_a: 53000;
            readonly vit_d: 21000;
        };
        readonly "750": {
            readonly ca: 49;
            readonly cp: 1427;
            readonly me: 24;
            readonly ne_l: 15;
            readonly p: 30;
            readonly tdn: 7;
            readonly vit_a: 57000;
            readonly vit_d: 23000;
        };
        readonly "800": {
            readonly ca: 53;
            readonly cp: 1497;
            readonly me: 26;
            readonly ne_l: 16;
            readonly p: 32;
            readonly tdn: 7;
            readonly vit_a: 61000;
            readonly vit_d: 24000;
        };
    };
};
type requirements = typeof requirements;

declare const displayNames: {
    readonly maintenance_mature_lactating_cows: "Maintenance, Mature Lactating Cows";
    readonly maintenance_plus_last_2_months_gestation: "Maintenance (Late Gestation)";
};
type displayNames = typeof displayNames;

declare const milkProduction: {
    readonly "3.0_fat": {
        readonly ca: 3;
        readonly cp: 78;
        readonly me: 1;
        readonly ne_l: 1;
        readonly p: 2;
        readonly tdn: 0;
    };
    readonly "3.5_fat": {
        readonly ca: 3;
        readonly cp: 84;
        readonly me: 1;
        readonly ne_l: 1;
        readonly p: 2;
        readonly tdn: 0;
    };
    readonly "4.0_fat": {
        readonly ca: 3;
        readonly cp: 90;
        readonly me: 1;
        readonly ne_l: 1;
        readonly p: 2;
        readonly tdn: 0;
    };
    readonly "4.5_fat": {
        readonly ca: 3;
        readonly cp: 96;
        readonly me: 1;
        readonly ne_l: 1;
        readonly p: 2;
        readonly tdn: 0;
    };
    readonly "5.0_fat": {
        readonly ca: 4;
        readonly cp: 101;
        readonly me: 1;
        readonly ne_l: 1;
        readonly p: 2;
        readonly tdn: 0;
    };
    readonly "5.5_fat": {
        readonly ca: 4;
        readonly cp: 107;
        readonly me: 1;
        readonly ne_l: 1;
        readonly p: 2;
        readonly tdn: 0;
    };
};
type milkProduction = typeof milkProduction;

declare const lactation: {
    readonly weight_gain: {
        readonly cp: 320;
        readonly me: 9;
        readonly ne_l: 5;
        readonly tdn: 2;
    };
    readonly weight_loss: {
        readonly cp: -320;
        readonly me: -8;
        readonly ne_l: -5;
        readonly tdn: -2;
    };
};
type lactation = typeof lactation;

declare const dryMatterIntake: {
    readonly data: {
        readonly "10_fcm": {
            readonly "400": 3;
            readonly "500": 2;
            readonly "600": 2;
            readonly "700": 2;
            readonly "800": 2;
        };
        readonly "15_fcm": {
            readonly "400": 3;
            readonly "500": 3;
            readonly "600": 3;
            readonly "700": 2;
            readonly "800": 2;
        };
        readonly "20_fcm": {
            readonly "400": 4;
            readonly "500": 3;
            readonly "600": 3;
            readonly "700": 3;
            readonly "800": 2;
        };
        readonly "25_fcm": {
            readonly "400": 4;
            readonly "500": 4;
            readonly "600": 3;
            readonly "700": 3;
            readonly "800": 3;
        };
        readonly "30_fcm": {
            readonly "400": 4;
            readonly "500": 4;
            readonly "600": 4;
            readonly "700": 3;
            readonly "800": 3;
        };
        readonly "35_fcm": {
            readonly "400": 5;
            readonly "500": 4;
            readonly "600": 4;
            readonly "700": 3;
            readonly "800": 3;
        };
        readonly "40_fcm": {
            readonly "400": 6;
            readonly "500": 5;
            readonly "600": 4;
            readonly "700": 4;
            readonly "800": 3;
        };
        readonly "45_fcm": {
            readonly "400": 0;
            readonly "500": 5;
            readonly "600": 4;
            readonly "700": 4;
            readonly "800": 4;
        };
        readonly "50_fcm": {
            readonly "400": 0;
            readonly "500": 5;
            readonly "600": 5;
            readonly "700": 4;
            readonly "800": 4;
        };
        readonly "55_fcm": {
            readonly "400": 0;
            readonly "500": 0;
            readonly "600": 5;
            readonly "700": 4;
            readonly "800": 4;
        };
        readonly "60_fcm": {
            readonly "400": 0;
            readonly "500": 0;
            readonly "600": 5;
            readonly "700": 5;
            readonly "800": 4;
        };
    };
};
type dryMatterIntake = typeof dryMatterIntake;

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

declare const units: {
    readonly animal: {
        readonly bodyWeight: "kg";
        readonly dailyIntake: "kg/day";
        readonly dryMatterIntake: "kg DM/day";
        readonly milkYield: "kg/day";
        readonly weightGain: "kg/day";
    };
    readonly dryMatterIntake: {
        readonly units: "% BW";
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
    readonly requirementsUnits: {
        readonly ca: "g";
        readonly cp: "g";
        readonly me: "Mcal";
        readonly ne_l: "Mcal";
        readonly p: "g";
        readonly tdn: "Kg";
        readonly vit_a: "UI";
        readonly vit_d: "UI";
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

declare const feeds: {
    readonly alfalfa_hay: {
        readonly ash: 8;
        readonly ca: 1.3;
        readonly cf: 25;
        readonly cp: 15.5;
        readonly displayName: "Alfalfa Hay";
        readonly dm: 90;
        readonly ee: 2;
        readonly lysine: 0.78;
        readonly metCys: 0.37;
        readonly methionine: 0.2;
        readonly nel: 1.07;
        readonly pAvailable: 0;
        readonly pTotal: 0.23;
        readonly poultryMe: 0;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 49;
        readonly type: "roughage";
    };
    readonly animal_tallow_commercial: {
        readonly ash: 0;
        readonly ca: 0;
        readonly cf: 0;
        readonly cp: 0;
        readonly displayName: "Animal Tallow, Commercial";
        readonly dm: 0;
        readonly ee: 0;
        readonly lysine: 0;
        readonly metCys: 0;
        readonly methionine: 0;
        readonly nel: 0;
        readonly pAvailable: 0;
        readonly pTotal: 0;
        readonly poultryMe: 8080;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 0;
        readonly type: "energy";
    };
    readonly barley: {
        readonly ash: 2.7;
        readonly ca: 0.06;
        readonly cf: 6.3;
        readonly cp: 9.6;
        readonly displayName: "Barley";
        readonly dm: 89;
        readonly ee: 2;
        readonly lysine: 0.35;
        readonly metCys: 0.36;
        readonly methionine: 0.16;
        readonly nel: 1.81;
        readonly pAvailable: 0.17;
        readonly pTotal: 0.35;
        readonly poultryMe: 2600;
        readonly rabbitDe: 3000;
        readonly ruminantTdn: 75;
        readonly type: "energy";
    };
    readonly barley_straw: {
        readonly ash: 7;
        readonly ca: 0.33;
        readonly cf: 40;
        readonly cp: 4;
        readonly displayName: "Barley Straw";
        readonly dm: 90;
        readonly ee: 1.6;
        readonly lysine: 0;
        readonly metCys: 0;
        readonly methionine: 0;
        readonly nel: 0.91;
        readonly pAvailable: 0;
        readonly pTotal: 0.08;
        readonly poultryMe: 0;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 43;
        readonly type: "roughage";
    };
    readonly berseem_green: {
        readonly ash: 2.3;
        readonly ca: 0.57;
        readonly cf: 3.7;
        readonly cp: 2.7;
        readonly displayName: "Berseem Green";
        readonly dm: 16;
        readonly ee: 0.6;
        readonly lysine: 0;
        readonly metCys: 0;
        readonly methionine: 0;
        readonly nel: 0.22;
        readonly pAvailable: 0;
        readonly pTotal: 0.05;
        readonly poultryMe: 0;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 10;
        readonly type: "roughage";
    };
    readonly berseem_hay: {
        readonly ash: 11.6;
        readonly ca: 2.28;
        readonly cf: 21.9;
        readonly cp: 13.7;
        readonly displayName: "Berseem Hay";
        readonly dm: 90;
        readonly ee: 2.2;
        readonly lysine: 0;
        readonly metCys: 0;
        readonly methionine: 0;
        readonly nel: 1.19;
        readonly pAvailable: 0;
        readonly pTotal: 0.26;
        readonly poultryMe: 0;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 52;
        readonly type: "roughage";
    };
    readonly berseem_straw: {
        readonly ash: 0;
        readonly ca: 0;
        readonly cf: 39;
        readonly cp: 6;
        readonly displayName: "Berseem Straw";
        readonly dm: 90;
        readonly ee: 0.8;
        readonly lysine: 0;
        readonly metCys: 0;
        readonly methionine: 0;
        readonly nel: 0.94;
        readonly pAvailable: 0;
        readonly pTotal: 0;
        readonly poultryMe: 0;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 40;
        readonly type: "roughage";
    };
    readonly blood_meal_spray_dried: {
        readonly ash: 5.7;
        readonly ca: 0.3;
        readonly cf: 1;
        readonly cp: 85.6;
        readonly displayName: "Blood Meal, Spray Dried";
        readonly dm: 93;
        readonly ee: 1.5;
        readonly lysine: 8;
        readonly metCys: 1.9;
        readonly methionine: 1;
        readonly nel: 0;
        readonly pAvailable: 0.18;
        readonly pTotal: 0.2;
        readonly poultryMe: 2700;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 85;
        readonly type: "protein";
    };
    readonly bone_meal: {
        readonly ash: 75;
        readonly ca: 27.5;
        readonly cf: 0;
        readonly cp: 7;
        readonly displayName: "Bone Meal";
        readonly dm: 93;
        readonly ee: 1.5;
        readonly lysine: 0;
        readonly metCys: 0;
        readonly methionine: 0;
        readonly nel: 0;
        readonly pAvailable: 12;
        readonly pTotal: 13;
        readonly poultryMe: 400;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 0;
        readonly type: "mineral_phosphorus";
    };
    readonly brewers_yeast: {
        readonly ash: 7;
        readonly ca: 0.15;
        readonly cf: 2.7;
        readonly cp: 46;
        readonly displayName: "Brewers Yeast";
        readonly dm: 93;
        readonly ee: 1.5;
        readonly lysine: 3.3;
        readonly metCys: 1.2;
        readonly methionine: 0.7;
        readonly nel: 1.69;
        readonly pAvailable: 0.91;
        readonly pTotal: 1.4;
        readonly poultryMe: 2200;
        readonly rabbitDe: 2990;
        readonly ruminantTdn: 73;
        readonly type: "protein";
    };
    readonly broad_bean_hulls: {
        readonly ash: 5.2;
        readonly ca: 0.58;
        readonly cf: 33;
        readonly cp: 6;
        readonly displayName: "Broad Bean Hulls";
        readonly dm: 90;
        readonly ee: 1.5;
        readonly lysine: 0;
        readonly metCys: 0;
        readonly methionine: 0;
        readonly nel: 0;
        readonly pAvailable: 0;
        readonly pTotal: 0.14;
        readonly poultryMe: 0;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 56;
        readonly type: "roughage";
    };
    readonly broad_bean_straw: {
        readonly ash: 12;
        readonly ca: 1.37;
        readonly cf: 40;
        readonly cp: 5.5;
        readonly displayName: "Broad Bean Straw";
        readonly dm: 90;
        readonly ee: 1;
        readonly lysine: 0;
        readonly metCys: 0;
        readonly methionine: 0;
        readonly nel: 0.93;
        readonly pAvailable: 0;
        readonly pTotal: 0.12;
        readonly poultryMe: 0;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 45;
        readonly type: "roughage";
    };
    readonly calcium_phosphate_dibasic: {
        readonly ash: 0;
        readonly ca: 22;
        readonly cf: 0;
        readonly cp: 0;
        readonly displayName: "Calcium Phosphate, Dibasic";
        readonly dm: 97;
        readonly ee: 0;
        readonly lysine: 0;
        readonly metCys: 0;
        readonly methionine: 0;
        readonly nel: 0;
        readonly pAvailable: 18.7;
        readonly pTotal: 18.7;
        readonly poultryMe: 0;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 0;
        readonly type: "mineral_phosphorus";
    };
    readonly calcium_phosphate_dibasic_local: {
        readonly ash: 0;
        readonly ca: 24;
        readonly cf: 0;
        readonly cp: 0;
        readonly displayName: "Calcium Phosphate, Dibasic, Local";
        readonly dm: 97;
        readonly ee: 0;
        readonly lysine: 0;
        readonly metCys: 0;
        readonly methionine: 0;
        readonly nel: 0;
        readonly pAvailable: 18;
        readonly pTotal: 18;
        readonly poultryMe: 0;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 0;
        readonly type: "mineral_phosphorus";
    };
    readonly corn_ears: {
        readonly ash: 1.6;
        readonly ca: 0.08;
        readonly cf: 8;
        readonly cp: 8.3;
        readonly displayName: "Corn Ears";
        readonly dm: 87;
        readonly ee: 3.5;
        readonly lysine: 0.17;
        readonly metCys: 0.26;
        readonly methionine: 0.14;
        readonly nel: 1.68;
        readonly pAvailable: 0.08;
        readonly pTotal: 0.27;
        readonly poultryMe: 2730;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 72;
        readonly type: "energy";
    };
    readonly corn_gluten_feed20: {
        readonly ash: 4.6;
        readonly ca: 0.2;
        readonly cf: 7.9;
        readonly cp: 20.2;
        readonly displayName: "Corn Gluten Feed 20%";
        readonly dm: 88;
        readonly ee: 2.6;
        readonly lysine: 0.6;
        readonly metCys: 1;
        readonly methionine: 0.4;
        readonly nel: 1.72;
        readonly pAvailable: 0.25;
        readonly pTotal: 0.75;
        readonly poultryMe: 1730;
        readonly rabbitDe: 2770;
        readonly ruminantTdn: 72;
        readonly type: "protein";
    };
    readonly corn_gluten_meal40: {
        readonly ash: 3.1;
        readonly ca: 0.15;
        readonly cf: 4.4;
        readonly cp: 42.7;
        readonly displayName: "Corn Gluten Meal 40%";
        readonly dm: 88;
        readonly ee: 2.2;
        readonly lysine: 0.8;
        readonly metCys: 1.7;
        readonly methionine: 1;
        readonly nel: 1.9;
        readonly pAvailable: 0.12;
        readonly pTotal: 0.45;
        readonly poultryMe: 2990;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 78;
        readonly type: "protein";
    };
    readonly corn_gluten_meal60: {
        readonly ash: 1.6;
        readonly ca: 0.07;
        readonly cf: 2;
        readonly cp: 62;
        readonly displayName: "Corn Gluten Meal 60%";
        readonly dm: 90;
        readonly ee: 2.2;
        readonly lysine: 1;
        readonly metCys: 2.8;
        readonly methionine: 1.7;
        readonly nel: 1.9;
        readonly pAvailable: 0.19;
        readonly pTotal: 0.48;
        readonly poultryMe: 3690;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 81;
        readonly type: "protein";
    };
    readonly corn_oil_refined: {
        readonly ash: 0;
        readonly ca: 0;
        readonly cf: 0;
        readonly cp: 0;
        readonly displayName: "Corn Oil, Refined";
        readonly dm: 0;
        readonly ee: 0;
        readonly lysine: 0;
        readonly metCys: 0;
        readonly methionine: 0;
        readonly nel: 0;
        readonly pAvailable: 0;
        readonly pTotal: 0;
        readonly poultryMe: 9640;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 0;
        readonly type: "energy";
    };
    readonly corn_silage: {
        readonly ash: 1.5;
        readonly ca: 0;
        readonly cf: 6.6;
        readonly cp: 2.2;
        readonly displayName: "Corn Silage";
        readonly dm: 30;
        readonly ee: 0.8;
        readonly lysine: 0;
        readonly metCys: 0;
        readonly methionine: 0;
        readonly nel: 0.37;
        readonly pAvailable: 0;
        readonly pTotal: 0;
        readonly poultryMe: 0;
        readonly rabbitDe: 0.75;
        readonly ruminantTdn: 18;
        readonly type: "roughage";
    };
    readonly cotton_seed: {
        readonly ash: 4.4;
        readonly ca: 0.14;
        readonly cf: 19.1;
        readonly cp: 22;
        readonly displayName: "Cotton Seed";
        readonly dm: 92;
        readonly ee: 21;
        readonly lysine: 1.28;
        readonly metCys: 1.01;
        readonly methionine: 0.47;
        readonly nel: 2.01;
        readonly pAvailable: 0.2;
        readonly pTotal: 0.68;
        readonly poultryMe: 2390;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 88;
        readonly type: "protein";
    };
    readonly cotton_seed_meal_decorticated_solvent: {
        readonly ash: 6.4;
        readonly ca: 0.2;
        readonly cf: 14;
        readonly cp: 41;
        readonly displayName: "Cotton Seed Meal, Decorticated, Solvent Extraction";
        readonly dm: 91;
        readonly ee: 1.5;
        readonly lysine: 1.6;
        readonly metCys: 1.2;
        readonly methionine: 0.55;
        readonly nel: 1.67;
        readonly pAvailable: 0.29;
        readonly pTotal: 1;
        readonly poultryMe: 2160;
        readonly rabbitDe: 2790;
        readonly ruminantTdn: 72;
        readonly type: "protein";
    };
    readonly cotton_seed_meal_undecorticated_mechanical: {
        readonly ash: 6;
        readonly ca: 0.3;
        readonly cf: 23;
        readonly cp: 24;
        readonly displayName: "Cotton Seed Meal, Undecorticated, Mechanical Extraction";
        readonly dm: 92;
        readonly ee: 6;
        readonly lysine: 0.95;
        readonly metCys: 0.85;
        readonly methionine: 0.4;
        readonly nel: 1.61;
        readonly pAvailable: 0.25;
        readonly pTotal: 0.85;
        readonly poultryMe: 1500;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 61;
        readonly type: "protein";
    };
    readonly cotton_seed_meal_undecorticated_solvent: {
        readonly ash: 5;
        readonly ca: 0.27;
        readonly cf: 24;
        readonly cp: 26;
        readonly displayName: "Cotton Seed Meal, Undecorticated, Solvent Extraction";
        readonly dm: 90;
        readonly ee: 1.5;
        readonly lysine: 1;
        readonly metCys: 0.59;
        readonly methionine: 0.26;
        readonly nel: 1.61;
        readonly pAvailable: 0.18;
        readonly pTotal: 0.76;
        readonly poultryMe: 1200;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 60;
        readonly type: "protein";
    };
    readonly cotton_seed_oil: {
        readonly ash: 0;
        readonly ca: 0;
        readonly cf: 0;
        readonly cp: 0;
        readonly displayName: "Cotton Seed Oil";
        readonly dm: 0;
        readonly ee: 0;
        readonly lysine: 0;
        readonly metCys: 0;
        readonly methionine: 0;
        readonly nel: 0;
        readonly pAvailable: 0;
        readonly pTotal: 0;
        readonly poultryMe: 8700;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 0;
        readonly type: "energy";
    };
    readonly dl_methionine99: {
        readonly ash: 0;
        readonly ca: 0;
        readonly cf: 0;
        readonly cp: 57.5;
        readonly displayName: "DL-Methionine 99%";
        readonly dm: 0;
        readonly ee: 0;
        readonly lysine: 0;
        readonly metCys: 98;
        readonly methionine: 98;
        readonly nel: 0;
        readonly pAvailable: 0;
        readonly pTotal: 0;
        readonly poultryMe: 3645;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 0;
        readonly type: "amino_acid";
    };
    readonly dl_methionine_analog86_ca: {
        readonly ash: 0;
        readonly ca: 0;
        readonly cf: 0;
        readonly cp: 0;
        readonly displayName: "DL-Methionine Analog 86% Ca";
        readonly dm: 0;
        readonly ee: 0;
        readonly lysine: 0;
        readonly metCys: 70;
        readonly methionine: 70;
        readonly nel: 0;
        readonly pAvailable: 0;
        readonly pTotal: 0;
        readonly poultryMe: 2771;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 0;
        readonly type: "amino_acid";
    };
    readonly fish_meal45: {
        readonly ash: 35;
        readonly ca: 12.5;
        readonly cf: 2;
        readonly cp: 45;
        readonly displayName: "Fish Meal 45%";
        readonly dm: 90;
        readonly ee: 10;
        readonly lysine: 2.43;
        readonly metCys: 1.37;
        readonly methionine: 0.95;
        readonly nel: 1.5;
        readonly pAvailable: 4.86;
        readonly pTotal: 5.4;
        readonly poultryMe: 2300;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 0;
        readonly type: "protein";
    };
    readonly fish_meal70: {
        readonly ash: 13;
        readonly ca: 3.5;
        readonly cf: 1;
        readonly cp: 70;
        readonly displayName: "Fish Meal 70%";
        readonly dm: 92;
        readonly ee: 8;
        readonly lysine: 5;
        readonly metCys: 2.66;
        readonly methionine: 2;
        readonly nel: 0;
        readonly pAvailable: 2.34;
        readonly pTotal: 2.6;
        readonly poultryMe: 3200;
        readonly rabbitDe: 4280;
        readonly ruminantTdn: 74;
        readonly type: "protein";
    };
    readonly fish_meal_herring: {
        readonly ash: 12;
        readonly ca: 2.5;
        readonly cf: 0.6;
        readonly cp: 72;
        readonly displayName: "Fish Meal, Herring";
        readonly dm: 92;
        readonly ee: 10;
        readonly lysine: 5.7;
        readonly metCys: 2.85;
        readonly methionine: 2.2;
        readonly nel: 0;
        readonly pAvailable: 1.62;
        readonly pTotal: 1.8;
        readonly poultryMe: 3200;
        readonly rabbitDe: 4300;
        readonly ruminantTdn: 76;
        readonly type: "protein";
    };
    readonly fish_meal_low_fat65: {
        readonly ash: 18.5;
        readonly ca: 5.5;
        readonly cf: 8;
        readonly cp: 65;
        readonly displayName: "Fish Meal, Low Fat 65%";
        readonly dm: 92;
        readonly ee: 5.5;
        readonly lysine: 5;
        readonly metCys: 2.4;
        readonly methionine: 1.85;
        readonly nel: 1.65;
        readonly pAvailable: 2.7;
        readonly pTotal: 3;
        readonly poultryMe: 2950;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 70;
        readonly type: "protein";
    };
    readonly l_lysine_hcl98: {
        readonly ash: 0;
        readonly ca: 0;
        readonly cf: 0;
        readonly cp: 94.2;
        readonly displayName: "L-Lysine HCl 98%";
        readonly dm: 0;
        readonly ee: 0;
        readonly lysine: 78.4;
        readonly metCys: 0;
        readonly methionine: 0;
        readonly nel: 0;
        readonly pAvailable: 0;
        readonly pTotal: 0;
        readonly poultryMe: 3606;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 0;
        readonly type: "amino_acid";
    };
    readonly lime_stone: {
        readonly ash: 0;
        readonly ca: 37;
        readonly cf: 0;
        readonly cp: 0;
        readonly displayName: "Lime Stone";
        readonly dm: 94;
        readonly ee: 0;
        readonly lysine: 0;
        readonly metCys: 0;
        readonly methionine: 0;
        readonly nel: 0;
        readonly pAvailable: 0;
        readonly pTotal: 0;
        readonly poultryMe: 0;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 0;
        readonly type: "mineral_calcium";
    };
    readonly linseed_flaxseed: {
        readonly ash: 5;
        readonly ca: 0.25;
        readonly cf: 7;
        readonly cp: 22;
        readonly displayName: "Linseed / Flaxseed";
        readonly dm: 91;
        readonly ee: 34;
        readonly lysine: 0.92;
        readonly metCys: 0.77;
        readonly methionine: 0.35;
        readonly nel: 1.19;
        readonly pAvailable: 0.11;
        readonly pTotal: 0.5;
        readonly poultryMe: 4350;
        readonly rabbitDe: 4560;
        readonly ruminantTdn: 107;
        readonly type: "protein";
    };
    readonly linseed_meal_undecorticated_mechanical: {
        readonly ash: 6;
        readonly ca: 0.4;
        readonly cf: 9;
        readonly cp: 34;
        readonly displayName: "Linseed Meal, Undecorticated, Mechanical Extraction";
        readonly dm: 90;
        readonly ee: 5;
        readonly lysine: 1.15;
        readonly metCys: 1.2;
        readonly methionine: 0.6;
        readonly nel: 1.55;
        readonly pAvailable: 0.1;
        readonly pTotal: 0.8;
        readonly poultryMe: 1600;
        readonly rabbitDe: 3250;
        readonly ruminantTdn: 75;
        readonly type: "protein";
    };
    readonly meat_and_bone_meal45_low_fat: {
        readonly ash: 41.1;
        readonly ca: 12.9;
        readonly cf: 1;
        readonly cp: 42.7;
        readonly displayName: "Meat and Bone Meal 45%, Low Fat";
        readonly dm: 93;
        readonly ee: 7.4;
        readonly lysine: 2.11;
        readonly metCys: 0.91;
        readonly methionine: 0.53;
        readonly nel: 1.52;
        readonly pAvailable: 5.49;
        readonly pTotal: 6.1;
        readonly poultryMe: 1820;
        readonly rabbitDe: 2670;
        readonly ruminantTdn: 60;
        readonly type: "protein";
    };
    readonly meat_and_bone_meal50: {
        readonly ash: 29.5;
        readonly ca: 10.3;
        readonly cf: 2;
        readonly cp: 50;
        readonly displayName: "Meat and Bone Meal 50%";
        readonly dm: 93;
        readonly ee: 11;
        readonly lysine: 2.6;
        readonly metCys: 1.15;
        readonly methionine: 0.69;
        readonly nel: 1.52;
        readonly pAvailable: 4.59;
        readonly pTotal: 5.1;
        readonly poultryMe: 2100;
        readonly rabbitDe: 3200;
        readonly ruminantTdn: 67;
        readonly type: "protein";
    };
    readonly meat_and_bone_meal55: {
        readonly ash: 20.5;
        readonly ca: 7;
        readonly cf: 2;
        readonly cp: 55;
        readonly displayName: "Meat and Bone Meal 55%";
        readonly dm: 93;
        readonly ee: 9.3;
        readonly lysine: 3.2;
        readonly metCys: 1.1;
        readonly methionine: 7;
        readonly nel: 1.52;
        readonly pAvailable: 3.5;
        readonly pTotal: 3.9;
        readonly poultryMe: 2500;
        readonly rabbitDe: 3000;
        readonly ruminantTdn: 66;
        readonly type: "protein";
    };
    readonly meat_meal50_low_fat: {
        readonly ash: 32.6;
        readonly ca: 10.2;
        readonly cf: 1;
        readonly cp: 50;
        readonly displayName: "Meat Meal 50%, Low Fat";
        readonly dm: 93;
        readonly ee: 5;
        readonly lysine: 2.8;
        readonly metCys: 1.2;
        readonly methionine: 0.7;
        readonly nel: 1.53;
        readonly pAvailable: 4.37;
        readonly pTotal: 4.85;
        readonly poultryMe: 2100;
        readonly rabbitDe: 2720;
        readonly ruminantTdn: 61;
        readonly type: "protein";
    };
    readonly meat_meal55_low_fat: {
        readonly ash: 28.8;
        readonly ca: 9;
        readonly cf: 0.5;
        readonly cp: 56;
        readonly displayName: "Meat Meal 55%, Low Fat";
        readonly dm: 93;
        readonly ee: 5;
        readonly lysine: 2.95;
        readonly metCys: 1.29;
        readonly methionine: 0.77;
        readonly nel: 1.53;
        readonly pAvailable: 3.87;
        readonly pTotal: 4.3;
        readonly poultryMe: 2300;
        readonly rabbitDe: 2700;
        readonly ruminantTdn: 62;
        readonly type: "protein";
    };
    readonly meat_meal60_low_fat: {
        readonly ash: 22.5;
        readonly ca: 7;
        readonly cf: 1;
        readonly cp: 60;
        readonly displayName: "Meat Meal 60%, Low Fat";
        readonly dm: 93;
        readonly ee: 4;
        readonly lysine: 3.45;
        readonly metCys: 1.39;
        readonly methionine: 0.85;
        readonly nel: 1.53;
        readonly pAvailable: 3.06;
        readonly pTotal: 3.4;
        readonly poultryMe: 2500;
        readonly rabbitDe: 2800;
        readonly ruminantTdn: 66;
        readonly type: "protein";
    };
    readonly millet: {
        readonly ash: 3.2;
        readonly ca: 0.03;
        readonly cf: 7;
        readonly cp: 11.6;
        readonly displayName: "Millet";
        readonly dm: 88;
        readonly ee: 3.6;
        readonly lysine: 0.25;
        readonly metCys: 0.5;
        readonly methionine: 0.3;
        readonly nel: 1.6;
        readonly pAvailable: 0.11;
        readonly pTotal: 0.3;
        readonly poultryMe: 2900;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 74;
        readonly type: "energy";
    };
    readonly oyster_shell_ground: {
        readonly ash: 0;
        readonly ca: 38;
        readonly cf: 0;
        readonly cp: 0;
        readonly displayName: "Oyster Shell, Ground";
        readonly dm: 96;
        readonly ee: 0;
        readonly lysine: 0;
        readonly metCys: 0;
        readonly methionine: 0;
        readonly nel: 0;
        readonly pAvailable: 0;
        readonly pTotal: 0;
        readonly poultryMe: 0;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 0;
        readonly type: "mineral_calcium";
    };
    readonly peanut: {
        readonly ash: 2.8;
        readonly ca: 0.15;
        readonly cf: 17.4;
        readonly cp: 25;
        readonly displayName: "Peanut";
        readonly dm: 94.2;
        readonly ee: 35;
        readonly lysine: 0;
        readonly metCys: 0;
        readonly methionine: 0;
        readonly nel: 1.51;
        readonly pAvailable: 0.1;
        readonly pTotal: 0.4;
        readonly poultryMe: 3950;
        readonly rabbitDe: 5770;
        readonly ruminantTdn: 103;
        readonly type: "protein";
    };
    readonly peanut_kernel_meal_solvent: {
        readonly ash: 5.9;
        readonly ca: 0.14;
        readonly cf: 5.2;
        readonly cp: 54;
        readonly displayName: "Peanut Kernel Meal, Solvent Extraction";
        readonly dm: 91;
        readonly ee: 1.3;
        readonly lysine: 1.79;
        readonly metCys: 1.3;
        readonly methionine: 0.6;
        readonly nel: 1.63;
        readonly pAvailable: 0.3;
        readonly pTotal: 0.6;
        readonly poultryMe: 2710;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 71;
        readonly type: "protein";
    };
    readonly poultry_by_product_meal: {
        readonly ash: 16;
        readonly ca: 3.5;
        readonly cf: 2;
        readonly cp: 58;
        readonly displayName: "Poultry By-Product Meal";
        readonly dm: 93;
        readonly ee: 14;
        readonly lysine: 3;
        readonly metCys: 2.1;
        readonly methionine: 1.1;
        readonly nel: 1.68;
        readonly pAvailable: 1.62;
        readonly pTotal: 1.8;
        readonly poultryMe: 2900;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 74;
        readonly type: "protein";
    };
    readonly poultry_fat: {
        readonly ash: 0;
        readonly ca: 0;
        readonly cf: 0;
        readonly cp: 0;
        readonly displayName: "Poultry Fat";
        readonly dm: 0;
        readonly ee: 0;
        readonly lysine: 0;
        readonly metCys: 0;
        readonly methionine: 0;
        readonly nel: 0;
        readonly pAvailable: 0;
        readonly pTotal: 0;
        readonly poultryMe: 8080;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 0;
        readonly type: "energy";
    };
    readonly rice_bran: {
        readonly ash: 11.6;
        readonly ca: 0.07;
        readonly cf: 11.6;
        readonly cp: 12.7;
        readonly displayName: "Rice Bran";
        readonly dm: 91;
        readonly ee: 13.7;
        readonly lysine: 0.49;
        readonly metCys: 0.33;
        readonly methionine: 0.23;
        readonly nel: 1.41;
        readonly pAvailable: 0.21;
        readonly pTotal: 1.54;
        readonly poultryMe: 2110;
        readonly rabbitDe: 2350;
        readonly ruminantTdn: 65;
        readonly type: "energy";
    };
    readonly rice_husks: {
        readonly ash: 18.9;
        readonly ca: 0.1;
        readonly cf: 39.4;
        readonly cp: 3;
        readonly displayName: "Rice Husks";
        readonly dm: 92;
        readonly ee: 7;
        readonly lysine: 0;
        readonly metCys: 0;
        readonly methionine: 0;
        readonly nel: 0;
        readonly pAvailable: 0;
        readonly pTotal: 0.08;
        readonly poultryMe: 0;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 11;
        readonly type: "roughage";
    };
    readonly rice_straw: {
        readonly ash: 16;
        readonly ca: 0;
        readonly cf: 40;
        readonly cp: 4;
        readonly displayName: "Rice Straw";
        readonly dm: 90;
        readonly ee: 1;
        readonly lysine: 0;
        readonly metCys: 0;
        readonly methionine: 0;
        readonly nel: 0.91;
        readonly pAvailable: 0;
        readonly pTotal: 0;
        readonly poultryMe: 0;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 40;
        readonly type: "roughage";
    };
    readonly safflower_seed: {
        readonly ash: 2.9;
        readonly ca: 0.24;
        readonly cf: 29;
        readonly cp: 16;
        readonly displayName: "Safflower Seed";
        readonly dm: 94;
        readonly ee: 29;
        readonly lysine: 0.53;
        readonly metCys: 0.52;
        readonly methionine: 0.25;
        readonly nel: 0.89;
        readonly pAvailable: 0.15;
        readonly pTotal: 0.6;
        readonly poultryMe: 0;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 84;
        readonly type: "energy";
    };
    readonly skimmed_milk_powder: {
        readonly ash: 7.8;
        readonly ca: 1.3;
        readonly cf: 0.1;
        readonly cp: 34;
        readonly displayName: "Skimmed Milk Powder";
        readonly dm: 94;
        readonly ee: 1;
        readonly lysine: 2.8;
        readonly metCys: 1.2;
        readonly methionine: 0.9;
        readonly nel: 0;
        readonly pAvailable: 1;
        readonly pTotal: 1;
        readonly poultryMe: 2650;
        readonly rabbitDe: 4000;
        readonly ruminantTdn: 82;
        readonly type: "protein";
    };
    readonly sodium_phosphate_dibasic: {
        readonly ash: 0;
        readonly ca: 0;
        readonly cf: 0;
        readonly cp: 0;
        readonly displayName: "Sodium Phosphate, Dibasic";
        readonly dm: 97;
        readonly ee: 0;
        readonly lysine: 0;
        readonly metCys: 0;
        readonly methionine: 0;
        readonly nel: 0;
        readonly pAvailable: 20;
        readonly pTotal: 20;
        readonly poultryMe: 0;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 0;
        readonly type: "mineral_phosphorus";
    };
    readonly soybean_oil_refined: {
        readonly ash: 0;
        readonly ca: 0;
        readonly cf: 0;
        readonly cp: 0;
        readonly displayName: "Soybean Oil, Refined";
        readonly dm: 0;
        readonly ee: 0;
        readonly lysine: 0;
        readonly metCys: 0;
        readonly methionine: 0;
        readonly nel: 0;
        readonly pAvailable: 0;
        readonly pTotal: 0;
        readonly poultryMe: 8375;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 0;
        readonly type: "energy";
    };
    readonly soybean_seed: {
        readonly ash: 4.5;
        readonly ca: 0.25;
        readonly cf: 6;
        readonly cp: 37;
        readonly displayName: "Soybean Seed";
        readonly dm: 89;
        readonly ee: 18;
        readonly lysine: 2.35;
        readonly metCys: 1.15;
        readonly methionine: 0.52;
        readonly nel: 1.9;
        readonly pAvailable: 0.11;
        readonly pTotal: 0.75;
        readonly poultryMe: 3360;
        readonly rabbitDe: 4400;
        readonly ruminantTdn: 83;
        readonly type: "protein";
    };
    readonly soybean_solvent_extracted44: {
        readonly ash: 6.5;
        readonly ca: 0.3;
        readonly cf: 7.3;
        readonly cp: 44;
        readonly displayName: "Soybean Solvent Extracted 44%";
        readonly dm: 87;
        readonly ee: 1.5;
        readonly lysine: 2.95;
        readonly metCys: 1.34;
        readonly methionine: 0.65;
        readonly nel: 1.66;
        readonly pAvailable: 0.27;
        readonly pTotal: 0.65;
        readonly poultryMe: 2230;
        readonly rabbitDe: 3200;
        readonly ruminantTdn: 75;
        readonly type: "protein";
    };
    readonly soybean_solvent_extracted48: {
        readonly ash: 5.5;
        readonly ca: 0.27;
        readonly cf: 3.2;
        readonly cp: 48.6;
        readonly displayName: "Soybean Solvent Extracted 48%";
        readonly dm: 88;
        readonly ee: 1.2;
        readonly lysine: 3.18;
        readonly metCys: 1.45;
        readonly methionine: 0.72;
        readonly nel: 1.75;
        readonly pAvailable: 0.24;
        readonly pTotal: 0.63;
        readonly poultryMe: 2440;
        readonly rabbitDe: 3400;
        readonly ruminantTdn: 78;
        readonly type: "protein";
    };
    readonly sugar_cane_molasses: {
        readonly ash: 9.8;
        readonly ca: 0.75;
        readonly cf: 0;
        readonly cp: 4.4;
        readonly displayName: "Sugar Cane Molasses";
        readonly dm: 75;
        readonly ee: 0.1;
        readonly lysine: 0.02;
        readonly metCys: 0.04;
        readonly methionine: 0.02;
        readonly nel: 1.51;
        readonly pAvailable: 0.04;
        readonly pTotal: 0.08;
        readonly poultryMe: 1930;
        readonly rabbitDe: 2550;
        readonly ruminantTdn: 54;
        readonly type: "energy";
    };
    readonly sunflower_oil_refined: {
        readonly ash: 0;
        readonly ca: 0;
        readonly cf: 0;
        readonly cp: 0;
        readonly displayName: "Sunflower Oil, Refined";
        readonly dm: 0;
        readonly ee: 0;
        readonly lysine: 0;
        readonly metCys: 0;
        readonly methionine: 0;
        readonly nel: 0;
        readonly pAvailable: 0;
        readonly pTotal: 0;
        readonly poultryMe: 9660;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 0;
        readonly type: "energy";
    };
    readonly sunflower_seed_meal_undecorticated_solvent: {
        readonly ash: 6.2;
        readonly ca: 0.34;
        readonly cf: 25;
        readonly cp: 28;
        readonly displayName: "Sunflower Seed Meal, Undecorticated, Solvent Extraction";
        readonly dm: 89;
        readonly ee: 2;
        readonly lysine: 1;
        readonly metCys: 1.35;
        readonly methionine: 0.65;
        readonly nel: 1.4;
        readonly pAvailable: 0.28;
        readonly pTotal: 1;
        readonly poultryMe: 1400;
        readonly rabbitDe: 1900;
        readonly ruminantTdn: 50;
        readonly type: "protein";
    };
    readonly urea: {
        readonly ash: 0;
        readonly ca: 0;
        readonly cf: 0;
        readonly cp: 287;
        readonly displayName: "Urea";
        readonly dm: 98;
        readonly ee: 0;
        readonly lysine: 0;
        readonly metCys: 0;
        readonly methionine: 0;
        readonly nel: 0;
        readonly pAvailable: 0;
        readonly pTotal: 0;
        readonly poultryMe: 0;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 0;
        readonly type: "protein";
    };
    readonly wheat_bran: {
        readonly ash: 6;
        readonly ca: 0.15;
        readonly cf: 11;
        readonly cp: 15;
        readonly displayName: "Wheat Bran";
        readonly dm: 88;
        readonly ee: 4;
        readonly lysine: 0.65;
        readonly metCys: 0.62;
        readonly methionine: 0.25;
        readonly nel: 1.41;
        readonly pAvailable: 0.37;
        readonly pTotal: 0.92;
        readonly poultryMe: 1300;
        readonly rabbitDe: 2550;
        readonly ruminantTdn: 63;
        readonly type: "energy";
    };
    readonly wheat_straw: {
        readonly ash: 8;
        readonly ca: 0.16;
        readonly cf: 42.1;
        readonly cp: 3.2;
        readonly displayName: "Wheat Straw";
        readonly dm: 90;
        readonly ee: 1.5;
        readonly lysine: 0;
        readonly metCys: 0;
        readonly methionine: 0;
        readonly nel: 0.86;
        readonly pAvailable: 0;
        readonly pTotal: 0.05;
        readonly poultryMe: 0;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 44;
        readonly type: "roughage";
    };
    readonly whey_powder: {
        readonly ash: 9;
        readonly ca: 0.9;
        readonly cf: 0.2;
        readonly cp: 13;
        readonly displayName: "Whey Powder";
        readonly dm: 94;
        readonly ee: 0.7;
        readonly lysine: 1;
        readonly metCys: 0.5;
        readonly methionine: 0.2;
        readonly nel: 0;
        readonly pAvailable: 0.8;
        readonly pTotal: 0.8;
        readonly poultryMe: 1950;
        readonly rabbitDe: 0;
        readonly ruminantTdn: 78;
        readonly type: "energy";
    };
    readonly white_corn: {
        readonly ash: 1.4;
        readonly ca: 0.02;
        readonly cf: 1.9;
        readonly cp: 8.9;
        readonly displayName: "White Corn";
        readonly dm: 88;
        readonly ee: 4.3;
        readonly lysine: 0.27;
        readonly metCys: 0.37;
        readonly methionine: 0.19;
        readonly nel: 1.81;
        readonly pAvailable: 0.08;
        readonly pTotal: 0.23;
        readonly poultryMe: 3350;
        readonly rabbitDe: 3260;
        readonly ruminantTdn: 80;
        readonly type: "energy";
    };
    readonly yellow_corn: {
        readonly ash: 1.4;
        readonly ca: 0.02;
        readonly cf: 2.3;
        readonly cp: 7.7;
        readonly displayName: "Yellow Corn";
        readonly dm: 88;
        readonly ee: 3.8;
        readonly lysine: 0.24;
        readonly metCys: 0.35;
        readonly methionine: 0.2;
        readonly nel: 1.81;
        readonly pAvailable: 0.1;
        readonly pTotal: 0.26;
        readonly poultryMe: 3350;
        readonly rabbitDe: 3260;
        readonly ruminantTdn: 80;
        readonly type: "energy";
    };
};
type feeds = typeof feeds;

declare const feedUnits: {
    readonly feedUnits: {
        readonly ca: "%";
        readonly cf: "%";
        readonly cp: "%";
        readonly de: "Mcal/Kg";
        readonly dm: "%";
        readonly ee: "%";
        readonly lys: "%";
        readonly p: "%";
    };
    readonly generalFeedsUnits: {
        readonly ash: "%";
        readonly ca: "%";
        readonly cf: "%";
        readonly cp: "%";
        readonly dm: "%";
        readonly ee: "%";
        readonly lysine: "%";
        readonly metCys: "%";
        readonly methionine: "%";
        readonly nel: "Mcal/Kg";
        readonly pAvailable: "%";
        readonly pTotal: "%";
        readonly poultryMe: "Kcal/Kg";
        readonly rabbitDe: "Kcal/Kg";
        readonly ruminantTdn: "%";
    };
};
type feedUnits = typeof feedUnits;

declare const feedCatalog: {
    readonly feeds: readonly [{
        readonly displayName: "Alfalfa Hay";
        readonly id: "alfalfa_hay";
        readonly name: "alfalfa_hay";
    }, {
        readonly displayName: "Animal Tallow, Commercial";
        readonly id: "animal_tallow_commercial";
        readonly name: "animal_tallow_commercial";
    }, {
        readonly displayName: "Barley";
        readonly id: "barley";
        readonly name: "barley";
    }, {
        readonly displayName: "Barley Straw";
        readonly id: "barley_straw";
        readonly name: "barley_straw";
    }, {
        readonly displayName: "Berseem Green";
        readonly id: "berseem_green";
        readonly name: "berseem_green";
    }, {
        readonly displayName: "Berseem Hay";
        readonly id: "berseem_hay";
        readonly name: "berseem_hay";
    }, {
        readonly displayName: "Berseem Straw";
        readonly id: "berseem_straw";
        readonly name: "berseem_straw";
    }, {
        readonly displayName: "Blood Meal, Spray Dried";
        readonly id: "blood_meal_spray_dried";
        readonly name: "blood_meal_spray_dried";
    }, {
        readonly displayName: "Bone Meal";
        readonly id: "bone_meal";
        readonly name: "bone_meal";
    }, {
        readonly displayName: "Brewers Yeast";
        readonly id: "brewers_yeast";
        readonly name: "brewers_yeast";
    }, {
        readonly displayName: "Broad Bean Hulls";
        readonly id: "broad_bean_hulls";
        readonly name: "broad_bean_hulls";
    }, {
        readonly displayName: "Broad Bean Straw";
        readonly id: "broad_bean_straw";
        readonly name: "broad_bean_straw";
    }, {
        readonly displayName: "Calcium Phosphate, Dibasic";
        readonly id: "calcium_phosphate_dibasic";
        readonly name: "calcium_phosphate_dibasic";
    }, {
        readonly displayName: "Calcium Phosphate, Dibasic, Local";
        readonly id: "calcium_phosphate_dibasic_local";
        readonly name: "calcium_phosphate_dibasic_local";
    }, {
        readonly displayName: "Corn Ears";
        readonly id: "corn_ears";
        readonly name: "corn_ears";
    }, {
        readonly displayName: "Corn Gluten Feed 20%";
        readonly id: "corn_gluten_feed20";
        readonly name: "corn_gluten_feed20";
    }, {
        readonly displayName: "Corn Gluten Meal 40%";
        readonly id: "corn_gluten_meal40";
        readonly name: "corn_gluten_meal40";
    }, {
        readonly displayName: "Corn Gluten Meal 60%";
        readonly id: "corn_gluten_meal60";
        readonly name: "corn_gluten_meal60";
    }, {
        readonly displayName: "Corn Oil, Refined";
        readonly id: "corn_oil_refined";
        readonly name: "corn_oil_refined";
    }, {
        readonly displayName: "Corn Silage";
        readonly id: "corn_silage";
        readonly name: "corn_silage";
    }, {
        readonly displayName: "Cotton Seed";
        readonly id: "cotton_seed";
        readonly name: "cotton_seed";
    }, {
        readonly displayName: "Cotton Seed Meal, Decorticated, Solvent Extraction";
        readonly id: "cotton_seed_meal_decorticated_solvent";
        readonly name: "cotton_seed_meal_decorticated_solvent";
    }, {
        readonly displayName: "Cotton Seed Meal, Undecorticated, Mechanical Extraction";
        readonly id: "cotton_seed_meal_undecorticated_mechanical";
        readonly name: "cotton_seed_meal_undecorticated_mechanical";
    }, {
        readonly displayName: "Cotton Seed Meal, Undecorticated, Solvent Extraction";
        readonly id: "cotton_seed_meal_undecorticated_solvent";
        readonly name: "cotton_seed_meal_undecorticated_solvent";
    }, {
        readonly displayName: "Cotton Seed Oil";
        readonly id: "cotton_seed_oil";
        readonly name: "cotton_seed_oil";
    }, {
        readonly displayName: "DL-Methionine 99%";
        readonly id: "dl_methionine99";
        readonly name: "dl_methionine99";
    }, {
        readonly displayName: "DL-Methionine Analog 86% Ca";
        readonly id: "dl_methionine_analog86_ca";
        readonly name: "dl_methionine_analog86_ca";
    }, {
        readonly displayName: "Fish Meal 45%";
        readonly id: "fish_meal45";
        readonly name: "fish_meal45";
    }, {
        readonly displayName: "Fish Meal 70%";
        readonly id: "fish_meal70";
        readonly name: "fish_meal70";
    }, {
        readonly displayName: "Fish Meal, Herring";
        readonly id: "fish_meal_herring";
        readonly name: "fish_meal_herring";
    }, {
        readonly displayName: "Fish Meal, Low Fat 65%";
        readonly id: "fish_meal_low_fat65";
        readonly name: "fish_meal_low_fat65";
    }, {
        readonly displayName: "L-Lysine HCl 98%";
        readonly id: "l_lysine_hcl98";
        readonly name: "l_lysine_hcl98";
    }, {
        readonly displayName: "Lime Stone";
        readonly id: "lime_stone";
        readonly name: "lime_stone";
    }, {
        readonly displayName: "Linseed / Flaxseed";
        readonly id: "linseed_flaxseed";
        readonly name: "linseed_flaxseed";
    }, {
        readonly displayName: "Linseed Meal, Undecorticated, Mechanical Extraction";
        readonly id: "linseed_meal_undecorticated_mechanical";
        readonly name: "linseed_meal_undecorticated_mechanical";
    }, {
        readonly displayName: "Meat and Bone Meal 45%, Low Fat";
        readonly id: "meat_and_bone_meal45_low_fat";
        readonly name: "meat_and_bone_meal45_low_fat";
    }, {
        readonly displayName: "Meat and Bone Meal 50%";
        readonly id: "meat_and_bone_meal50";
        readonly name: "meat_and_bone_meal50";
    }, {
        readonly displayName: "Meat and Bone Meal 55%";
        readonly id: "meat_and_bone_meal55";
        readonly name: "meat_and_bone_meal55";
    }, {
        readonly displayName: "Meat Meal 50%, Low Fat";
        readonly id: "meat_meal50_low_fat";
        readonly name: "meat_meal50_low_fat";
    }, {
        readonly displayName: "Meat Meal 55%, Low Fat";
        readonly id: "meat_meal55_low_fat";
        readonly name: "meat_meal55_low_fat";
    }, {
        readonly displayName: "Meat Meal 60%, Low Fat";
        readonly id: "meat_meal60_low_fat";
        readonly name: "meat_meal60_low_fat";
    }, {
        readonly displayName: "Millet";
        readonly id: "millet";
        readonly name: "millet";
    }, {
        readonly displayName: "Oyster Shell, Ground";
        readonly id: "oyster_shell_ground";
        readonly name: "oyster_shell_ground";
    }, {
        readonly displayName: "Peanut";
        readonly id: "peanut";
        readonly name: "peanut";
    }, {
        readonly displayName: "Peanut Kernel Meal, Solvent Extraction";
        readonly id: "peanut_kernel_meal_solvent";
        readonly name: "peanut_kernel_meal_solvent";
    }, {
        readonly displayName: "Poultry By-Product Meal";
        readonly id: "poultry_by_product_meal";
        readonly name: "poultry_by_product_meal";
    }, {
        readonly displayName: "Poultry Fat";
        readonly id: "poultry_fat";
        readonly name: "poultry_fat";
    }, {
        readonly displayName: "Rice Bran";
        readonly id: "rice_bran";
        readonly name: "rice_bran";
    }, {
        readonly displayName: "Rice Husks";
        readonly id: "rice_husks";
        readonly name: "rice_husks";
    }, {
        readonly displayName: "Rice Straw";
        readonly id: "rice_straw";
        readonly name: "rice_straw";
    }, {
        readonly displayName: "Safflower Seed";
        readonly id: "safflower_seed";
        readonly name: "safflower_seed";
    }, {
        readonly displayName: "Skimmed Milk Powder";
        readonly id: "skimmed_milk_powder";
        readonly name: "skimmed_milk_powder";
    }, {
        readonly displayName: "Sodium Phosphate, Dibasic";
        readonly id: "sodium_phosphate_dibasic";
        readonly name: "sodium_phosphate_dibasic";
    }, {
        readonly displayName: "Soybean Oil, Refined";
        readonly id: "soybean_oil_refined";
        readonly name: "soybean_oil_refined";
    }, {
        readonly displayName: "Soybean Seed";
        readonly id: "soybean_seed";
        readonly name: "soybean_seed";
    }, {
        readonly displayName: "Soybean Solvent Extracted 44%";
        readonly id: "soybean_solvent_extracted44";
        readonly name: "soybean_solvent_extracted44";
    }, {
        readonly displayName: "Soybean Solvent Extracted 48%";
        readonly id: "soybean_solvent_extracted48";
        readonly name: "soybean_solvent_extracted48";
    }, {
        readonly displayName: "Sugar Cane Molasses";
        readonly id: "sugar_cane_molasses";
        readonly name: "sugar_cane_molasses";
    }, {
        readonly displayName: "Sunflower Oil, Refined";
        readonly id: "sunflower_oil_refined";
        readonly name: "sunflower_oil_refined";
    }, {
        readonly displayName: "Sunflower Seed Meal, Undecorticated, Solvent Extraction";
        readonly id: "sunflower_seed_meal_undecorticated_solvent";
        readonly name: "sunflower_seed_meal_undecorticated_solvent";
    }, {
        readonly displayName: "Urea";
        readonly id: "urea";
        readonly name: "urea";
    }, {
        readonly displayName: "Wheat Bran";
        readonly id: "wheat_bran";
        readonly name: "wheat_bran";
    }, {
        readonly displayName: "Wheat Straw";
        readonly id: "wheat_straw";
        readonly name: "wheat_straw";
    }, {
        readonly displayName: "Whey Powder";
        readonly id: "whey_powder";
        readonly name: "whey_powder";
    }, {
        readonly displayName: "White Corn";
        readonly id: "white_corn";
        readonly name: "white_corn";
    }, {
        readonly displayName: "Yellow Corn";
        readonly id: "yellow_corn";
        readonly name: "yellow_corn";
    }];
    readonly species: "dairy";
};
type feedCatalog = typeof feedCatalog;

declare const manifest: {
    readonly dataVersion: "1.0.0";
    readonly datasets: readonly [{
        readonly file: "display-names.json";
        readonly name: "displayNames";
        readonly records: 2;
    }, {
        readonly file: "dry-matter-intake.json";
        readonly name: "dryMatterIntake";
        readonly records: 1;
    }, {
        readonly file: "derived:feeds";
        readonly name: "feedCatalog";
        readonly records: 66;
    }, {
        readonly file: "feed-constraints.json";
        readonly name: "feedConstraints";
        readonly records: 66;
    }, {
        readonly file: "shared/feed-units.json";
        readonly name: "feedUnits";
        readonly records: 2;
    }, {
        readonly file: "shared/feeds.json";
        readonly name: "feeds";
        readonly records: 66;
    }, {
        readonly file: "lactation.json";
        readonly name: "lactation";
        readonly records: 2;
    }, {
        readonly file: "milk-production.json";
        readonly name: "milkProduction";
        readonly records: 6;
    }, {
        readonly file: "requirements.json";
        readonly name: "requirements";
        readonly records: 2;
    }, {
        readonly file: "dairy-unit.json";
        readonly name: "units";
        readonly records: 9;
    }];
    readonly displayName: "Dairy";
    readonly embeddedShared: readonly ["shared/feed-units.json", "shared/feeds.json", "shared/units.json"];
    readonly generator: "scripts/data";
    readonly generatorVersion: "1.0.0";
    readonly packageName: "@vetwo/feed-data-dairy";
    readonly sourceDir: "data/dairy";
    readonly speciesId: "dairy";
};
type manifest = typeof manifest;

declare const species: "dairy";
type species = typeof species;

export { displayNames, dryMatterIntake, feedCatalog, feedConstraints, feedUnits, feeds, lactation, manifest, milkProduction, requirements, species, units };
