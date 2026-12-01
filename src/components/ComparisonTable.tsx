import type { Comparison } from "../types";

export function ComparisonTable({ comparison }: { comparison: Comparison }) {
  return (
    <div className="comparison">
      <div className="table-wrap" tabIndex={0} role="region" aria-label={comparison.title}>
        <table>
          <caption>{comparison.title}</caption>
          <thead>
            <tr>
              {comparison.headers.map((header) => (
                <th key={header || "aspect"} scope="col">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {comparison.rows.map((row) => (
              <tr key={row[0]}>
                {row.map((cell, index) =>
                  index === 0 ? (
                    <th key={cell} scope="row">
                      {cell}
                    </th>
                  ) : (
                    <td key={`${row[0]}-${index}`}>{cell}</td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="memory-cue">
        <strong>Memory cue. </strong>
        {comparison.memory}
      </p>
    </div>
  );
}
