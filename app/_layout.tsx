// COMPARTIDO — Layout raíz: inicializa la base de datos local una sola vez.

import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { inicializarDb } from '@/servicios/db';

export default function LayoutRaiz() {
  useEffect(() => {
    inicializarDb();
  }, []);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="lugar/[id]" options={{ headerShown: true, title: '' }} />
      <Stack.Screen name="evento/[id]" options={{ headerShown: true, title: '' }} />
      <Stack.Screen name="registrar-visita" options={{ headerShown: true, title: 'Registrar visita', presentation: 'modal' }} />
      <Stack.Screen name="login" options={{ headerShown: true, title: 'Ingresar' }} />
    </Stack>
  );
}
