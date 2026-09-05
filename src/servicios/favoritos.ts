// PERSONA 1 — Favoritos. Persisten local (sqlite) para que sigan estando
// aunque la persona cambie de teléfono o vuelva el año que viene se
// sincronizan cuando hay cuenta y conexión.

import type { Favorito } from '@/tipos';
import { obtenerDb } from './db';

function generarId(): string {
  return 'fav-' + Math.random().toString(36).slice(2, 9);
}

export function obtenerFavoritos(usuarioId: string): Favorito[] {
  const db = obtenerDb();
  return db.getAllSync<Favorito>(`SELECT * FROM favoritos WHERE usuarioId = ?`, [usuarioId]);
}

export function esFavorito(usuarioId: string, lugarId: string): boolean {
  const db = obtenerDb();
  const fila = db.getFirstSync<{ id: string }>(
    `SELECT id FROM favoritos WHERE usuarioId = ? AND lugarId = ?`,
    [usuarioId, lugarId]
  );
  return fila !== null;
}

export function alternarFavorito(usuarioId: string, lugarId: string): boolean {
  const db = obtenerDb();
  if (esFavorito(usuarioId, lugarId)) {
    db.runSync(`DELETE FROM favoritos WHERE usuarioId = ? AND lugarId = ?`, [usuarioId, lugarId]);
    return false;
  }
  db.runSync(
    `INSERT INTO favoritos (id, usuarioId, lugarId, creadoEn) VALUES (?, ?, ?, ?)`,
    [generarId(), usuarioId, lugarId, new Date().toISOString()]
  );
  return true;
}
