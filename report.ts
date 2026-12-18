import { readFileSync } from "node:fs";
import type { PaymentMethod, Sale } from "./types.js";

const SALES_FILE = new URL("./sales.json", import.meta.url);
const METHODS: PaymentMethod[] = ["cash", "transfer", "pos"];

function isSale(value: unknown): value is Sale {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.item === "string" &&
    typeof v.quantity === "number" &&
    typeof v.priceKobo === "number" &&
    (v.method === "cash" || v.method === "transfer" || v.method === "pos")
  );
}

/** Reads sales.json. Returns an empty list if the file is missing. */
export function loadSales(): Sale[] {
  let raw: string;
  try {
    raw = readFileSync(SALES_FILE, "utf-8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
  const data: unknown = JSON.parse(raw);
  return Array.isArray(data) ? data.filter(isSale) : [];
}

/** Total money taken, in kobo. */
export function totalRevenue(sales: Sale[]): number {
  return sales.reduce((sum, sale) => sum + sale.quantity * sale.priceKobo, 0);
}

/** How many sales were paid with the given method. */
export function salesByMethod(sales: Sale[], method: PaymentMethod): number {
  return sales.filter((sale) => sale.method === method).length;
}

/** The item with the most units sold, or undefined if there are no sales. */
export function bestSeller(sales: Sale[]): string | undefined {
  const unitsByItem = new Map<string, number>();
  for (const sale of sales) {
    unitsByItem.set(sale.item, (unitsByItem.get(sale.item) ?? 0) + sale.quantity);
  }

  let best: string | undefined;
  let bestUnits = 0;
  for (const [item, units] of unitsByItem) {
    if (units > bestUnits) {
      best = item;
      bestUnits = units;
    }
  }
  return best;
}

function formatNaira(kobo: number): string {
  const naira = (kobo / 100).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `₦${naira}`;
}

function printReport(): void {
  const sales = loadSales();

  if (sales.length === 0) {
    console.log("There are no sales to report on.");
    return;
  }

  console.log(`Sales report (${sales.length} sales)`);
  console.log(`The total revenue is ${formatNaira(totalRevenue(sales))}.`);

  for (const method of METHODS) {
    const count = salesByMethod(sales, method);
    console.log(`${count} ${count === 1 ? "sale was" : "sales were"} paid by ${method}.`);
  }

  console.log(`The best-selling item is ${bestSeller(sales) ?? "not available"}.`);
}

printReport();
