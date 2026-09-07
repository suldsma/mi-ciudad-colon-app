# Mi Ciudad Colón

App de guía turística para la Municipalidad de Colón, Entre Ríos.
React Native + Expo (**SDK 54**) + TypeScript + Expo Router.

Trabajo Final Integrador — desarrollado en base al PRD entregado por la cátedra
("Mi Ciudad Colón — Pedido de aplicación móvil").

---

## 1. Reparto de tareas del grupo

| Persona                | Módulo                          | Capacidad de dispositivo propia                          | Pantallas                                           |
| ---------------------- | ------------------------------- | -------------------------------------------------------- | --------------------------------------------------- |
| **Persona 1**          | Cuenta, seguridad, favoritos    | `expo-secure-store` + `expo-local-authentication`        | Login, Perfil ("Yo"), Favoritos                     |
| **Persona 2 (Susana)** | Catálogo de lugares y mapa      | `expo-location` + `react-native-maps` + `expo-sensors`   | Mapa/Home, Listado de lugares, Detalle de lugar     |
| **Persona 3**          | Mi recorrido, cámara y archivos | `expo-camera` + `expo-image-picker` + `expo-file-system` | Registrar visita, Mi recorrido                      |
| **Persona 4**          | Agenda de eventos y audioguías  | `expo-notifications` + `expo-audio`                      | Agenda, Detalle de evento, Reproductor de audioguía |

**Compartido entre todos:** `expo-sqlite` (persistencia local), `expo-network` (estado de conexión),
Expo Router (navegación de tabs), tipos en `src/tipos/`.

### Contratos entre módulos (para no pisarse en la integración)

1. **Audioguía** (Persona 2 ↔ Persona 4): Persona 4 expone
   `<ReproductorAudioguia audioguia={lugar.audioguia} />` en
   `src/componentes/ReproductorAudioguia.tsx`. Persona 2 lo importa tal cual
   en el detalle de lugar. Si `audioguia` es `null`, el componente no
   renderiza nada.
2. **Proximidad** (Persona 2 → Persona 4): Persona 2 expone
   `estaCerca(lugar, posicion, radioMetros)` en `src/servicios/ubicacion.ts`.
   Persona 4 lo usa para decidir cuándo disparar una notificación.
3. **Caché de archivos** (Persona 3 → Persona 4): Persona 3 expone
   `descargarYcachear(url, carpeta)` en
   `src/servicios/almacenamientoArchivos.ts`. Persona 4 la reusa para
   pre-descargar audioguías; Persona 3 la usa para fotos de visitas.

---

## 2. Stack técnico y versiones exactas

Esto importa porque el proyecto pasó por un cambio de versión de SDK a mitad
de camino. **Las versiones correctas y
ya probadas son:**

- Expo SDK **54.0.0**
- React **19.1.0** / React Native **0.81.5**
- Expo Router **~6.0.24**
- TypeScript **~5.9.2**
- Node.js (cualquier LTS reciente sirve; se probó con el que trae `npx`)

Todas las dependencias de Expo (`expo-camera`, `expo-location`, etc.) deben
coincidir con SDK 54. Si en algún momento hay dudas, correr:

```bash
npx expo install --fix
```

y dejar que Expo ajuste automáticamente las versiones.

---

## 3. Cómo levantar el proyecto de cero

```bash
# 1. Clonar el repo y entrar a la rama de trabajo
git clone <https://github.com/suldsma/mi-ciudad-colon-app.git>
cd mi-ciudad-colon

# 2. Instalar dependencias
npm install

# 3. Verificar que las versiones estén alineadas a SDK 54
npx expo install --fix

# 4. Verificar que todo compile sin errores de TypeScript
npx tsc --noEmit
```

Si el paso 4 no muestra nada (silencio), compiló todo bien.

---

## 4. Cómo probar la app en el celular (día a día)

Este proyecto **no funciona con la app genérica Expo Go**, porque usa
módulos nativos que Expo Go no trae incluidos (el paquete de íconos
`@react-native-vector-icons/ionicons` que exige el PRD, y en su momento
`expo-file-system`/`react-native-maps`). Hace falta un **dev client**
propio, generado una sola vez con EAS Build .

Una vez que tenés el dev client instalado en el celular (el ícono
"Colón"), el flujo de todos los días es:

```bash
npx expo start --dev-client --tunnel
```

- Esperá a que aparezca el QR y el texto `Metro waiting on exp+mi-ciudad-colon://...`
- En el celular, abrí la app celeste **"Colón"**
- Tocá **"Scan QR Code"**
- Escaneá el QR que te muestra la terminal

**Usamos `--tunnel` siempre**, no la conexión directa por WiFi local. En
las pruebas del grupo, la conexión directa (`npx expo start` sin
`--tunnel`) tiró errores de red/firewall. El túnel es
más lento para arrancar pero funciona de forma consistente.

