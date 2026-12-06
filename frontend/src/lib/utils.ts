export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export function formatNpr(value: number | string | null | undefined): string {
  return `Rs ${Math.round(Number(value) || 0).toLocaleString("en-IN")}`;
}
