import type { BusinessFilter } from "./constants";

export function parseUnit(value: string | undefined | null): BusinessFilter {
  if (value === "arena" || value === "academy") return value;
  return "all";
}
