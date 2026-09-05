// PERSONA 1 — Perfil, lista de favoritos y preferencias.

import { useCallback, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import type { Lugar } from '@/tipos';
import { useAuth } from '@/hooks/useAuth';
import { obtenerFavoritos } from '@/servicios/favoritos';
import { obtenerLugares } from '@/servicios/lugares';
import { TarjetaLugar } from '@/componentes/TarjetaLugar';

export default function Yo() {
  const router = useRouter();
  const { usuario, logout } = useAuth();
  const [lugaresFavoritos, setLugaresFavoritos] = useState<Lugar[]>([]);

  useFocusEffect(
    useCallback(() => {
      if (!usuario) return;
      (async () => {
        const favoritos = obtenerFavoritos(usuario.id);
        const respuesta = await obtenerLugares();
        if ('datos' in respuesta) {
          const idsFavoritos = new Set(favoritos.map((f) => f.lugarId));
          setLugaresFavoritos(respuesta.datos.filter((l) => idsFavoritos.has(l.id)));
        }
      })();
    }, [usuario])
  );

  if (!usuario) {
    return (
      <SafeAreaView style={styles.contenedor}>
        <Text style={styles.texto}>Ingresá para guardar tus favoritos y tu recorrido.</Text>
        <Pressable style={styles.boton} onPress={() => router.push('/login')}>
          <Text style={styles.botonTexto}>Ingresar</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.contenedor} edges={['top']}>
      <Text style={styles.titulo}>{usuario.nombre}</Text>
      <Text style={styles.email}>{usuario.email}</Text>

      <View style={styles.fila}>
        <Text style={styles.label}>Avisarme cuando esté cerca de un lugar</Text>
        <Switch value={usuario.preferencias.avisarProximidad} disabled />
      </View>

      <Text style={styles.subtitulo}>Favoritos</Text>
      <FlatList
        data={lugaresFavoritos}
        keyExtractor={(l) => l.id}
        renderItem={({ item }) => <TarjetaLugar lugar={item} />}
        ListEmptyComponent={<Text style={styles.texto}>Todavía no marcaste favoritos.</Text>}
      />

      <Pressable style={styles.botonSecundario} onPress={logout}>
        <Text style={styles.botonTextoSecundario}>Cerrar sesión</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: '#f7fafc', paddingHorizontal: 16 },
  titulo: { fontSize: 24, fontWeight: '800', marginTop: 12, color: '#1a202c' },
  email: { fontSize: 14, color: '#4a5568', marginBottom: 12 },
  fila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
  label: { fontSize: 15, color: '#2d3748', flex: 1, marginRight: 8 },
  subtitulo: { fontSize: 18, fontWeight: '700', marginTop: 16, marginBottom: 8, color: '#1a202c' },
  texto: { fontSize: 15, color: '#4a5568', marginTop: 20, textAlign: 'center' },
  boton: { backgroundColor: '#2E86AB', padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 12 },
  botonTexto: { color: '#fff', fontWeight: '700', fontSize: 16 },
  botonSecundario: { padding: 12, alignItems: 'center', marginTop: 8 },
  botonTextoSecundario: { color: '#c53030', fontWeight: '600' },
});
