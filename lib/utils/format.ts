const price = new Intl.NumberFormat("es-PE", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatPrice = (value: number) => `S/ ${price.format(value)}`;

export const plural = (count: number, one: string, many: string) =>
  `${count.toLocaleString("es-PE")} ${count === 1 ? one : many}`;

export const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
