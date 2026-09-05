// PERSONA 2 — Categorías del catálogo.

import type { Categoria, RespuestaApi } from '@/tipos';
import { CATEGORIAS_MOCK } from '@/mocks/categorias.mock';

export async function obtenerCategorias(): Promise<RespuestaApi<Categoria[]>> {
  const ordenadas = [...CATEGORIAS_MOCK].sort((a, b) => a.orden - b.orden);
  return { datos: ordenadas, meta: { total: ordenadas.length, pagina: 1, porPagina: ordenadas.length } };
}
