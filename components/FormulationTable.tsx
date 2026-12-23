import { getFormulationColumns, type FeedDatabase } from "@/lib/formulation";

interface FormulationTableProps {
  speciesName: string;
  feeds: FeedDatabase;
}

/**
 * Renders a formulation table for one species: rows are the species' feeds,
 * columns are the species' own parameter set (Feed, Type, then parameters).
 */
export function FormulationTable({ speciesName, feeds }: FormulationTableProps) {
  const columns = getFormulationColumns(feeds);
  const hasTypeColumn = columns[1] === "Type";
  const parameterColumns = hasTypeColumn ? columns.slice(2) : columns.slice(1);

  return (
    <div className="paper-panel mt-10 p-4 sm:p-6">
      <h2 className="font-display text-2xl font-semibold tracking-[-0.015em]">
        {speciesName} feed parameters
      </h2>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
        Each row is a feed from this species&apos;s feed database; each column
        (after Feed and Type) is one of the species&apos; own parameters.
      </p>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-y border-border">
              {columns.map((column) => (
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
                <td scope="row" className="px-3 py-2 font-medium">
                  {name}
                </td>
                <td className="px-3 py-2 text-muted-foreground">
                  {typeof entry.type === "string" ? entry.type : "—"}
                </td>
                {parameterColumns.map((parameter) => (
                  <td
                    key={parameter}
                    className="px-3 py-2 text-right tabular-nums"
                  >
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

function formatParameterValue(value: string | number | undefined): string {
  if (value === undefined || value === null || value === "") {
    return "—";
  }
  return String(value);
}
