// PERSONA 2 — Hook de ubicación reutilizable por cualquier pantalla.

import { useEffect, useState } from 'react';
import type { Coordenadas } from '@/tipos';
import { obtenerPosicionActual, suscribirseAPosicion } from '@/servicios/ubicacion';

interface ResultadoUseUbicacion {
  posicion: Coordenadas | null;
  permisoConcedido: boolean | null; // null = todavía no se sabe
  cargando: boolean;
}

export function useUbicacion(seguirEnVivo = false): ResultadoUseUbicacion {
  const [posicion, setPosicion] = useState<Coordenadas | null>(null);
  const [permisoConcedido, setPermisoConcedido] = useState<boolean | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let cancelado = false;
    let cancelarSuscripcion: (() => void) | null = null;

    (async () => {
      const inicial = await obtenerPosicionActual();
      if (cancelado) return;
      setPermisoConcedido(inicial.permisoConcedido);
      setPosicion(inicial.posicion);
      setCargando(false);

      if (seguirEnVivo && inicial.permisoConcedido) {
        cancelarSuscripcion = await suscribirseAPosicion((nuevaPosicion) => {
          if (!cancelado) setPosicion(nuevaPosicion);
        });
      }
    })();

    return () => {
      cancelado = true;
      cancelarSuscripcion?.();
    };
  }, [seguirEnVivo]);

  return { posicion, permisoConcedido, cargando };
}
