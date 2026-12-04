export const fmt = (n: number) => new Intl.NumberFormat("ru-RU").format(Math.round(n));

export const money = (n: number) => `${fmt(n)} so'm`;
