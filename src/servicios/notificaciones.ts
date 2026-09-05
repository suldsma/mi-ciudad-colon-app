// PERSONA 4 — Notificaciones. Un aviso por lugar y por día como máximo
// (requisito explícito del PRD: nada de "máquina de notificaciones").

import * as Notifications from 'expo-notifications';
import type { Coordenadas, Evento, Lugar } from '@/tipos';
import { estaCerca } from './ubicacion'; // CONTRATO con Persona 2

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const avisosEnviadosHoy = new Set<string>(); // clave: `${lugarId}-${fechaDeHoy}`

export async function solicitarPermisoNotificaciones(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

// Se llama cada vez que se actualiza la posición del usuario (ver useUbicacion
// de Persona 2). Si está cerca de un lugar favorito/de interés, avisa una
// sola vez por día para ese lugar.
export async function chequearProximidadYNotificar(
  lugares: Lugar[],
  posicion: Coordenadas,
  radioMetros: number
): Promise<void> {
  const hoy = new Date().toISOString().slice(0, 10);

  for (const lugar of lugares) {
    if (!estaCerca(lugar, posicion, radioMetros)) continue;

    const clave = `${lugar.id}-${hoy}`;
    if (avisosEnviadosHoy.has(clave)) continue;
    avisosEnviadosHoy.add(clave);

    await Notifications.scheduleNotificationAsync({
      content: { title: 'Estás cerca', body: `${lugar.nombre} está a pocos metros tuyo.` },
      trigger: null, // inmediata
    });
  }
}

export async function programarRecordatorioEvento(evento: Evento): Promise<void> {
  const inicio = new Date(evento.inicio);
  const disparo = new Date(inicio.getTime() - 30 * 60 * 1000); // 30 min antes
  if (disparo.getTime() <= Date.now()) return; // ya pasó, no tiene sentido programarlo

  await Notifications.scheduleNotificationAsync({
    content: { title: evento.titulo, body: 'Empieza en 30 minutos.' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: disparo },
  });
}

// Si el municipio marca el evento como cancelado/suspendido, quien lo
// guardó tiene que enterarse (requisito explícito del PRD).
export async function notificarCambioDeEstado(evento: Evento): Promise<void> {
  if (evento.estado !== 'cancelado' && evento.estado !== 'suspendido') return;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: evento.titulo,
      body: evento.estado === 'cancelado' ? 'Este evento fue cancelado.' : 'Este evento fue suspendido.',
    },
    trigger: null,
  });
}
