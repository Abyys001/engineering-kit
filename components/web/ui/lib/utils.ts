// Adapted from shadcn/ui (MIT) apps/v4/registry/new-york-v4/lib/utils.ts@98a1fe67b439324ddc857f47fbdce056600a4329
import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
