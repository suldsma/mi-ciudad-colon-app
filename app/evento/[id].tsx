// PERSONA 4 — Detalle de evento, con opción de guardarlo para recibir aviso.

import { useEffect, useState } from 'react';
import { View, Text, Image, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import type { Evento } from '@/tipos';
import { obtenerEventoPorId, guardarEventoParaAviso, eventoEstaGuardado } from '@/servicios/eventos';
import { programarRecordatorioEvento, solicitarPermisoNotificaciones } from '@/servicios/notificaciones';
import { useAuth } from '@/hooks/useAuth';
import { formatearFechaCorta, formatearHora } from '@/utils/fechas';

export default function DetalleEvento() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { usuario } = useAuth();
  const [evento, setEvento] = useState<Evento | null>(null);
  const [guardado, setGuardado] = useState(false);

  useEffect(() => {
    obtenerEventoPorId(id).then((r) => {
      if ('datos' in r) {
        setEvento(r.datos);
        if (usuario) setGuardado(eventoEstaGuardado(r.datos.id, usuario.id));
      }
    });
  }, [id, usuario]);

  if (!evento) return <Text style={styles.cargando}>Cargando…</Text>;

  const guardarYAvisar = async () => {
    if (!usuario) return;
    guardarEventoParaAviso(evento.id, usuario.id);
    const permiso = await solicitarPermisoNotificaciones();
    if (permiso) await programarRecordatorioEvento(evento);
    setGuardado(true);
  };

  return (
    <ScrollView style={styles.contenedor}>
      {evento.imagenUrl && <Image source={{ uri: evento.imagenUrl }} style={styles.imagen} />}
      <View style={styles.body}>
        <Text style={styles.titulo}>{evento.titulo}</Text>
        <Text style={styles.fecha}>
          {formatearFechaCorta(evento.inicio)} · {formatearHora(evento.inicio)}
          {evento.fin ? ` a ${formatearHora(evento.fin)}` : ''}
        </Text>
        <Text style={styles.dato}>
          {evento.precio === 0 ? 'Entrada gratuita' : evento.precio ? `$${evento.precio}` : 'Precio a confirmar'}
        </Text>
        <Text style={styles.dato}>{evento.direccionLibre ?? 'Ver ubicación en el lugar asociado'}</Text>
        <Text style={styles.descripcion}>{evento.descripcion}</Text>

        {evento.estado !== 'programado' && (
          <Text style={styles.avisoEstado}>
            Este evento fue {evento.estado === 'cancelado' ? 'cancelado' : 'suspendido'}.
          </Text>
        )}

        {usuario && evento.estado === 'programado' && (
          <Pressable style={styles.boton} onPress={guardarYAvisar} disabled={guardado}>
            <Text style={styles.botonTexto}>{guardado ? 'Ya te vamos a avisar' : 'Guardar y avisarme'}</Text>
          </Pressable>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: '#fff' },
  cargando: { padding: 24 },
  imagen: { width: '100%', height: 200 },
  body: { padding: 16 },
  titulo: { fontSize: 22, fontWeight: '800', color: '#1a202c' },
  fecha: { fontSize: 15, color: '#2E86AB', fontWeight: '600', marginTop: 6 },
  dato: { fontSize: 15, color: '#2d3748', marginTop: 8 },
  descripcion: { fontSize: 15, color: '#2d3748', marginTop: 12, lineHeight: 22 },
  avisoEstado: { fontSize: 15, color: '#c53030', fontWeight: '700', marginTop: 12 },
  boton: { backgroundColor: '#2E86AB', padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 16 },
  botonTexto: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
