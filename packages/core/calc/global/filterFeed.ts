/**
 * دالة لفلترة الـ JSON الخاص بالأعلاف
 */

interface FeedItem {
  type: string | string[];
  cp: number | null;
  [key: string]: any; // لأي خصائص أخرى
}

export function filterFeeds(
  database: Record<string, any>,
  condition: (item: FeedItem) => boolean,
) {
  // 1. Object.entries: تحول {key: value} إلى [[key, value], [key, value]]
  // 2. filter: نقوم بفلترة المصفوفة بناءً على الشرط
  // 3. Object.fromEntries: تعيد المصفوفة المفلترة إلى شكل {key: value}

  return Object.fromEntries(
    Object.entries(database).filter(([key, value]) => condition(value)),
  );
}

//   Testing .....
// const roughages = filterFeeds(feed, (item) => item.type === "roughage");
// console.log(roughages)
