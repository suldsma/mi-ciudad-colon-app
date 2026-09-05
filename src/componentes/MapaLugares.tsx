// PERSONA 2 — Mapa con todos los lugares marcados + posición del usuario.

import { StyleSheet, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useRouter } from 'expo-router';
import type { Coordenadas, Lugar, Categoria } from '@/tipos';

interface Props {
  lugares: Lugar[];
  categorias: Categoria[];
  posicionUsuario: Coordenadas | null;
}

export function MapaLugares({ lugares, categorias, posicionUsuario }: Props) {
  const router = useRouter();

  const colorPorCategoria = (categoriaId: string) =>
    categorias.find((c) => c.id === categoriaId)?.color ?? '#2E86AB';

  const regionInicial = posicionUsuario
    ? { latitude: posicionUsuario.latitud, longitude: posicionUsuario.longitud, latitudeDelta: 0.05, longitudeDelta: 0.05 }
    : { latitude: -32.2231, longitude: -58.1489, latitudeDelta: 0.08, longitudeDelta: 0.08 }; // centro de Colón por defecto

  return (
    <View style={styles.contenedor}>
      <MapView
        style={StyleSheet.absoluteFill}
        provider={PROVIDER_GOOGLE}
        initialRegion={regionInicial}
        showsUserLocation={Boolean(posicionUsuario)}
        showsMyLocationButton
      >
        {lugares.map((lugar) => (
          <Marker
            key={lugar.id}
            coordinate={{ latitude: lugar.coordenadas.latitud, longitude: lugar.coordenadas.longitud }}
            title={lugar.nombre}
            description={lugar.descripcionCorta}
            pinColor={colorPorCategoria(lugar.categoriaId)}
            onCalloutPress={() => router.push(`/lugar/${lugar.id}`)}
          />
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, minHeight: 260, borderRadius: 12, overflow: 'hidden' },
});
