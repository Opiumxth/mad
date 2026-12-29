/** Celular de Perú: 9 dígitos que empiezan en 9, con o sin +51. Devuelve E.164 o null. Lo usan los formularios y el servidor. */
export function normalizarWhatsApp(v: string): string | null {
  let d = v.replace(/\D/g, '');
  if (d.length === 11 && d.startsWith('51')) d = d.slice(2);
  return /^9\d{8}$/.test(d) ? '+51' + d : null;
}
