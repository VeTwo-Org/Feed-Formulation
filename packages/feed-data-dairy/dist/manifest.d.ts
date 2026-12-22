export declare const manifest: {
    readonly dataVersion: "1.0.0";
    readonly datasets: readonly [{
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
export type manifest = typeof manifest;
