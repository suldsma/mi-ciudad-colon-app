# Mi Ciudad Colón

App de guía turística para la Municipalidad de Colón, Entre Ríos.
React Native + Expo (SDK 54) + TypeScript + Expo Router.

> Nota: el proyecto está en SDK 54 porque es la versión que corre la app
> Expo Go actual (instalada desde Play Store/App Store). Si alguna vez
> hace falta bajar de SDK, recordar que `expo-file-system` usa la API
> `File`/`Directory`/`Paths` directo desde la raíz del paquete en SDK 54+,
> pero en SDK 52 esa misma API vivía en `expo-file-system/next`.

## Reparto de tareas

- **Persona 1** — Cuenta, seguridad, favoritos (`expo-secure-store`, `expo-local-authentication`)
- **Persona 2** — Catálogo de lugares y mapa (`expo-location`, `react-native-maps`, `expo-sensors`)
- **Persona 3** — Mi recorrido, cámara y archivos (`expo-camera`, `expo-image-picker`, `expo-file-system`)
- **Persona 4** — Agenda de eventos y audioguías (`expo-notifications`, `expo-audio`)

Compartido: `expo-sqlite` (persistencia), `expo-network` (estado de conexión), Expo Router (navegación).

## Contratos entre módulos (para que nadie pise a nadie)

1. **Audioguía**: Persona 4 expone `<ReproductorAudioguia audioguia={lugar.audioguia} />` en
   `src/componentes/ReproductorAudioguia.tsx`. Persona 2 lo importa tal cual en el detalle de lugar.
2. **Proximidad**: Persona 2 expone `estaCerca(lugar, posicion, radioMetros)` en
   `src/servicios/ubicacion.ts`. Persona 4 lo usa para decidir cuándo notificar.
3. **Caché de archivos**: Persona 3 expone `descargarYcachear(url, carpeta)` en
   `src/servicios/almacenamientoArchivos.ts`. Persona 4 lo usa para pre-descargar audioguías,
   Persona 3 lo usa para fotos de visitas.

## Cómo correr

```bash
npm install
npx expo install   # ajusta versiones exactas a la SDK instalada
npx expo start
```

## Cómo generar el build de entrega

```bash
eas build --platform android --profile preview
```
