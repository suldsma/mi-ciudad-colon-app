// PERSONA 2 — Pantalla de inicio: mapa + "cerca tuyo", tal como la dibujó
// la directora de Turismo en el PRD.

import { useEffect, useState, useMemo } from 'react';
import { View, Text, FlatList, StyleSheet, TextInput, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Lugar, Categoria } from '@/tipos';
import { obtenerLugares } from '@/servicios/lugares';
import { obtenerCategorias } from '@/servicios/categorias';
import { ordenarPorDistancia, distanciaALugar } from '@/servicios/ubicacion';
import { useUbicacion } from '@/hooks/useUbicacion';
import { MapaLugares } from '@/componentes/MapaLugares';
import { TarjetaLugar } from '@/componentes/TarjetaLugar';

export default function PantallaMapa() {
  const [lugares, setLugares] = useState<Lugar[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Sin seguimiento en vivo acá (alto consumo de batería); alcanza con la
  // posición inicial. La flecha de dirección sí usa seguimiento en vivo.
  const { posicion, permisoConcedido } = useUbicacion(false);

  useEffect(() => {
    (async () => {
      const [respLugares, respCategorias] = await Promise.all([obtenerLugares(), obtenerCategorias()]);
      if ('error' in respLugares) setError(respLugares.error.mensaje);
      else setLugares(respLugares.datos);
      if ('datos' in respCategorias) setCategorias(respCategorias.datos);
      setCargando(false);
    })();
  }, []);

  const lugaresFiltrados = useMemo(() => {
    const base = categoriaSeleccionada
      ? lugares.filter((l) => l.categoriaId === categoriaSeleccionada)
      : lugares;
    return posicion ? ordenarPorDistancia(base, posicion) : base;
  }, [lugares, categoriaSeleccionada, posicion]);

  const cercaTuyo = posicion ? lugaresFiltrados.slice(0, 3) : [];

  return (
    <SafeAreaView style={styles.contenedor} edges={['top']}>
      <Text style={styles.titulo}>Colón</Text>

      {/* El PRD pide explícitamente: si niega el permiso, la app sigue andando */}
      {permisoConcedido === false && (
        <Text style={styles.avisoPermiso}>
          No tenemos tu ubicación. Podés seguir viendo el mapa y los lugares igual.
        </Text>
      )}

      <View style={styles.filtros}>
        <FlatList
          horizontal
          data={categorias}
          keyExtractor={(c) => c.id}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => setCategoriaSeleccionada(categoriaSeleccionada === item.id ? null : item.id)}
              style={[styles.chip, categoriaSeleccionada === item.id && { backgroundColor: item.color }]}
            >
              <Text style={[styles.chipTexto, categoriaSeleccionada === item.id && styles.chipTextoActivo]}>
                {item.nombre}
              </Text>
            </Pressable>
          )}
        />
      </View>

      {error && <Text style={styles.error}>{error}</Text>}

      <MapaLugares lugares={lugaresFiltrados} categorias={categorias} posicionUsuario={posicion} />

      {posicion && (
        <View style={styles.cercaTuyo}>
          <Text style={styles.subtitulo}>Cerca tuyo</Text>
          {cercaTuyo.map((lugar) => (
            <TarjetaLugar key={lugar.id} lugar={lugar} distanciaMetros={distanciaALugar(lugar, posicion)} />
          ))}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: '#f7fafc', paddingHorizontal: 16 },
  titulo: { fontSize: 28, fontWeight: '800', color: '#1a202c', marginBottom: 8 },
  avisoPermiso: { fontSize: 13, color: '#975A16', backgroundColor: '#FEFCBF', padding: 8, borderRadius: 8, marginBottom: 8 },
  filtros: { marginBottom: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: '#e2e8f0', marginRight: 8 },
  chipTexto: { color: '#2d3748', fontWeight: '600' },
  chipTextoActivo: { color: '#fff' },
  error: { color: '#c53030', marginBottom: 8 },
  subtitulo: { fontSize: 18, fontWeight: '700', marginVertical: 10, color: '#1a202c' },
  cercaTuyo: { paddingBottom: 16 },
});
