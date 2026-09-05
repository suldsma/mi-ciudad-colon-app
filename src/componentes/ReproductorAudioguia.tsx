// PERSONA 4 — Reproductor de audioguías.
// CONTRATO con Persona 2: este componente se monta tal cual dentro del
// detalle de lugar. Si `audioguia` es null, no renderiza nada (el lugar
// simplemente no tiene audioguía).

import { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useAudioPlayer, useAudioPlayerStatus, setAudioModeAsync } from 'expo-audio';
import IonIcon from '@react-native-vector-icons/ionicons';
import type { Audioguia } from '@/tipos';
import { descargarYcachear, obtenerRutaLocal } from '@/servicios/almacenamientoArchivos'; // CONTRATO con Persona 3

interface Props {
  audioguia: Audioguia | null;
}

function formatearTiempo(segundos: number): string {
  const m = Math.floor(segundos / 60);
  const s = Math.floor(segundos % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function ReproductorAudioguia({ audioguia }: Props) {
  const [uriLocal, setUriLocal] = useState<string | null>(null);
  const reproductor = useAudioPlayer(uriLocal ?? undefined);
  const estado = useAudioPlayerStatus(reproductor);

  useEffect(() => {
    // Permite seguir escuchando con la pantalla apagada y el celular en el bolsillo.
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true });
  }, []);

  useEffect(() => {
    if (!audioguia) return;
    const local = obtenerRutaLocal(audioguia.url, 'audioguias');
    if (local) {
      setUriLocal(local);
    } else {
      descargarYcachear(audioguia.url, 'audioguias').then(setUriLocal);
    }
  }, [audioguia]);

  if (!audioguia) return null;

  const alTocarPlayPausa = () => {
    if (estado.playing) reproductor.pause();
    else reproductor.play();
  };

  const restante = audioguia.duracionSegundos - (estado.currentTime ?? 0);

  return (
    <View style={styles.contenedor}>
      <Pressable onPress={alTocarPlayPausa} style={styles.botonPlay}>
        <IonIcon name={estado.playing ? 'pause' : 'play'} size={22} color="#fff" />
      </Pressable>
      <View style={styles.info}>
        <Text style={styles.titulo}>Audioguía</Text>
        <Text style={styles.tiempo}>
          {uriLocal ? `Faltan ${formatearTiempo(Math.max(restante, 0))}` : 'Descargando para uso sin señal…'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#1B998B', borderRadius: 12, padding: 12, marginVertical: 8,
  },
  botonPlay: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center', justifyContent: 'center',
  },
  info: { flex: 1 },
  titulo: { color: '#fff', fontWeight: '700', fontSize: 15 },
  tiempo: { color: '#e6fffa', fontSize: 13 },
});
