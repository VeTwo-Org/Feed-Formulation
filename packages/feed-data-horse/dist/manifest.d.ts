export declare const manifest: {
    readonly dataVersion: "1.0.0";
    readonly datasets: readonly [{
        readonly file: "consumption.json";
        readonly name: "consumption";
        readonly records: 37;
    }, {
        readonly file: "dry-matter-basis.json";
        readonly name: "dryMatterBasis";
        readonly records: 2;
    }, {
        readonly file: "derived:feeds";
        readonly name: "feedCatalog";
        readonly records: 41;
    }, {
        readonly file: "feed-constraints.json";
        readonly name: "feedConstraints";
        readonly records: 41;
    }, {
        readonly file: "shared/feed-units.json";
        readonly name: "feedUnits";
        readonly records: 2;
    }, {
        readonly file: "feeds.json";
        readonly name: "feeds";
        readonly records: 41;
    }, {
        readonly file: "mineral-requirements.json";
        readonly name: "mineralRequirements";
        readonly records: 37;
    }, {
        readonly file: "minerals-limits.json";
        readonly name: "mineralsLimits";
        readonly records: 2;
    }, {
        readonly file: "requirements.json";
        readonly name: "requirements";
        readonly records: 7;
    }, {
        readonly file: "horse-unit.json";
        readonly name: "units";
        readonly records: 10;
    }];
    readonly displayName: "Horse";
    readonly embeddedShared: readonly ["shared/feed-units.json", "shared/units.json"];
    readonly generator: "scripts/data";
    readonly generatorVersion: "1.0.0";
    readonly packageName: "@vetwo/feed-data-horse";
    readonly sourceDir: "data/horse";
    readonly speciesId: "horse";
};
export type manifest = typeof manifest;
