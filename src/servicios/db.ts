// Persistencia local compartida (expo-sqlite).
// Cada persona administra sus propias tablas acá, pero el esquema se define en conjunto.
// Se abre una sola conexión para toda la app.

import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

export function obtenerDb(): SQLite.SQLiteDatabase {
  if (!db) {
    db = SQLite.openDatabaseSync('mi_ciudad_colon.db');
  }
  return db;
}

// Se llama una sola vez al arrancar la app (ver app/_layout.tsx).
export function inicializarDb(): void {
  const database = obtenerDb();
  database.execSync(`
    -- Persona 2: caché del catálogo para que funcione sin conexión.
    CREATE TABLE IF NOT EXISTS lugares_cache (
      id TEXT PRIMARY KEY,
      json TEXT NOT NULL,
      actualizadoEn TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS categorias_cache (
      id TEXT PRIMARY KEY,
      json TEXT NOT NULL
    );

    -- Persona 4: caché de eventos.
    CREATE TABLE IF NOT EXISTS eventos_cache (
      id TEXT PRIMARY KEY,
      json TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS eventos_guardados (
      eventoId TEXT PRIMARY KEY,
      usuarioId TEXT NOT NULL
    );

    -- Persona 1: favoritos y preferencias.
    CREATE TABLE IF NOT EXISTS favoritos (
      id TEXT PRIMARY KEY,
      usuarioId TEXT NOT NULL,
      lugarId TEXT NOT NULL,
      creadoEn TEXT NOT NULL
    );

    -- Persona 3: cola de visitas pendientes de sincronizar.
    CREATE TABLE IF NOT EXISTS visitas (
      id TEXT PRIMARY KEY,
      usuarioId TEXT NOT NULL,
      lugarId TEXT NOT NULL,
      fechaHora TEXT NOT NULL,
      origen TEXT NOT NULL,
      fotoUri TEXT,
      nota TEXT,
      sincronizada INTEGER NOT NULL DEFAULT 0
    );
  `);
}
