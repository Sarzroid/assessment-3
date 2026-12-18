/** How a customer paid for a sale. */
export type PaymentMethod = "cash" | "transfer" | "pos";

/** One line in sales.json. Prices are in kobo (100 kobo = 1 naira). */
export interface Sale {
  item: string;
  quantity: number;
  priceKobo: number; // price of ONE unit, in kobo
  method: PaymentMethod;
}
