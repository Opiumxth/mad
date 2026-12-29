import { PRESUPUESTOS } from '../data/presupuestos';
import { normalizarWhatsApp } from '../lib/whatsapp';
import type { Lead } from './storage';

const RUBROS = ['salon', 'barberia', 'spa', 'otro'];
const NECESIDADES = ['web', 'panel', 'web-y-panel', 'no-se'];

export type Resultado = { ok: true; lead: Lead } | { ok: false; campo?: string; error: string };

/** Valida y normaliza el cuerpo del formulario. Nunca confía en el navegador. */
export function validarLead(b: Record<string, unknown>): Resultado {
  const texto = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

  const formulario = b.formulario === 'proyecto' ? 'proyecto' : 'demo';
  const proyecto = formulario === 'proyecto';
  const rubro = texto(b.rubro, 20);
  const necesidad = texto(b.necesidad, 20);
  const nombre = texto(b.nombre, 120);
  const presupuesto = texto(b.presupuesto, 30);
  const descripcion = texto(b.descripcion, 2000);

  if (proyecto) {
    if (!nombre) return { ok: false, campo: 'nombre', error: 'Escribe tu nombre.' };
    if (!PRESUPUESTOS.some((p) => p.valor === presupuesto)) return { ok: false, campo: 'presupuesto', error: 'Elige un presupuesto aproximado.' };
    if (!descripcion) return { ok: false, campo: 'descripcion', error: 'Cuéntanos qué necesitas.' };
  } else {
    if (!RUBROS.includes(rubro)) return { ok: false, campo: 'rubro', error: 'Elige tu rubro.' };
    if (!NECESIDADES.includes(necesidad)) return { ok: false, campo: 'necesidad', error: 'Elige qué necesitas.' };
  }

  const negocio = texto(b.negocio, 120);
  if (!negocio) return { ok: false, campo: 'negocio', error: proyecto ? 'Escribe el nombre de tu empresa.' : 'Escribe el nombre de tu negocio.' };

  const whatsapp = normalizarWhatsApp(texto(b.whatsapp, 25));
  if (!whatsapp) return { ok: false, campo: 'whatsapp', error: 'Escribe un celular de Perú de 9 dígitos.' };

  if (b.consentimiento !== true && b.consentimiento !== '1' && b.consentimiento !== 'on')
    return { ok: false, campo: 'consentimiento', error: 'Marca la casilla para que podamos contactarte.' };

  // Solo una ruta interna del sitio (con su query), nunca una URL externa
  let origen = texto(b.pagina_origen, 300);
  if (!origen.startsWith('/')) origen = '/';

  return {
    ok: true,
    lead: {
      formulario,
      rubro: proyecto ? null : rubro,
      necesidad: proyecto ? null : necesidad,
      nombre: proyecto ? nombre : null,
      presupuesto: proyecto ? presupuesto : null,
      descripcion: proyecto ? descripcion : null,
      negocio,
      whatsapp,
      consentimiento: true,
      paginaOrigen: origen,
    },
  };
}
