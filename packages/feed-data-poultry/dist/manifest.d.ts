export declare const manifest: {
    readonly dataVersion: "1.0.0";
    readonly datasets: readonly [{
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
export type manifest = typeof manifest;
