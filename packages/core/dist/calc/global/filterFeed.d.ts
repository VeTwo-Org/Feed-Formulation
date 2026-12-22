/**
 * دالة لفلترة الـ JSON الخاص بالأعلاف
 */
interface FeedItem {
    type: string | string[];
    cp: number | null;
    [key: string]: any;
}
export declare function filterFeeds(database: Record<string, any>, condition: (item: FeedItem) => boolean): {
    [k: string]: any;
};
export {};
//# sourceMappingURL=filterFeed.d.ts.map