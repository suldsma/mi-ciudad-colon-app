// PERSONA 2 — Catálogo de lugares.
// Hoy lee del mock. El día que llegue la API de la cátedra, este es el
// ÚNICO archivo que cambia (cambiar fetchMock por fetch real). Ninguna
// pantalla debe importar el mock directamente.

import type { Lugar, RespuestaApi } from '@/tipos';
import { LUGARES_MOCK } from '@/mocks/lugares.mock';
import { obtenerDb } from './db';
import { estaConectado } from './red';

// Simula latencia de red para no acostumbrar a las pantallas a datos síncronos.
function demora<T>(valor: T, ms = 300): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(valor), ms));
}

function guardarEnCache(lugares: Lugar[]): void {
  const db = obtenerDb();
  db.withTransactionSync(() => {
    for (const lugar of lugares) {
      db.runSync(
        `INSERT OR REPLACE INTO lugares_cache (id, json, actualizadoEn) VALUES (?, ?, ?)`,
        [lugar.id, JSON.stringify(lugar), lugar.actualizadoEn]
      );
    }
  });
}

function leerCache(): Lugar[] {
  const db = obtenerDb();
  const filas = db.getAllSync<{ json: string }>(`SELECT json FROM lugares_cache`);
  return filas.map((f) => JSON.parse(f.json) as Lugar);
}

// Devuelve solo los lugares activos, salvo que se pida explícitamente lo contrario.
export async function obtenerLugares(opciones?: { incluirInactivos?: boolean }): Promise<RespuestaApi<Lugar[]>> {
  const conectado = await estaConectado();

  let lugares: Lugar[];
  if (conectado) {
    lugares = await demora(LUGARES_MOCK); // acá entraría el fetch real
    guardarEnCache(lugares);
  } else {
    lugares = leerCache();
    if (lugares.length === 0) {
      // Sin caché y sin conexión: no hay nada que mostrar.
      return { error: { codigo: 'SIN_CONEXION', mensaje: 'No hay datos guardados y no hay conexión.' } };
    }
  }

  if (!opciones?.incluirInactivos) {
    lugares = lugares.filter((l) => l.activo);
  }

  return { datos: lugares, meta: { total: lugares.length, pagina: 1, porPagina: lugares.length } };
}

export async function obtenerLugarPorId(id: string): Promise<RespuestaApi<Lugar>> {
  const respuesta = await obtenerLugares({ incluirInactivos: true });
  if ('error' in respuesta) return respuesta;

  const lugar = respuesta.datos.find((l) => l.id === id);
  if (!lugar) {
    return { error: { codigo: 'LUGAR_NO_ENCONTRADO', mensaje: 'No existe ese lugar.' } };
  }
  return { datos: lugar };
}

export async function buscarLugares(texto: string): Promise<RespuestaApi<Lugar[]>> {
  const respuesta = await obtenerLugares();
  if ('error' in respuesta) return respuesta;

  const textoNormalizado = texto.trim().toLowerCase();
  const filtrados = textoNormalizado
    ? respuesta.datos.filter((l) => l.nombre.toLowerCase().includes(textoNormalizado))
    : respuesta.datos;

  return { datos: filtrados, meta: { total: filtrados.length, pagina: 1, porPagina: filtrados.length } };
}

// Busca un lugar por su código QR. Si el QR no corresponde a ningún lugar
// (roto o de otra ciudad), devuelve error en vez de romper la app —tal
// como pide explícitamente el PRD.
export async function obtenerLugarPorCodigoQr(codigoQr: string): Promise<RespuestaApi<Lugar>> {
  const respuesta = await obtenerLugares();
  if ('error' in respuesta) return respuesta;

  const lugar = respuesta.datos.find((l) => l.codigoQr === codigoQr);
  if (!lugar) {
    return { error: { codigo: 'QR_DESCONOCIDO', mensaje: 'Este código no corresponde a ningún lugar de Colón.' } };
  }
  return { datos: lugar };
}
