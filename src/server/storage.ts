// Capa de almacenamiento de leads. Hoy: Cloudflare D1.
// Para cambiar de proveedor (Sheets, Airtable, Postgres, correo…) solo reescribe saveLead():
// el resto de la ruta no sabe dónde se guardan los datos.
import type { D1Database } from '@cloudflare/workers-types';

export interface Lead {
  formulario: 'demo' | 'proyecto'; // demo = páginas de rubro (/salones) · proyecto = /book
  rubro: string | null; // solo demo
  necesidad: string | null; // solo demo
  nombre: string | null; // solo proyecto
  presupuesto: string | null; // solo proyecto (ver src/data/presupuestos.ts)
  descripcion: string | null; // solo proyecto
  negocio: string; // negocio o empresa
  whatsapp: string; // E.164, ej. +51987654321
  consentimiento: true;
  paginaOrigen: string;
}

export interface Env {
  DB: D1Database;
  TURNSTILE_SECRET_KEY: string;
  ALLOWED_ORIGINS?: string;
}

export async function saveLead(env: Env, lead: Lead): Promise<void> {
  await env.DB.prepare(
    `INSERT INTO leads (formulario, rubro, necesidad, nombre, presupuesto, descripcion, negocio, whatsapp, consentimiento, pagina_origen)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 1, ?9)`,
  )
    .bind(lead.formulario, lead.rubro, lead.necesidad, lead.nombre, lead.presupuesto, lead.descripcion, lead.negocio, lead.whatsapp, lead.paginaOrigen)
    .run();
}
