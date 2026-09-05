// PERSONA 2 — Flecha que apunta hacia un lugar lejano, combinando GPS
// (rumbo hacia el destino) con el magnetómetro (hacia dónde mira el celular).

import { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Magnetometer } from 'expo-sensors';
import type { Coordenadas, Lugar } from '@/tipos';
import { calcularRumbo, formatearDistancia, calcularDistanciaMetros } from '@/utils/distancia';

interface Props {
  lugar: Lugar;
  posicionUsuario: Coordenadas;
}

function anguloDesdeMagnetometro(x: number, y: number): number {
  let angulo = Math.atan2(y, x) * (180 / Math.PI);
  if (angulo < 0) angulo += 360;
  return angulo;
}

export function FlechaDireccion({ lugar, posicionUsuario }: Props) {
  const [rumboCelular, setRumboCelular] = useState(0);

  useEffect(() => {
    Magnetometer.setUpdateInterval(500);
    const suscripcion = Magnetometer.addListener(({ x, y }) => {
      setRumboCelular(anguloDesdeMagnetometro(x, y));
    });
    return () => suscripcion.remove();
  }, []);

  const rumboHaciaLugar = calcularRumbo(posicionUsuario, lugar.coordenadas);
  const distancia = calcularDistanciaMetros(posicionUsuario, lugar.coordenadas);
  const rotacion = (rumboHaciaLugar - rumboCelular + 360) % 360;

  return (
    <View style={styles.contenedor}>
      <Text style={[styles.flecha, { transform: [{ rotate: `${rotacion}deg` }] }]}>↑</Text>
      <Text style={styles.texto}>{lugar.nombre} está a {formatearDistancia(distancia)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { alignItems: 'center', padding: 16 },
  flecha: { fontSize: 48, color: '#2E86AB' },
  texto: { fontSize: 15, color: '#1a202c', marginTop: 4, textAlign: 'center' },
});
