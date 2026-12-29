import { getFormulationColumns, type FeedDatabase } from '@/lib/formulation';
import { cn } from '@/lib/utils';

interface FormulationTableProps {
  speciesName: string;
  feeds: FeedDatabase;
  className?: string;
}

/**
 * Renders a formulation table for one species: rows are the species' feeds,
 * columns are the species' own parameter set (Feed, Type, then parameters).
 */
export function FormulationTable({ speciesName, feeds, className }: FormulationTableProps) {
  const columns = getFormulationColumns(feeds);
  const hasTypeColumn = columns[1] === 'Type';
  const parameterColumns = hasTypeColumn ? columns.slice(2) : columns.slice(1);

  return (
    <div className={cn('paper-panel p-4 sm:p-6', className)}>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
        Each row is a feed from this species&apos;s feed database; each column (after Feed and Type)
        is one of the species&apos; own parameters.
      </p>

      <div
        className="mt-5 overflow-x-auto"
        role="region"
        aria-label={`${speciesName} feed parameters`}
        tabIndex={0}
      >
        <table className="w-full border-collapse text-sm">
          <caption className="mt-2 mb-1 text-left font-display text-lg font-semibold tracking-[-0.015em] caption-top">
            {speciesName} feed parameters
          </caption>
          <thead>
            <tr className="border-y border-border">
              <th scope="col" className="px-3 py-2 text-left font-medium text-muted-foreground">
                Feed
              </th>
              {hasTypeColumn && (
                <th scope="col" className="px-3 py-2 text-left font-medium text-muted-foreground">
                  Type
                </th>
              )}
              {parameterColumns.map((column) => (
                <th
                  key={column}
                  scope="col"
                  className="px-3 py-2 text-left font-medium text-muted-foreground"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Object.entries(feeds).map(([name, entry]) => (
              <tr key={name} className="border-b border-border/60 last:border-0">
                <th scope="row" className="px-3 py-2 text-left font-medium">
                  {typeof entry.displayName === 'string' ? entry.displayName : name}
                  {typeof entry.displayName === 'string' && (
                    <span className="mt-0.5 block font-mono text-[11px] font-normal text-muted-foreground">
                      {name}
                    </span>
                  )}
                </th>
                {hasTypeColumn && (
                  <td className="px-3 py-2 text-muted-foreground">
                    {typeof entry.type === 'string'
                      ? entry.type
                      : Array.isArray(entry.type)
                        ? entry.type.join(', ')
                        : '—'}
                  </td>
                )}
                {parameterColumns.map((parameter) => (
                  <td key={parameter} className="px-3 py-2 text-right tabular-nums">
                    {formatParameterValue(entry[parameter])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function formatParameterValue(value: string | number | string[] | undefined): string {
  if (value === undefined || value === null || value === '') {
    return '—';
  }
  if (Array.isArray(value)) {
    return value.length > 0 ? value.join(', ') : '—';
  }
  return String(value);
}
