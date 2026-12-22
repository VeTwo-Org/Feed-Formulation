export declare const feedConstraints: {
    readonly Alfalfa_Fresh_Full_Bloom: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.5;
            };
            readonly warningFraction: {
                readonly value: 0.4;
            };
        };
        readonly recommendation: "Replace part of the alfalfa with grass forage to maintain a balanced forage composition.";
        readonly solver: "warning";
        readonly warningMessage: "High inclusion of mature fresh alfalfa may oversupply calcium and reduce dietary balance.";
    };
    readonly Alfalfa_Fresh_Late_Vegetation: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.5;
            };
            readonly warningFraction: {
                readonly value: 0.4;
            };
        };
        readonly recommendation: "Reduce the amount of fresh alfalfa and replace part of it with grass hay or another roughage source.";
        readonly solver: "warning";
        readonly warningMessage: "Large amounts of fresh alfalfa may increase the risk of digestive disturbances and produce excessive dietary calcium.";
    };
    readonly Alfalfa_Hay_Early_Bloom: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.5;
            };
            readonly warningFraction: {
                readonly value: 0.4;
            };
        };
        readonly recommendation: "Use grass hay for part of the forage if calcium or crude protein exceeds the target.";
        readonly solver: "warning";
        readonly warningMessage: "Large amounts of alfalfa hay can provide excessive calcium and protein beyond the animal's requirement.";
    };
    readonly Alfalfa_Hay_Full_Bloom: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.5;
            };
            readonly warningFraction: {
                readonly value: 0.4;
            };
        };
        readonly recommendation: "Balance the ration with grass hay to improve the calcium-to-phosphorus ratio.";
        readonly solver: "warning";
        readonly warningMessage: "Feeding excessive alfalfa hay may increase dietary calcium beyond the desired level.";
    };
    readonly Alfalfa_Hay_Midbloom: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.5;
            };
            readonly warningFraction: {
                readonly value: 0.4;
            };
        };
        readonly recommendation: "Replace part of the alfalfa hay with a lower-calcium forage.";
        readonly solver: "warning";
        readonly warningMessage: "High inclusion may lead to excess calcium and unnecessary protein intake.";
    };
    readonly Barley_Grain: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.35;
            };
            readonly maxKg: {
                readonly value: 2;
            };
            readonly warningFraction: {
                readonly value: 0.3;
            };
            readonly warningKg: {
                readonly value: 1.5;
            };
        };
        readonly recommendation: "Reduce barley and replace part of the energy with fiber or fat sources.";
        readonly solver: "hard";
        readonly warningMessage: "Large quantities of barley grain increase the risk of starch overload, hindgut acidosis and colic.";
    };
    readonly Barley_Hay: {
        readonly recommendation: "";
        readonly solver: "none";
        readonly warningMessage: "";
    };
    readonly Barley_Straw_Horse: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.3;
            };
            readonly warningFraction: {
                readonly value: 0.25;
            };
        };
        readonly recommendation: "Replace part of the straw with higher-quality forage.";
        readonly solver: "warning";
        readonly warningMessage: "Excessive barley straw reduces digestibility and may increase the risk of impaction colic.";
    };
    readonly Barseem_Green: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.6;
            };
            readonly warningFraction: {
                readonly value: 0.5;
            };
        };
        readonly recommendation: "Offer with dry forage such as hay or straw to improve fiber intake.";
        readonly solver: "warning";
        readonly warningMessage: "Large quantities of fresh berseem may increase the risk of digestive upset due to its high moisture content.";
    };
    readonly Barseem_Hay: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.5;
            };
            readonly warningFraction: {
                readonly value: 0.4;
            };
        };
        readonly recommendation: "Mix with grass hay to maintain a balanced forage composition.";
        readonly solver: "warning";
        readonly warningMessage: "High inclusion may oversupply calcium and protein depending on the animal's requirements.";
    };
    readonly Beet: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.3;
            };
            readonly maxKg: {
                readonly value: 3;
            };
            readonly warningFraction: {
                readonly value: 0.25;
            };
            readonly warningKg: {
                readonly value: 2.5;
            };
        };
        readonly recommendation: "Limit beet pulp and diversify fiber sources within the ration.";
        readonly solver: "warning";
        readonly warningMessage: "Very high levels of beet pulp may reduce dietary balance and should be introduced gradually.";
    };
    readonly Bone_Meal_Horse: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.02;
            };
            readonly warningFraction: {
                readonly value: 0.015;
            };
        };
        readonly recommendation: "Use bone meal only to correct phosphorus or calcium deficiencies identified by the formulation engine.";
        readonly solver: "warning";
        readonly warningMessage: "Excessive bone meal may oversupply calcium and phosphorus and disturb mineral balance.";
    };
    readonly Calcium_Arbonate: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.015;
            };
            readonly warningFraction: {
                readonly value: 0.01;
            };
        };
        readonly recommendation: "Only supplement calcium carbonate when dietary calcium is below the requirement.";
        readonly solver: "warning";
        readonly warningMessage: "Excess calcium carbonate may produce an excessively high calcium-to-phosphorus ratio.";
    };
    readonly Corn: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.5;
            };
            readonly warningFraction: {
                readonly value: 0.4;
            };
        };
        readonly recommendation: "Combine with dry forage such as hay to maintain adequate fiber and dry matter intake.";
        readonly solver: "warning";
        readonly warningMessage: "Large amounts of fresh corn forage may dilute dietary dry matter intake and increase the risk of digestive disturbances.";
    };
    readonly Corn_Grain: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.3;
            };
            readonly maxKg: {
                readonly value: 2;
            };
            readonly warningFraction: {
                readonly value: 0.25;
            };
            readonly warningKg: {
                readonly value: 1.5;
            };
        };
        readonly recommendation: "Reduce corn grain and replace part of the energy with oats, beet pulp or vegetable oil.";
        readonly solver: "hard";
        readonly warningMessage: "High levels of corn grain increase starch intake and may cause hindgut acidosis, colic and laminitis.";
    };
    readonly Corn_Silage_Horse: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.4;
            };
            readonly maxKg: {
                readonly value: 8;
            };
            readonly warningFraction: {
                readonly value: 0.3;
            };
            readonly warningKg: {
                readonly value: 6;
            };
        };
        readonly recommendation: "Use only high-quality silage and balance the ration with dry forage.";
        readonly solver: "warning";
        readonly warningMessage: "Poor-quality corn silage or excessive inclusion may increase the risk of digestive disorders and spoilage-related problems.";
    };
    readonly Corn_Stove: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.3;
            };
            readonly warningFraction: {
                readonly value: 0.25;
            };
        };
        readonly recommendation: "Replace part of the corn stover with higher-quality forage.";
        readonly solver: "warning";
        readonly warningMessage: "Corn stover is poorly digestible and excessive amounts may increase the risk of impaction colic.";
    };
    readonly Cotton_Seeds: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.15;
            };
            readonly maxKg: {
                readonly value: 1;
            };
            readonly warningFraction: {
                readonly value: 0.1;
            };
            readonly warningKg: {
                readonly value: 0.7;
            };
        };
        readonly recommendation: "Limit cottonseed and diversify protein sources with soybean meal or linseed meal.";
        readonly solver: "hard";
        readonly warningMessage: "Excessive cottonseed may increase gossypol intake and reduce diet safety.";
    };
    readonly Dicalcium_Phosphate: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.02;
            };
            readonly warningFraction: {
                readonly value: 0.015;
            };
        };
        readonly recommendation: "Use only the quantity required to meet mineral requirements.";
        readonly solver: "warning";
        readonly warningMessage: "Excess dicalcium phosphate may oversupply both calcium and phosphorus.";
    };
    readonly Fats_Animal: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.05;
            };
            readonly maxKg: {
                readonly value: 0.3;
            };
            readonly warningFraction: {
                readonly value: 0.03;
            };
            readonly warningKg: {
                readonly value: 0.2;
            };
        };
        readonly recommendation: "Use vegetable oil instead of animal fat whenever possible.";
        readonly solver: "hard";
        readonly warningMessage: "Animal fat is generally not recommended as a primary fat source for horses.";
    };
    readonly Fats_Oil_Vegetable: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.1;
            };
            readonly maxKg: {
                readonly value: 0.5;
            };
            readonly warningFraction: {
                readonly value: 0.08;
            };
            readonly warningKg: {
                readonly value: 0.35;
            };
        };
        readonly recommendation: "Increase oil gradually and keep adequate forage in the diet.";
        readonly solver: "warning";
        readonly warningMessage: "Rapid introduction or excessive vegetable oil may reduce fiber digestion and feed intake.";
    };
    readonly Fish_Menhaden: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.05;
            };
            readonly maxKg: {
                readonly value: 0.3;
            };
            readonly warningFraction: {
                readonly value: 0.03;
            };
            readonly warningKg: {
                readonly value: 0.2;
            };
        };
        readonly recommendation: "Reserve fish meal for specialized formulations and keep inclusion low.";
        readonly solver: "hard";
        readonly warningMessage: "Fish meal is highly concentrated and excessive use may reduce palatability and oversupply minerals.";
    };
    readonly Horse_Beans: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.2;
            };
            readonly maxKg: {
                readonly value: 2;
            };
            readonly warningFraction: {
                readonly value: 0.15;
            };
            readonly warningKg: {
                readonly value: 1.5;
            };
        };
        readonly recommendation: "Mix horse beans with other protein ingredients instead of using them alone.";
        readonly solver: "warning";
        readonly warningMessage: "High inclusion of horse beans may reduce digestibility and increase digestive disturbances.";
    };
    readonly Limestone: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.015;
            };
            readonly warningFraction: {
                readonly value: 0.01;
            };
        };
        readonly recommendation: "Supplement limestone only when calcium is deficient.";
        readonly solver: "warning";
        readonly warningMessage: "Excess limestone may produce an excessively high calcium intake and an imbalanced calcium-to-phosphorus ratio.";
    };
    readonly Linseed_Meal: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.2;
            };
            readonly maxKg: {
                readonly value: 2;
            };
            readonly warningFraction: {
                readonly value: 0.15;
            };
            readonly warningKg: {
                readonly value: 1.5;
            };
        };
        readonly recommendation: "Use together with other protein sources instead of as the sole protein ingredient.";
        readonly solver: "warning";
        readonly warningMessage: "Excessive linseed meal may increase dietary fat and reduce ration balance.";
    };
    readonly Millet_Horse: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.4;
            };
            readonly warningFraction: {
                readonly value: 0.3;
            };
        };
        readonly recommendation: "Combine millet with higher-quality forage.";
        readonly solver: "warning";
        readonly warningMessage: "High levels of millet forage may reduce overall nutrient density of the ration.";
    };
    readonly Molasses: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.1;
            };
            readonly maxKg: {
                readonly value: 0.5;
            };
            readonly warningFraction: {
                readonly value: 0.08;
            };
            readonly warningKg: {
                readonly value: 0.3;
            };
        };
        readonly recommendation: "Limit molasses and replace excess energy with fiber or oil.";
        readonly solver: "hard";
        readonly warningMessage: "Excessive molasses increases sugar intake and may contribute to obesity, insulin dysregulation and laminitis.";
    };
    readonly Oats_Grain: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.4;
            };
            readonly maxKg: {
                readonly value: 3;
            };
            readonly warningFraction: {
                readonly value: 0.35;
            };
            readonly warningKg: {
                readonly value: 2.5;
            };
        };
        readonly recommendation: "Split grain between meals and maintain adequate forage intake.";
        readonly solver: "warning";
        readonly warningMessage: "Although safer than corn, excessive oats still increase starch intake.";
    };
    readonly Oats_Hay: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.7;
            };
            readonly warningFraction: {
                readonly value: 0.6;
            };
        };
        readonly recommendation: "";
        readonly solver: "none";
        readonly warningMessage: "";
    };
    readonly Oats_Straw: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.3;
            };
            readonly warningFraction: {
                readonly value: 0.25;
            };
        };
        readonly recommendation: "Use oat straw only as part of the forage source, not as the primary forage.";
        readonly solver: "warning";
        readonly warningMessage: "High levels of oat straw may reduce digestibility and increase the risk of impaction colic.";
    };
    readonly Oystershell: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.015;
            };
            readonly warningFraction: {
                readonly value: 0.01;
            };
        };
        readonly recommendation: "Use oyster shell only when additional calcium is required.";
        readonly solver: "warning";
        readonly warningMessage: "Large amounts of oyster shell may provide unnecessary calcium and reduce mineral balance.";
    };
    readonly Peanut_Oil_Meal: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.2;
            };
            readonly warningFraction: {
                readonly value: 0.15;
            };
        };
        readonly recommendation: "Use peanut meal with other protein sources and ensure the ingredient is free from mold contamination.";
        readonly solver: "warning";
        readonly warningMessage: "High inclusion of peanut meal may reduce amino acid balance and increase the risk of aflatoxin exposure if feed quality is poor.";
    };
    readonly Rice_Bran_Horse: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.25;
            };
            readonly warningFraction: {
                readonly value: 0.2;
            };
        };
        readonly recommendation: "Balance rice bran with adequate calcium supplementation such as limestone or alfalfa.";
        readonly solver: "warning";
        readonly warningMessage: "Large amounts of rice bran may create an inverted calcium-to-phosphorus ratio and increase phosphorus intake.";
    };
    readonly Rice_Grain: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.25;
            };
            readonly warningFraction: {
                readonly value: 0.2;
            };
        };
        readonly recommendation: "Limit rice grain and combine it with adequate forage and slowly fermentable energy sources.";
        readonly solver: "warning";
        readonly warningMessage: "High levels of rice grain increase starch intake and may predispose horses to hindgut acidosis and digestive upset.";
    };
    readonly Sodium_Phosphate: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.015;
            };
            readonly warningFraction: {
                readonly value: 0.01;
            };
        };
        readonly recommendation: "Supplement sodium phosphate only when phosphorus deficiency exists.";
        readonly solver: "warning";
        readonly warningMessage: "Excess sodium phosphate may oversupply phosphorus and disturb the calcium-to-phosphorus ratio.";
    };
    readonly Sorghum_Grain: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.3;
            };
            readonly warningFraction: {
                readonly value: 0.25;
            };
        };
        readonly recommendation: "Mix sorghum with other grains and avoid making it the sole concentrate source.";
        readonly solver: "warning";
        readonly warningMessage: "Excessive sorghum grain may reduce starch digestibility and increase digestive disturbances.";
    };
    readonly Soybean_Oil_Meal: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.25;
            };
            readonly warningFraction: {
                readonly value: 0.2;
            };
        };
        readonly recommendation: "Use soybean meal only to meet protein requirements and combine it with energy ingredients.";
        readonly solver: "warning";
        readonly warningMessage: "Large amounts of soybean meal may oversupply crude protein beyond the horse's requirement.";
    };
    readonly Sunflower_Oil_Meal: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.2;
            };
            readonly warningFraction: {
                readonly value: 0.15;
            };
        };
        readonly recommendation: "Balance sunflower meal with higher-energy ingredients when required.";
        readonly solver: "warning";
        readonly warningMessage: "High inclusion of sunflower meal increases dietary fiber and may reduce energy density.";
    };
    readonly Wheat_Bran_Horse: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.2;
            };
            readonly warningFraction: {
                readonly value: 0.15;
            };
        };
        readonly recommendation: "Always balance wheat bran with calcium-rich ingredients.";
        readonly solver: "warning";
        readonly warningMessage: "Large amounts of wheat bran provide excessive phosphorus and may disrupt the calcium-to-phosphorus ratio.";
    };
    readonly Wheat_Grain: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.25;
            };
            readonly warningFraction: {
                readonly value: 0.2;
            };
        };
        readonly recommendation: "Feed wheat grain in limited amounts and provide sufficient forage.";
        readonly solver: "warning";
        readonly warningMessage: "High wheat grain intake may increase the risk of starch overload, colic and hindgut acidosis.";
    };
    readonly Wheat_Straw_Horse: {
        readonly limits: {
            readonly maxFraction: {
                readonly value: 0.3;
            };
            readonly warningFraction: {
                readonly value: 0.25;
            };
        };
        readonly recommendation: "Use wheat straw only as a partial forage source and combine it with good-quality hay.";
        readonly solver: "warning";
        readonly warningMessage: "High levels of wheat straw reduce digestibility and may increase the risk of impaction colic.";
    };
};
export type feedConstraints = typeof feedConstraints;
