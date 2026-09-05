// PERSONA 1 — Botón de favorito reutilizado en la tarjeta y en el detalle.

import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import IonIcon from '@react-native-vector-icons/ionicons';
import * as Haptics from 'expo-haptics';
import { alternarFavorito, esFavorito } from '@/servicios/favoritos';

interface Props {
  usuarioId: string;
  lugarId: string;
}

export function BotonFavorito({ usuarioId, lugarId }: Props) {
  const [activo, setActivo] = useState(() => esFavorito(usuarioId, lugarId));

  const alTocar = () => {
    const nuevoEstado = alternarFavorito(usuarioId, lugarId);
    setActivo(nuevoEstado);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <Pressable onPress={alTocar} style={styles.boton} accessibilityLabel="Marcar como favorito">
      <IonIcon name={activo ? 'star' : 'star-outline'} size={24} color="#F3A712" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  boton: { padding: 6 },
});
