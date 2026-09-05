// PERSONA 2 — Tarjeta usada en el listado de lugares y en "Cerca tuyo".

import { View, Text, Image, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import type { Lugar } from '@/tipos';
import { formatearDistancia } from '@/utils/distancia';

interface Props {
  lugar: Lugar;
  distanciaMetros?: number; // undefined si no hay permiso de ubicación
}

export function TarjetaLugar({ lugar, distanciaMetros }: Props) {
  const router = useRouter();

  return (
    <Pressable
      style={styles.contenedor}
      onPress={() => router.push(`/lugar/${lugar.id}`)}
      accessibilityRole="button"
      accessibilityLabel={`Ver detalle de ${lugar.nombre}`}
    >
      {lugar.imagenes[0] ? (
        <Image source={{ uri: lugar.imagenes[0] }} style={styles.imagen} />
      ) : (
        <View style={[styles.imagen, styles.imagenPlaceholder]} />
      )}
      <View style={styles.info}>
        <Text style={styles.nombre} numberOfLines={1}>
          {lugar.nombre}
        </Text>
        <Text style={styles.descripcion} numberOfLines={2}>
          {lugar.descripcionCorta}
        </Text>
        {distanciaMetros !== undefined && (
          <Text style={styles.distancia}>{formatearDistancia(distanciaMetros)}</Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 10,
  },
  imagen: { width: 72, height: 72, borderRadius: 8 },
  imagenPlaceholder: { backgroundColor: '#e2e8f0' },
  info: { flex: 1, justifyContent: 'center' },
  nombre: { fontSize: 17, fontWeight: '700', color: '#1a202c' },
  descripcion: { fontSize: 14, color: '#4a5568', marginTop: 2 },
  distancia: { fontSize: 13, color: '#2E86AB', fontWeight: '600', marginTop: 4 },
});
