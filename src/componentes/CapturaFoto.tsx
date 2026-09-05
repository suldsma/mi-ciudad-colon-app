// PERSONA 3 — Cámara: foto de la visita y lectura de QR del cartel.
// Si se escanea un QR roto o de otra ciudad, la app no debe romperse
// (requisito explícito del PRD): se resuelve mostrando un aviso, nunca
// una excepción sin capturar.

import { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { obtenerLugarPorCodigoQr } from '@/servicios/lugares';

interface Props {
  modo: 'foto' | 'qr';
  onFotoTomada?: (uri: string) => void;
  onLugarEscaneado?: (lugarId: string) => void;
}

export function CapturaFoto({ modo, onFotoTomada, onLugarEscaneado }: Props) {
  const [permiso, solicitarPermiso] = useCameraPermissions();
  const [yaEscaneado, setYaEscaneado] = useState(false);

  if (!permiso) return <View style={styles.contenedor} />;

  if (!permiso.granted) {
    return (
      <View style={styles.contenedor}>
        <Text style={styles.texto}>Necesitamos acceso a la cámara para esto.</Text>
        <Pressable style={styles.boton} onPress={solicitarPermiso}>
          <Text style={styles.botonTexto}>Dar permiso</Text>
        </Pressable>
      </View>
    );
  }

  const alEscanear = async (resultado: { data: string }) => {
    if (yaEscaneado) return; // evita disparar el mismo QR varias veces seguidas
    setYaEscaneado(true);

    const respuesta = await obtenerLugarPorCodigoQr(resultado.data);
    if ('error' in respuesta) {
      Alert.alert('Código no reconocido', 'Este QR no corresponde a ningún lugar de Colón.', [
        { text: 'Entendido', onPress: () => setYaEscaneado(false) },
      ]);
      return;
    }
    onLugarEscaneado?.(respuesta.datos.id);
  };

  const elegirDeGaleria = async () => {
    const resultado = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (!resultado.canceled) onFotoTomada?.(resultado.assets[0].uri);
  };

  return (
    <View style={styles.contenedor}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={modo === 'qr' ? { barcodeTypes: ['qr'] } : undefined}
        onBarcodeScanned={modo === 'qr' ? alEscanear : undefined}
      />
      {modo === 'foto' && (
        <Pressable style={styles.botonGaleria} onPress={elegirDeGaleria}>
          <Text style={styles.botonTexto}>Elegir de la galería</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, minHeight: 320, borderRadius: 12, overflow: 'hidden', backgroundColor: '#000' },
  texto: { color: '#fff', textAlign: 'center', margin: 16 },
  boton: { backgroundColor: '#2E86AB', padding: 12, borderRadius: 8, alignSelf: 'center' },
  botonGaleria: {
    position: 'absolute', bottom: 16, alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20,
  },
  botonTexto: { color: '#fff', fontWeight: '600' },
});
