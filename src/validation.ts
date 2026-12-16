/**
 * LATIHAN: Perbaiki validasi input berdasarkan pengujian di tests/.
 * JANGAN mengubah file tes. Kesalahan di sini sengaja disiapkan.
 */
import { z } from "zod";

const productNameSchema = z.string().trim().min(1).max(60);
const priceSchema = z.number().int().positive().max(1_000_000_000);

export function validateProductName(value: unknown): string | null {
  const result = productNameSchema.safeParse(value);
  return result.success ? result.data : null;
}

export function validatePrice(value: unknown): number | null {
  const result = priceSchema.safeParse(value);
  return result.success ? result.data : null;
}