Cada vez que cerrás la terminal y la volvés a abrir, el QR **cambia** (la
URL del túnel es distinta). No sirve reusar un QR o un link de una sesión
anterior — siempre hay que escanear el que se generó en esa corrida.

---

## 5. Cómo generar (o regenerar) el dev client con EAS

Hace falta generar un dev client nuevo solo si:

- Es la primera vez que alguien del grupo lo prueba.
- Se agregó un módulo nativo nuevo (una librería que no estaba antes).
- Se cambió algo en `app.json` que afecta la configuración nativa (permisos,
  ícono, API keys, etc.).

```bash
# Una sola vez por compu:
npm install -g eas-cli
eas login              # con la cuenta de expo.dev del grupo

# Generar el build:
eas build --profile development --platform android
```

Al terminar (tarda 10-20 minutos en los servidores de Expo), te da un link
para descargar el APK. Abrilo desde el navegador **del celular**, instalalo,
y ese es tu dev client.

**Enlace del último dev client funcional (SDK 54, con API key de Maps y sin
el plugin roto de react-native-maps):**

```
https://expo.dev/artifacts/eas/tj59lPch9a5C9LJ0RMBx7UFQz4mzehvblIYa6G1r_Ss.apk
```

(Commit: `7a89ef0`. Si el proyecto avanza y este link deja de ser el más
reciente, generar uno nuevo con el comando de arriba.)

### Build de entrega final (distinto al de desarrollo)

El de arriba es para programar. El que se **entrega** a la cátedra es el de
perfil `preview`, sin necesidad de Metro corriendo:

```bash
eas build --platform android --profile preview
```

Este genera un APK de release, standalone, instalable sin computadora — es
el que va en el Campus Virtual.

---

## 6. Estructura de carpetas

```
mi-ciudad-colon/
├── app.json, eas.json, package.json, tsconfig.json, babel.config.js, .npmrc
├── app/                          ← pantallas (Expo Router)
│   ├── _layout.tsx                (inicializa la base de datos local)
│   ├── (tabs)/
│   │   ├── index.tsx    → Persona 2: Mapa + "cerca tuyo"
│   │   ├── agenda.tsx   → Persona 4: Agenda de eventos
│   │   ├── recorrido.tsx→ Persona 3: Mi recorrido
│   │   └── yo.tsx       → Persona 1: Perfil + favoritos
│   ├── lugar/[id].tsx   → Persona 2: Detalle (integra los 3 contratos)
│   ├── evento/[id].tsx  → Persona 4
│   ├── registrar-visita.tsx → Persona 3
│   └── login.tsx        → Persona 1
├── src/
│   ├── tipos/           ← compartido, tal cual las entidades del PRD
│   ├── mocks/           ← compartido, con los "casos feos" que pide el PRD
│   ├── servicios/       ← lógica de cada módulo + db.ts y red.ts compartidos
│   ├── componentes/
│   └── hooks/
├── assets/               ← icon.png, adaptive-icon.png, splash.png (PLACEHOLDERS — reemplazar antes de entregar)
└── android/, ios/        ← generadas por `expo prebuild`, NO se versionan (están en .gitignore)
```

---

## 7. Convenciones de datos (según el PRD)

- Los identificadores son `string`, nunca se hace cuentas con ellos.
- Fechas y horas viajan como texto ISO 8601 con zona (`"2026-11-14T21:00:00-03:00"`), nunca como `Date` ni número.
- Claves en `camelCase`.
- Un campo sin valor es `null`, no ausente ni cadena vacía.
- Precios son números en pesos; `0` es gratis, `null` es "no aplica".
- Respuesta de la API futura: `{ "datos": [...], "meta": {...} }` en éxito, `{ "error": { "codigo", "mensaje" } }` en error.
- Ninguna pantalla importa los mocks directamente — todo pasa por `src/servicios/*.ts`, que hoy devuelven datos mockeados y el día de mañana harán `fetch` real. Ese es el único lugar que va a cambiar cuando llegue la API de la cátedra.

---

## 8. Pendientes antes de la entrega final

- [ ] Reemplazar los íconos placeholder (`assets/icon.png`, `adaptive-icon.png`, `splash.png`) por el diseño real.
- [ ] Restringir la API key de Google Maps a la app (paquete `ar.gob.colon.turismo` + huella SHA-1 del keystore de EAS), en vez de dejarla sin restricciones.
- [ ] Conectar `src/servicios/*.ts` a la API real de la cátedra cuando esté disponible.
- [ ] Generar el build de **preview** (no development) para la entrega: `eas build --platform android --profile preview`.
- [ ] Probar los casos límite del PRD: sin permiso de ubicación, sin conexión, QR roto/ajeno, texto de accesibilidad grande.
- [ ] Preparar la defensa oral: cada uno tiene que poder explicar su propio código línea por línea (recordar que en la defensa no se pueden usar asistentes de IA).
