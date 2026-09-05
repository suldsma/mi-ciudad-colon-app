// PERSONA 2 — Ubicación del usuario, distancias y proximidad.
//
// CONTRATO CON PERSONA 4: `estaCerca` es la función que el módulo de
// notificaciones usa para decidir cuándo avisar. Persona 4 no debe
// reimplementar el cálculo de distancia; lo pide acá.

import * as Location from 'expo-location';
import type { Coordenadas, Lugar } from '@/tipos';
import { calcularDistanciaMetros } from '@/utils/distancia';

export interface EstadoUbicacion {
  permisoConcedido: boolean;
  posicion: Coordenadas | null;
}

// Pide permiso y devuelve la posición actual. Si el usuario lo niega,
// devuelve permisoConcedido:false en vez de tirar una excepción: el PRD
// pide explícitamente que la app siga funcionando sin ubicación.
export async function obtenerPosicionActual(): Promise<EstadoUbicacion> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    return { permisoConcedido: false, posicion: null };
  }

  const posicion = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
  return {
    permisoConcedido: true,
    posicion: { latitud: posicion.coords.latitude, longitud: posicion.coords.longitude },
  };
}

// Se suscribe a cambios de posición (para el mapa y la flecha de dirección).
// Devuelve una función para cancelar la suscripción.
export async function suscribirseAPosicion(
  callback: (posicion: Coordenadas) => void
): Promise<() => void> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') return () => {};

  const suscripcion = await Location.watchPositionAsync(
    { accuracy: Location.Accuracy.Balanced, timeInterval: 5000, distanceInterval: 15 },
    (ubicacion) => {
      callback({ latitud: ubicacion.coords.latitude, longitud: ubicacion.coords.longitude });
    }
  );
  return () => suscripcion.remove();
}

// Distancia en metros entre el usuario y un lugar.
export function distanciaALugar(lugar: Lugar, posicion: Coordenadas): number {
  return calcularDistanciaMetros(posicion, lugar.coordenadas);
}

// CONTRATO con Persona 4 (notificaciones de proximidad).
export function estaCerca(lugar: Lugar, posicion: Coordenadas, radioMetros: number): boolean {
  return distanciaALugar(lugar, posicion) <= radioMetros;
}

// Ordena una lista de lugares por cercanía a una posición dada.
export function ordenarPorDistancia<T extends { coordenadas: Coordenadas }>(
  items: T[],
  posicion: Coordenadas
): T[] {
  return [...items].sort(
    (a, b) => calcularDistanciaMetros(posicion, a.coordenadas) - calcularDistanciaMetros(posicion, b.coordenadas)
  );
}
