// PERSONA 2 — Detalle de lugar. Acá se integran los 3 contratos con el
// resto del equipo: BotonFavorito (P1), ReproductorAudioguia (P4), y el
// botón "Registrar visita" que navega al flujo de cámara/QR (P3).

import { useEffect, useState } from 'react';
import { View, Text, Image, ScrollView, StyleSheet, Pressable, Linking } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import type { Lugar } from '@/tipos';
import { obtenerLugarPorId } from '@/servicios/lugares';
import { useUbicacion } from '@/hooks/useUbicacion';
import { distanciaALugar } from '@/servicios/ubicacion';
import { formatearDistancia, calcularDistanciaMetros } from '@/utils/distancia';
import { estaAbiertoAhora } from '@/utils/fechas';
import { FlechaDireccion } from '@/componentes/FlechaDireccion';
import { BotonFavorito } from '@/componentes/BotonFavorito'; // Persona 1
import { ReproductorAudioguia } from '@/componentes/ReproductorAudioguia'; // Persona 4
import { useAuth } from '@/hooks/useAuth'; // Persona 1

const DISTANCIA_LEJOS_METROS = 300; // a partir de acá se muestra la flecha en vez de asumir que se ve el cartel

export default function DetalleLugar() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { usuario } = useAuth();
  const { posicion } = useUbicacion(true); // seguimiento en vivo: útil para la flecha

  const [lugar, setLugar] = useState<Lugar | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const respuesta = await obtenerLugarPorId(id);
      if ('error' in respuesta) setError(respuesta.error.mensaje);
      else setLugar(respuesta.datos);
    })();
  }, [id]);

  if (error) return <Text style={styles.error}>{error}</Text>;
  if (!lugar) return <Text style={styles.cargando}>Cargando…</Text>;

  const { abierto, horarioHoy } = estaAbiertoAhora(lugar.horarios);
  const distancia = posicion ? distanciaALugar(lugar, posicion) : null;
  const lejosYSinCartel = distancia !== null && distancia > DISTANCIA_LEJOS_METROS;

  const abrirComoLlegar = () => {
    const { latitud, longitud } = lugar.coordenadas;
    Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${latitud},${longitud}&travelmode=walking`);
  };

  return (
    <ScrollView style={styles.contenedor}>
      {lugar.imagenes[0] ? (
        <Image source={{ uri: lugar.imagenes[0] }} style={styles.imagen} />
      ) : (
        <View style={[styles.imagen, styles.imagenPlaceholder]} />
      )}

      <View style={styles.body}>
        <View style={styles.filaTitulo}>
          <Text style={styles.nombre}>{lugar.nombre}</Text>
          {usuario && <BotonFavorito usuarioId={usuario.id} lugarId={lugar.id} />}
        </View>

        <Text style={styles.estado}>
          {horarioHoy
            ? `${abierto ? 'Abierto ahora' : 'Cerrado ahora'} · ${horarioHoy.abre} a ${horarioHoy.cierra}`
            : 'Sin horario para hoy'}
        </Text>

        {distancia !== null && <Text style={styles.distancia}>A {formatearDistancia(distancia)} de donde estás</Text>}

        <Text style={styles.descripcion}>{lugar.descripcion}</Text>

        {lugar.telefono && <Text style={styles.dato}>📞 {lugar.telefono}</Text>}
        {lugar.precioEntrada !== null && (
          <Text style={styles.dato}>💲 {lugar.precioEntrada === 0 ? 'Entrada gratuita' : `$${lugar.precioEntrada}`}</Text>
        )}
        {lugar.accesible && <Text style={styles.dato}>♿ Accesible para silla de ruedas</Text>}

        {/* CONTRATO con Persona 4: si audioguia es null, no renderiza nada */}
        <ReproductorAudioguia audioguia={lugar.audioguia} />

        {lejosYSinCartel && posicion && <FlechaDireccion lugar={lugar} posicionUsuario={posicion} />}

        <Pressable style={styles.boton} onPress={abrirComoLlegar}>
          <Text style={styles.botonTexto}>Cómo llegar</Text>
        </Pressable>

        <Pressable
          style={[styles.boton, styles.botonSecundario]}
          onPress={() => router.push({ pathname: '/registrar-visita', params: { lugarId: lugar.id } })}
        >
          <Text style={styles.botonTexto}>Registrar visita</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: '#fff' },
  cargando: { padding: 24, fontSize: 16 },
  error: { padding: 24, fontSize: 16, color: '#c53030' },
  imagen: { width: '100%', height: 220 },
  imagenPlaceholder: { backgroundColor: '#e2e8f0' },
  body: { padding: 16 },
  filaTitulo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nombre: { fontSize: 24, fontWeight: '800', color: '#1a202c', flex: 1 },
  estado: { fontSize: 14, color: '#2f855a', fontWeight: '600', marginTop: 4 },
  distancia: { fontSize: 14, color: '#2E86AB', marginTop: 2 },
  descripcion: { fontSize: 15, color: '#2d3748', marginTop: 12, lineHeight: 22 },
  dato: { fontSize: 15, color: '#2d3748', marginTop: 8 },
  boton: { backgroundColor: '#2E86AB', padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 12 },
  botonSecundario: { backgroundColor: '#1B998B' },
  botonTexto: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
