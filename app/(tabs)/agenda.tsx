// PERSONA 4 — Agenda de eventos por día, empezando por hoy.

import { useEffect, useState } from 'react';
import { View, Text, SectionList, StyleSheet, Image, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import type { Evento } from '@/tipos';
import { obtenerEventos, agruparEventosPorDia } from '@/servicios/eventos';
import { formatearFechaCorta, formatearHora } from '@/utils/fechas';

export default function Agenda() {
  const router = useRouter();
  const [eventos, setEventos] = useState<Evento[]>([]);

  useEffect(() => {
    obtenerEventos().then((r) => {
      if ('datos' in r) setEventos(r.datos);
    });
  }, []);

  const secciones = Array.from(agruparEventosPorDia(eventos).entries()).map(([fecha, items]) => ({
    title: formatearFechaCorta(items[0].inicio),
    data: items,
  }));

  return (
    <SafeAreaView style={styles.contenedor} edges={['top']}>
      <Text style={styles.titulo}>Agenda</Text>
      <SectionList
        sections={secciones}
        keyExtractor={(item) => item.id}
        renderSectionHeader={({ section }) => <Text style={styles.seccion}>{section.title}</Text>}
        renderItem={({ item }) => (
          <Pressable style={styles.tarjeta} onPress={() => router.push(`/evento/${item.id}`)}>
            {item.imagenUrl && <Image source={{ uri: item.imagenUrl }} style={styles.imagen} />}
            <View style={styles.info}>
              <Text style={styles.tituloEvento} numberOfLines={1}>{item.titulo}</Text>
              <Text style={styles.hora}>{formatearHora(item.inicio)}</Text>
              {item.estado !== 'programado' && (
                <Text style={styles.estadoAviso}>
                  {item.estado === 'cancelado' ? 'Cancelado' : item.estado === 'suspendido' ? 'Suspendido' : 'Finalizado'}
                </Text>
              )}
            </View>
          </Pressable>
        )}
        ListEmptyComponent={<Text style={styles.texto}>No hay eventos próximos.</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: '#f7fafc', paddingHorizontal: 16 },
  titulo: { fontSize: 24, fontWeight: '800', marginVertical: 12, color: '#1a202c' },
  seccion: { fontSize: 15, fontWeight: '700', color: '#2E86AB', marginTop: 12, marginBottom: 6 },
  tarjeta: { flexDirection: 'row', gap: 12, backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 8 },
  imagen: { width: 56, height: 56, borderRadius: 8 },
  info: { flex: 1, justifyContent: 'center' },
  tituloEvento: { fontWeight: '700', color: '#1a202c' },
  hora: { color: '#4a5568', marginTop: 2 },
  estadoAviso: { color: '#c53030', fontWeight: '700', marginTop: 2 },
  texto: { textAlign: 'center', marginTop: 20, color: '#4a5568' },
});
