// PERSONA 3 — Registrar visita: QR, GPS o manual, con foto y nota.

import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Image, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { CapturaFoto } from '@/componentes/CapturaFoto';
import { registrarVisita } from '@/servicios/visitas';
import { guardarFotoDeVisita } from '@/servicios/almacenamientoArchivos';
import { useAuth } from '@/hooks/useAuth';
import type { OrigenVisita } from '@/tipos';

export default function RegistrarVisita() {
  const { lugarId } = useLocalSearchParams<{ lugarId: string }>();
  const router = useRouter();
  const { usuario } = useAuth();

  const [paso, setPaso] = useState<'elegirOrigen' | 'foto' | 'nota'>('elegirOrigen');
  const [origen, setOrigen] = useState<OrigenVisita>('manual');
  const [fotoUriTemporal, setFotoUriTemporal] = useState<string | null>(null);
  const [nota, setNota] = useState('');

  if (!usuario) {
    return (
      <View style={styles.contenedor}>
        <Text style={styles.texto}>Necesitás una cuenta para registrar tu recorrido.</Text>
        <Pressable style={styles.boton} onPress={() => router.push('/login')}>
          <Text style={styles.botonTexto}>Ingresar</Text>
        </Pressable>
      </View>
    );
  }

  const confirmar = async () => {
    let fotoFinal: string | null = null;
    if (fotoUriTemporal) {
      const idTemporal = 'temp-' + Date.now();
      fotoFinal = await guardarFotoDeVisita(fotoUriTemporal, idTemporal);
    }

    registrarVisita({
      usuarioId: usuario.id,
      lugarId: lugarId!,
      origen,
      fotoUri: fotoFinal,
      nota: nota.trim() || null,
    });

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.replace('/(tabs)/recorrido');
  };

  if (paso === 'elegirOrigen') {
    return (
      <View style={styles.contenedor}>
        <Text style={styles.titulo}>¿Cómo querés registrar la visita?</Text>
        <Pressable style={styles.boton} onPress={() => { setOrigen('qr'); setPaso('foto'); }}>
          <Text style={styles.botonTexto}>Escanear el QR del cartel</Text>
        </Pressable>
        <Pressable style={styles.boton} onPress={() => { setOrigen('gps'); setPaso('foto'); }}>
          <Text style={styles.botonTexto}>Estoy físicamente acá (GPS)</Text>
        </Pressable>
        <Pressable style={styles.boton} onPress={() => { setOrigen('manual'); setPaso('foto'); }}>
          <Text style={styles.botonTexto}>Cargar a mano</Text>
        </Pressable>
      </View>
    );
  }

  if (paso === 'foto') {
    return (
      <View style={styles.contenedor}>
        <Text style={styles.titulo}>Sacá una foto del lugar (opcional)</Text>
        <CapturaFoto modo="foto" onFotoTomada={(uri) => { setFotoUriTemporal(uri); setPaso('nota'); }} />
        <Pressable style={styles.botonSecundario} onPress={() => setPaso('nota')}>
          <Text style={styles.botonTextoSecundario}>Saltear foto</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.contenedor}>
      <Text style={styles.titulo}>Contanos algo de tu visita (opcional)</Text>
      {fotoUriTemporal && <Image source={{ uri: fotoUriTemporal }} style={styles.previewFoto} />}
      <TextInput
        style={styles.input}
        placeholder="Ej: Hacía 38 grados pero valió la pena"
        value={nota}
        onChangeText={setNota}
        multiline
      />
      <Pressable style={styles.boton} onPress={confirmar}>
        <Text style={styles.botonTexto}>Guardar visita</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, padding: 20, gap: 12, backgroundColor: '#fff' },
  titulo: { fontSize: 19, fontWeight: '700', color: '#1a202c', marginBottom: 8 },
  texto: { fontSize: 16, color: '#2d3748', marginBottom: 12 },
  boton: { backgroundColor: '#2E86AB', padding: 14, borderRadius: 10, alignItems: 'center' },
  botonTexto: { color: '#fff', fontWeight: '700', fontSize: 16 },
  botonSecundario: { padding: 12, alignItems: 'center' },
  botonTextoSecundario: { color: '#2E86AB', fontWeight: '600' },
  input: { borderWidth: 1, borderColor: '#cbd5e0', borderRadius: 10, padding: 12, minHeight: 80, textAlignVertical: 'top' },
  previewFoto: { width: '100%', height: 180, borderRadius: 10 },
});
