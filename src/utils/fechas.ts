// Utilidades de fecha compartidas. Las fechas siempre viajan como texto
// ISO 8601; recién acá se convierten a Date para mostrarlas.

import type { Horario } from '@/tipos';

export function formatearHora(fechaIso: string): string {
  return new Date(fechaIso).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
}

export function formatearFechaCorta(fechaIso: string): string {
  return new Date(fechaIso).toLocaleDateString('es-AR', { day: '2-digit', month: 'short' });
}

export function esMismoDia(fechaIso: string, referencia: Date): boolean {
  const fecha = new Date(fechaIso);
  return (
    fecha.getFullYear() === referencia.getFullYear() &&
    fecha.getMonth() === referencia.getMonth() &&
    fecha.getDate() === referencia.getDate()
  );
}

// Calcula si un lugar está abierto ahora mismo, según sus horarios por día.
// Si el lugar no tiene horario cargado para hoy, se interpreta como cerrado.
export function estaAbiertoAhora(horarios: Horario[]): { abierto: boolean; horarioHoy: Horario | null } {
  const ahora = new Date();
  const diaHoy = ahora.getDay() as Horario['dia'];
  const horarioHoy = horarios.find((h) => h.dia === diaHoy) ?? null;

  if (!horarioHoy) return { abierto: false, horarioHoy: null };

  const minutosAhora = ahora.getHours() * 60 + ahora.getMinutes();
  const [hAbre, mAbre] = horarioHoy.abre.split(':').map(Number);
  const [hCierra, mCierra] = horarioHoy.cierra.split(':').map(Number);
  const minutosAbre = hAbre * 60 + mAbre;
  const minutosCierra = hCierra * 60 + mCierra;

  return { abierto: minutosAhora >= minutosAbre && minutosAhora <= minutosCierra, horarioHoy };
}
