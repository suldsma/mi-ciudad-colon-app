// PERSONA 4 — Agenda de eventos.

import type { Evento, EstadoEvento, RespuestaApi } from '@/tipos';
import { EVENTOS_MOCK } from '@/mocks/eventos.mock';
import { obtenerDb } from './db';

function demora<T>(valor: T, ms = 300): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(valor), ms));
}

export async function obtenerEventos(): Promise<RespuestaApi<Evento[]>> {
  const eventos = await demora(EVENTOS_MOCK);
  const ordenados = [...eventos].sort((a, b) => a.inicio.localeCompare(b.inicio));
  return { datos: ordenados, meta: { total: ordenados.length, pagina: 1, porPagina: ordenados.length } };
}

export async function obtenerEventoPorId(id: string): Promise<RespuestaApi<Evento>> {
  const respuesta = await obtenerEventos();
  if ('error' in respuesta) return respuesta;
  const evento = respuesta.datos.find((e) => e.id === id);
  if (!evento) return { error: { codigo: 'EVENTO_NO_ENCONTRADO', mensaje: 'No existe ese evento.' } };
  return { datos: evento };
}

// Agrupa eventos por día para la vista de agenda, empezando por hoy.
export function agruparEventosPorDia(eventos: Evento[]): Map<string, Evento[]> {
  const grupos = new Map<string, Evento[]>();
  for (const evento of eventos) {
    const clave = evento.inicio.slice(0, 10); // "2026-11-14"
    if (!grupos.has(clave)) grupos.set(clave, []);
    grupos.get(clave)!.push(evento);
  }
  return grupos;
}

export function guardarEventoParaAviso(eventoId: string, usuarioId: string): void {
  const db = obtenerDb();
  db.runSync(
    `INSERT OR IGNORE INTO eventos_guardados (eventoId, usuarioId) VALUES (?, ?)`,
    [eventoId, usuarioId]
  );
}

export function eventoEstaGuardado(eventoId: string, usuarioId: string): boolean {
  const db = obtenerDb();
  const fila = db.getFirstSync(
    `SELECT eventoId FROM eventos_guardados WHERE eventoId = ? AND usuarioId = ?`,
    [eventoId, usuarioId]
  );
  return fila !== null;
}

// Usado por el equipo municipal (mock por ahora) para marcar un evento
// cancelado o suspendido; quien lo guardó debe recibir la notificación.
export function marcarEstadoEvento(eventoId: string, estado: EstadoEvento): void {
  const evento = EVENTOS_MOCK.find((e) => e.id === eventoId);
  if (evento) evento.estado = estado;
}
