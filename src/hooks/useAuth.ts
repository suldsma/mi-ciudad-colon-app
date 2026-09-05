// PERSONA 1 — Hook de sesión, usado por cualquier pantalla que necesite
// saber si hay usuario logueado (favoritos, mi recorrido, agenda guardada).

import { useEffect, useState, useCallback } from 'react';
import type { Usuario } from '@/tipos';
import { estaAutenticado, iniciarSesion, cerrarSesion } from '@/servicios/auth';
import { USUARIO_MOCK } from '@/mocks/usuarios.mock';

export function useAuth() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    (async () => {
      const logueado = await estaAutenticado();
      setUsuario(logueado ? USUARIO_MOCK : null);
      setCargando(false);
    })();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const respuesta = await iniciarSesion(email, password);
    if ('datos' in respuesta) setUsuario(respuesta.datos);
    return respuesta;
  }, []);

  const logout = useCallback(async () => {
    await cerrarSesion();
    setUsuario(null);
  }, []);

  return { usuario, cargando, login, logout };
}
