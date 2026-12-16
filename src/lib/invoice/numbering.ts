/** FAC + 2026 + 13 -> "FAC-2026-0013". The sequence itself is allocated atomically in SQL (phase 3). */
export function formatInvoiceNumber(prefix: string, year: number, sequence: number): string {
  return `${prefix}-${year}-${String(sequence).padStart(4, "0")}`;
}

/** Next sequence for a year, given the numbers already issued. */
export function nextSequence(issuedNumbers: string[], prefix: string, year: number): number {
  const re = new RegExp(`^${prefix.replace(/[-]/g, "\\-")}-${year}-(\\d+)$`);
  const max = issuedNumbers.reduce((m, n) => {
    const match = re.exec(n);
    return match ? Math.max(m, Number(match[1])) : m;
  }, 0);
  return max + 1;
}
