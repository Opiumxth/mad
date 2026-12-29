// Lógica de navegador que comparten los formularios de leads (Formulario y FormularioProyecto): Turnstile y envío a /api/lead.
import { useEffect, useRef, type RefObject } from 'react';

// Clave pública de Turnstile (no es secreta). La real solo acepta somosmad.com; en local se usa la de PRUEBA (siempre aprueba).
// NEXT_PUBLIC_TURNSTILE_SITE_KEY la reemplaza al compilar (ver .env.example).
export const SITE_KEY =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || (process.env.NODE_ENV === 'production' ? '0x4AAAAAAHGxn0vOKTRmHyOW' : '1x00000000000000000000AA');

type TurnstileApi = { render: (el: HTMLElement, o: Record<string, unknown>) => string; reset: (id?: string) => void };
const ts = () => (window as unknown as { turnstile?: TurnstileApi }).turnstile;

/** Carga Turnstile solo cuando el formulario está cerca de la pantalla (600 px). */
export function useTurnstile(form: RefObject<HTMLFormElement | null>) {
  const widgetEl = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | undefined>(undefined);
  useEffect(() => {
    const el = form.current;
    if (!el) return;
    function cargarTurnstile() {
      if (document.getElementById('ts-script')) return;
      const s = document.createElement('script');
      s.id = 'ts-script';
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.async = true;
      s.onload = () => {
        const t = ts();
        if (t && widgetEl.current) widgetId.current = t.render(widgetEl.current, { sitekey: SITE_KEY, theme: 'light', language: 'es' });
      };
      document.head.appendChild(s);
    }
    const io = new IntersectionObserver((es, obs) => {
      if (es.some((e) => e.isIntersecting)) { cargarTurnstile(); obs.disconnect(); }
    }, { rootMargin: '600px' });
    io.observe(el);
    return () => io.disconnect();
  }, [form]);
  return { widgetEl, reiniciar: () => ts()?.reset(widgetId.current) };
}

export type RespuestaLead = { tipo: 'ok' } | { tipo: 'red' } | { tipo: 'rechazado'; campo?: string; error?: string };

/** `red` = la petición no llegó al servidor; `rechazado` = el servidor respondió con un error (la verificación ya se usó). */
export async function enviarLead(datos: Record<string, unknown>): Promise<RespuestaLead> {
  let r: Response;
  try {
    r = await fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(datos) });
  } catch {
    return { tipo: 'red' };
  }
  const j = (await r.json().catch(() => ({}))) as { ok?: boolean; campo?: string; error?: string };
  return r.ok && j.ok ? { tipo: 'ok' } : { tipo: 'rechazado', campo: j.campo, error: j.error };
}
