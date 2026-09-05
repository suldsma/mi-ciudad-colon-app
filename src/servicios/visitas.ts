// PERSONA 3 — Registro de visitas (Mi recorrido).
// Se guarda primero en local con sincronizada:false; se sube cuando vuelve
// la conexión. Esa cola es parte del trabajo, no un detalle (dixit el PRD).

import type { Visita, OrigenVisita, RespuestaApi } from '@/tipos';
import { obtenerDb } from './db';
import { estaConectado } from './red';

function generarId(): string {
  return 'vis-' + Math.random().toString(36).slice(2, 9);
}

export function registrarVisita(params: {
  usuarioId: string;
  lugarId: string;
  origen: OrigenVisita;
  fotoUri: string | null;
  nota: string | null;
}): Visita {
  const db = obtenerDb();
  const visita: Visita = {
    id: generarId(),
    usuarioId: params.usuarioId,
    lugarId: params.lugarId,
    fechaHora: new Date().toISOString(),
    origen: params.origen,
    fotoUri: params.fotoUri,
    nota: params.nota,
    sincronizada: false,
  };

  db.runSync(
    `INSERT INTO visitas (id, usuarioId, lugarId, fechaHora, origen, fotoUri, nota, sincronizada)
     VALUES (?, ?, ?, ?, ?, ?, ?, 0)`,
    [visita.id, visita.usuarioId, visita.lugarId, visita.fechaHora, visita.origen, visita.fotoUri, visita.nota]
  );

  return visita;
}

// Recorrido completo del usuario, ordenado del más reciente al más viejo.
export function obtenerVisitas(usuarioId: string): Visita[] {
  const db = obtenerDb();
  const filas = db.getAllSync<any>(
    `SELECT * FROM visitas WHERE usuarioId = ? ORDER BY fechaHora DESC`,
    [usuarioId]
  );
  return filas.map((f) => ({ ...f, sincronizada: Boolean(f.sincronizada) }));
}

// Sube al servidor las visitas que quedaron pendientes (por ejemplo, las
// registradas dentro de El Palmar sin señal). Se llama al recuperar
// conexión, o periódicamente desde el layout raíz.
export async function sincronizarVisitasPendientes(): Promise<RespuestaApi<number>> {
  const conectado = await estaConectado();
  if (!conectado) {
    return { error: { codigo: 'SIN_CONEXION', mensaje: 'Todavía no hay conexión para sincronizar.' } };
  }

  const db = obtenerDb();
  const pendientes = db.getAllSync<{ id: string }>(`SELECT id FROM visitas WHERE sincronizada = 0`);

  for (const visita of pendientes) {
    // Acá iría el POST real a la API de la cátedra.
    db.runSync(`UPDATE visitas SET sincronizada = 1 WHERE id = ?`, [visita.id]);
  }

  return { datos: pendientes.length };
}
