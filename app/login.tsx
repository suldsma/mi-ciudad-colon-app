// PERSONA 1 — Login. El PRD pide explícitamente que mirar el mapa y los
// lugares NO requiera cuenta; esta pantalla solo se usa para guardar cosas.

import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';
import { reingresoConBiometria } from '@/servicios/auth';

export default function Login() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const alIngresar = async () => {
    const respuesta = await login(email, password);
    if ('error' in respuesta) setError(respuesta.error.mensaje);
    else router.back();
  };

  const alIngresarConBiometria = async () => {
    const respuesta = await reingresoConBiometria();
    if ('error' in respuesta) setError(respuesta.error.mensaje);
    else router.back();
  };

  return (
    <View style={styles.contenedor}>
      <Text style={styles.titulo}>Ingresá para guardar favoritos y tu recorrido</Text>
      {error && <Text style={styles.error}>{error}</Text>}
      <TextInput 
        style={styles.input} 
        placeholder="Correo electrónico" 
        placeholderTextColor="#999"
        autoCapitalize="none" 
        value={email} 
        onChangeText={setEmail} 
      />
      <TextInput 
        style={styles.input} 
        placeholder="Contraseña" 
        placeholderTextColor="#999"
        secureTextEntry 
        value={password} 
        onChangeText={setPassword} 
      />
      <Pressable style={styles.boton} onPress={alIngresar}>
        <Text style={styles.botonTexto}>Ingresar</Text>
      </Pressable>
      <Pressable style={styles.botonSecundario} onPress={alIngresarConBiometria}>
        <Text style={styles.botonTextoSecundario}>Entrar con huella o rostro</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, padding: 24, justifyContent: 'center', gap: 12, backgroundColor: '#fff' },
  titulo: { fontSize: 19, fontWeight: '700', color: '#1a202c', marginBottom: 8, textAlign: 'center' },
  error: { color: '#c53030', textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#cbd5e0', borderRadius: 10, padding: 14, fontSize: 16 },
  boton: { backgroundColor: '#2E86AB', padding: 14, borderRadius: 10, alignItems: 'center' },
  botonTexto: { color: '#fff', fontWeight: '700', fontSize: 16 },
  botonSecundario: { padding: 12, alignItems: 'center' },
  botonTextoSecundario: { color: '#2E86AB', fontWeight: '600' },
});