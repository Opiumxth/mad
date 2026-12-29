// Rangos del selector de presupuesto de /book. El servidor solo acepta estos valores.
// ⚠ PROVISIONAL: [Confirmar] los rangos los deciden los tres socios.
export const PRESUPUESTOS: { valor: string; texto: string }[] = [
  { valor: 'menos-1500', texto: 'Menos de S/ 1,500' },
  { valor: '1500-5000', texto: 'De S/ 1,500 a S/ 5,000' },
  { valor: '5000-15000', texto: 'De S/ 5,000 a S/ 15,000' },
  { valor: 'mas-15000', texto: 'Más de S/ 15,000' },
  { valor: 'no-se', texto: 'Aún no lo sé' },
];
