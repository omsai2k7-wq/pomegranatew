function escapeCsvValue(val) {
  if (val === null || val === undefined) return '';
  const str = typeof val === 'object' ? JSON.stringify(val) : String(val);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function convertToCsv(rows, columns = null) {
  if (!Array.isArray(rows) || rows.length === 0) {
    return '';
  }
  const keys =
    columns && columns.length > 0
      ? columns
      : Array.from(
          rows.reduce((set, row) => {
            Object.keys(row || {}).forEach((k) => {
              if (k !== 'passwordHash') set.add(k);
            });
            return set;
          }, new Set())
        );

  const header = keys.map(escapeCsvValue).join(',');
  const lines = rows.map((row) => keys.map((key) => escapeCsvValue(row?.[key])).join(','));
  return [header, ...lines].join('\r\n');
}

export function downloadCsv(filename, rows, columns = null) {
  const csvContent = convertToCsv(rows, columns);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
