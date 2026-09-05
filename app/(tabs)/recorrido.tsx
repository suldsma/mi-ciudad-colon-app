// PERSONA 3 — Mi recorrido completo, en orden, con fotos.

import { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, Image, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import type { Visita } from '@/tipos';
import { obtenerVisitas, sincronizarVisitasPendientes } from '@/servicios/visitas';
import { useAuth } from '@/hooks/useAuth';
import { formatearFechaCorta, formatearHora } from '@/utils/fechas';

export default function MiRecorrido() {
  const { usuario } = useAuth();
  const [visitas, setVisitas] = useState<Visita[]>([]);

  const cargar = useCallback(() => {
    if (!usuario) return;
    setVisitas(obtenerVisitas(usuario.id));
    sincronizarVisitasPendientes(); // intenta subir pendientes cada vez que se entra a la pantalla
  }, [usuario]);

  useFocusEffect(cargar);

  if (!usuario) {
    return (
      <SafeAreaView style={styles.contenedor}>
        <Text style={styles.texto}>Ingresá para ver tu recorrido.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.contenedor} edges={['top']}>
      <Text style={styles.titulo}>Mi recorrido</Text>
      <FlatList
        data={visitas}
        keyExtractor={(v) => v.id}
        ListEmptyComponent={<Text style={styles.texto}>Todavía no registraste ninguna visita.</Text>}
        renderItem={({ item }) => (
          <View style={styles.tarjeta}>
            {item.fotoUri && <Image source={{ uri: item.fotoUri }} style={styles.foto} />}
            <View style={styles.info}>
              <Text style={styles.fecha}>{formatearFechaCorta(item.fechaHora)} · {formatearHora(item.fechaHora)}</Text>
              {item.nota && <Text style={styles.nota}>{item.nota}</Text>}
              {!item.sincronizada && <Text style={styles.pendiente}>Pendiente de sincronizar</Text>}
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: '#f7fafc', paddingHorizontal: 16 },
  titulo: { fontSize: 24, fontWeight: '800', marginVertical: 12, color: '#1a202c' },
  texto: { fontSize: 15, color: '#4a5568', marginTop: 20, textAlign: 'center' },
  tarjeta: { flexDirection: 'row', gap: 12, backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 10 },
  foto: { width: 64, height: 64, borderRadius: 8 },
  info: { flex: 1, justifyContent: 'center' },
  fecha: { fontWeight: '700', color: '#1a202c' },
  nota: { color: '#4a5568', marginTop: 2 },
  pendiente: { color: '#c05621', fontSize: 12, marginTop: 4 },
});
