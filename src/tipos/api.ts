// Forma de respuesta que va a tener SIEMPRE la API de la cátedra.
// Los servicios de cada módulo devuelven esto, tanto con el mock como con fetch real.

export interface MetaPaginado {
  total: number;
  pagina: number;
  porPagina: number;
}

export interface RespuestaExito<T> {
  datos: T;
  meta?: MetaPaginado;
}

export interface ErrorApi {
  error: {
    codigo: string;
    mensaje: string;
  };
}

export type RespuestaApi<T> = RespuestaExito<T> | ErrorApi;

// Type guard: permite distinguir en tiempo de compilación si la respuesta fue error o éxito.
export function esError<T>(respuesta: RespuestaApi<T>): respuesta is ErrorApi {
  return (respuesta as ErrorApi).error !== undefined;
}
