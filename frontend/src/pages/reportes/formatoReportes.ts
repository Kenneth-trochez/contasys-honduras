const lempiras = new Intl.NumberFormat('es-HN', {
  style: 'currency',
  currency: 'HNL',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const cantidad = new Intl.NumberFormat('es-HN', { maximumFractionDigits: 2 });

// Los montos llegan como texto DECIMAL ("120.50"): solo se formatean, no se recalculan.
export const formatoLempiras = (valor: string | number): string => lempiras.format(Number(valor));
export const formatoCantidad = (valor: string | number): string => cantidad.format(Number(valor));

export const formatoFechaHora = (iso: string): string =>
  new Date(iso).toLocaleString('es-HN', { dateStyle: 'medium', timeStyle: 'short' });

// "2026-12-04" -> "04/12/2026" (sin pasar por Date, para no correr el día por zona horaria).
export const formatoFechaCorta = (aaaammdd: string): string => {
  const [a, m, d] = aaaammdd.split('-');
  return `${d}/${m}/${a}`;
};
