// PERSONA 3 — Utilidad de archivos, COMPARTIDA con Persona 4.
// Usa la API nueva de expo-file-system (File, Directory, Paths). La vieja
// (FileSystem.documentDirectory + downloadAsync) tira error en runtime.

import { File, Directory, Paths } from 'expo-file-system';

// Genera un nombre de archivo estable a partir de la URL, para no
// descargar dos veces lo mismo.
function nombreDesdeUrl(url: string): string {
  return url.split('/').pop() ?? Math.random().toString(36).slice(2);
}

// CONTRATO compartido: descarga un recurso remoto y lo deja guardado en
// una subcarpeta del almacenamiento de la app. Si ya existe, no vuelve a
// descargar. Devuelve la URI local lista para usar (con el celular en
// modo avión, por ejemplo, dentro de El Palmar).
export async function descargarYcachear(url: string, carpeta: string): Promise<string> {
  const directorio = new Directory(Paths.document, carpeta);
  if (!directorio.exists) {
    directorio.create();
  }

  const archivo = new File(directorio, nombreDesdeUrl(url));
  if (archivo.exists) {
    return archivo.uri;
  }

  const descargado = await File.downloadFileAsync(url, archivo);
  return descargado.uri;
}

// Devuelve la ruta local si ya está cacheada, o null si todavía no se descargó.
export function obtenerRutaLocal(url: string, carpeta: string): string | null {
  const directorio = new Directory(Paths.document, carpeta);
  const archivo = new File(directorio, nombreDesdeUrl(url));
  return archivo.exists ? archivo.uri : null;
}

// Guarda una foto tomada por la cámara (o elegida de la galería) en la
// carpeta de visitas, para que quede disponible aunque se pierda la
// conexión antes de sincronizar.
export async function guardarFotoDeVisita(uriTemporal: string, visitaId: string): Promise<string> {
  const directorio = new Directory(Paths.document, 'visitas');
  if (!directorio.exists) directorio.create();

  const origen = new File(uriTemporal);
  const destino = new File(directorio, `${visitaId}.jpg`);
  origen.copy(destino);
  return destino.uri;
}
