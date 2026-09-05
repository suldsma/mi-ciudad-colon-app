// PERSONA 2 — Cálculo de distancias (fórmula de Haversine).

import type { Coordenadas } from '@/tipos';

const RADIO_TIERRA_METROS = 6371000;

function aRadianes(grados: number): number {
  return (grados * Math.PI) / 180;
}

export function calcularDistanciaMetros(a: Coordenadas, b: Coordenadas): number {
  const dLat = aRadianes(b.latitud - a.latitud);
  const dLon = aRadianes(b.longitud - a.longitud);
  const lat1 = aRadianes(a.latitud);
  const lat2 = aRadianes(b.latitud);

  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));

  return RADIO_TIERRA_METROS * c;
}

// Formatea una distancia para mostrar en pantalla: "900 m" o "4,2 km".
export function formatearDistancia(metros: number): string {
  if (metros < 1000) return `${Math.round(metros)} m`;
  return `${(metros / 1000).toFixed(1).replace('.', ',')} km`;
}

// Ángulo (0-360, 0 = norte) desde el usuario hacia el lugar. Lo usa la
// flecha de dirección junto con el magnetómetro (expo-sensors).
export function calcularRumbo(desde: Coordenadas, hacia: Coordenadas): number {
  const lat1 = aRadianes(desde.latitud);
  const lat2 = aRadianes(hacia.latitud);
  const dLon = aRadianes(hacia.longitud - desde.longitud);

  const y = Math.sin(dLon) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  const rumbo = (Math.atan2(y, x) * 180) / Math.PI;

  return (rumbo + 360) % 360;
}
