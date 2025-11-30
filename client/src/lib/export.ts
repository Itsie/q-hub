interface ExportColumn {
  key: string;
  header: string;
}

function sanitizeValue(value: unknown): string {
  if (value === null || value === undefined) return "";
  
  if (Array.isArray(value)) {
    return value.map(v => sanitizeValue(v)).join(", ");
  }
  
  if (typeof value === "object") {
    return JSON.stringify(value);
  }
  
  const stringValue = String(value);
  const escaped = stringValue.replace(/"/g, '""');
  
  if (escaped.includes(";") || escaped.includes("\n") || escaped.includes('"')) {
    return `"${escaped}"`;
  }
  
  return `"${escaped}"`;
}

function sanitizeHeader(header: string): string {
  return header.replace(/;/g, ",").replace(/"/g, "'").replace(/\n/g, " ");
}

export function exportToCSV<T extends Record<string, unknown>>(
  data: T[],
  columns: ExportColumn[],
  filename: string
): void {
  const headers = columns.map(col => `"${sanitizeHeader(col.header)}"`).join(";");
  
  const rows = data.map(row => 
    columns.map(col => sanitizeValue(row[col.key])).join(";")
  );

  const csvContent = [headers, ...rows].join("\n");
  const BOM = "\uFEFF";
  const blob = new Blob([BOM + csvContent], { type: "text/csv;charset=utf-8;" });
  
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute("download", `${filename}.csv`);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function formatDateForExport(dateStr: string | null | undefined): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  return date.toLocaleDateString("de-DE");
}

const statusLabels: Record<string, string> = {
  valid: "Gültig",
  expiring: "Läuft ab",
  expired: "Abgelaufen",
  pending: "Ausstehend",
};

export function getStatusLabel(status: string | undefined | null): string {
  if (!status) return "Unbekannt";
  return statusLabels[status] || status;
}

export function isValidStatus(status: string): status is "valid" | "expiring" | "expired" | "pending" {
  return status in statusLabels;
}
