// PERSONA 1 — Cuenta y seguridad.
// El token de sesión se guarda SIEMPRE en expo-secure-store, nunca en kv-store.

import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';
import type { Usuario, RespuestaApi } from '@/tipos';
import { USUARIO_MOCK } from '@/mocks/usuarios.mock';

const CLAVE_TOKEN = 'mi_ciudad_colon_token';

function demora<T>(valor: T, ms = 400): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(valor), ms));
}

export async function iniciarSesion(email: string, password: string): Promise<RespuestaApi<Usuario>> {
  if (!email || !password) {
    return { error: { codigo: 'CREDENCIALES_INVALIDAS', mensaje: 'Ingresá tu email y contraseña.' } };
  }
  // Acá iría el fetch real a la API de la cátedra.
  const usuario = await demora(USUARIO_MOCK);
  await SecureStore.setItemAsync(CLAVE_TOKEN, 'token-simulado-' + usuario.id);
  return { datos: usuario };
}

export async function cerrarSesion(): Promise<void> {
  await SecureStore.deleteItemAsync(CLAVE_TOKEN);
}

export async function obtenerToken(): Promise<string | null> {
  return SecureStore.getItemAsync(CLAVE_TOKEN);
}

export async function estaAutenticado(): Promise<boolean> {
  return (await obtenerToken()) !== null;
}

// Reingreso rápido con huella o rostro, sin volver a pedir contraseña.
export async function reingresoConBiometria(): Promise<RespuestaApi<Usuario>> {
  const disponible = await LocalAuthentication.hasHardwareAsync();
  const tieneDatosGuardados = await LocalAuthentication.isEnrolledAsync();

  if (!disponible || !tieneDatosGuardados) {
    return { error: { codigo: 'BIOMETRIA_NO_DISPONIBLE', mensaje: 'Este dispositivo no tiene huella o rostro configurado.' } };
  }

  const resultado = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Ingresá a Mi Ciudad Colón',
    cancelLabel: 'Cancelar',
  });

  if (!resultado.success) {
    return { error: { codigo: 'BIOMETRIA_FALLIDA', mensaje: 'No se pudo verificar tu identidad.' } };
  }

  const token = await obtenerToken();
  if (!token) {
    return { error: { codigo: 'SIN_SESION_PREVIA', mensaje: 'Iniciá sesión con tu contraseña primero.' } };
  }

  return { datos: USUARIO_MOCK };
}
