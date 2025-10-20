export const humanizeKey = (key: string) =>
  key
    .replace(/[_-]/g, " ")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === "object" && !Array.isArray(v);

export function ValueView({ value }: { value: unknown }) {
  if (Array.isArray(value)) {
    if (value.length === 0) return <span className="text-gray-400">Empty</span>;
    return (
      <div className="flex flex-wrap gap-2">
        {value.map((item, idx) => (
          <span
            key={idx}
            className="inline-flex items-center px-2 py-1 text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 rounded-full"
          >
            {String(item)}
          </span>
        ))}
      </div>
    );
  }

  if (isPlainObject(value)) {
    const entries = Object.entries(value);
    if (entries.length === 0)
      return <span className="text-gray-400">Empty</span>;
    return (
      <div className="grid grid-cols-1 gap-3">
        {entries.map(([k, v]) => (
          <div key={k} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="text-xs sm:text-sm text-gray-500">
              {humanizeKey(k)}
            </div>
            <div className="sm:col-span-2 text-sm text-gray-800">
              <ValueView value={v} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return (
      <span className="text-sm text-gray-800 break-words">{String(value)}</span>
    );
  }

  if (value == null) return <span className="text-gray-400">N/A</span>;

  return (
    <pre className="text-xs bg-gray-50 border border-gray-200 rounded-md p-2 overflow-auto">
      {JSON.stringify(value, null, 2)}
    </pre>
  );
}
