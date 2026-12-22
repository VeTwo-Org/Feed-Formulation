export declare const manifest: {
    readonly dataVersion: "1.0.0";
    readonly datasets: readonly [{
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
        readonly file: "requirements.json";
        readonly name: "requirements";
        readonly records: 4;
    }, {
        readonly file: "rabbit-unit.json";
        readonly name: "units";
        readonly records: 8;
    }];
    readonly displayName: "Rabbit";
    readonly embeddedShared: readonly ["shared/feed-units.json", "shared/feeds.json", "shared/units.json"];
    readonly generator: "scripts/data";
    readonly generatorVersion: "1.0.0";
    readonly packageName: "@vetwo/feed-data-rabbit";
    readonly sourceDir: "data/rabbit";
    readonly speciesId: "rabbit";
};
export type manifest = typeof manifest;
