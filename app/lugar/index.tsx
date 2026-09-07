// PERSONA 2 — Listado completo de lugares.
// Pide el PRD: ver listado completo, filtrar por categoría, buscar por
// nombre, ordenar/filtrar por distancia.

import { useEffect, useState, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import type { Lugar, Categoria } from "@/tipos";
import { obtenerLugares, buscarLugares } from "@/servicios/lugares";
import { obtenerCategorias } from "@/servicios/categorias";
import { ordenarPorDistancia } from "@/servicios/ubicacion";
import { useUbicacion } from "@/hooks/useUbicacion";
import { TarjetaLugar } from "@/componentes/TarjetaLugar";
import { distanciaALugar } from "@/servicios/ubicacion";

type OrdenListado = "distancia" | "nombre";

export default function ListadoLugares() {
  const router = useRouter();
  const { posicion } = useUbicacion(false);

  const [lugares, setLugares] = useState<Lugar[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState<
    string | null
  >(null);
  const [textoBusqueda, setTextoBusqueda] = useState("");
  const [orden, setOrden] = useState<OrdenListado>("distancia");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const respCategorias = await obtenerCategorias();
      if ("datos" in respCategorias) setCategorias(respCategorias.datos);
      await cargarLugares("");
      setCargando(false);
    })();
  }, []);

  async function cargarLugares(texto: string) {
    const respuesta = texto.trim()
      ? await buscarLugares(texto)
      : await obtenerLugares();
    if ("error" in respuesta) {
      setError(respuesta.error.mensaje);
      setLugares([]);
    } else {
      setError(null);
      setLugares(respuesta.datos);
    }
  }

  // Búsqueda por nombre: se re-consulta el servicio (no se filtra solo en memoria)
  // para que el día de mañana, con la API real, la búsqueda pueda hacerse en el servidor.
  useEffect(() => {
    const timeoutId = setTimeout(() => cargarLugares(textoBusqueda), 250);
    return () => clearTimeout(timeoutId);
  }, [textoBusqueda]);

  const lugaresFiltrados = useMemo(() => {
    let resultado = categoriaSeleccionada
      ? lugares.filter((l) => l.categoriaId === categoriaSeleccionada)
      : lugares;

    if (orden === "distancia" && posicion) {
      resultado = ordenarPorDistancia(resultado, posicion);
    } else if (orden === "nombre") {
      resultado = [...resultado].sort((a, b) =>
        a.nombre.localeCompare(b.nombre),
      );
    }
    return resultado;
  }, [lugares, categoriaSeleccionada, orden, posicion]);

  return (
    <SafeAreaView style={styles.contenedor} edges={["top"]}>
      <Text style={styles.titulo}>Todos los lugares</Text>

      <TextInput
        style={styles.buscador}
        placeholder="Buscar por nombre..."
        value={textoBusqueda}
        onChangeText={setTextoBusqueda}
        autoCorrect={false}
      />

      <FlatList
        horizontal
        data={categorias}
        keyExtractor={(c) => c.id}
        showsHorizontalScrollIndicator={false}
        style={styles.filtros}
        renderItem={({ item }) => (
          <Pressable
            onPress={() =>
              setCategoriaSeleccionada(
                categoriaSeleccionada === item.id ? null : item.id,
              )
            }
            style={[
              styles.chip,
              categoriaSeleccionada === item.id && {
                backgroundColor: item.color,
              },
            ]}
          >
            <Text
              style={[
                styles.chipTexto,
                categoriaSeleccionada === item.id && styles.chipTextoActivo,
              ]}
            >
              {item.nombre}
            </Text>
          </Pressable>
        )}
      />

      <View style={styles.filaOrden}>
        <Text style={styles.label}>Ordenar por:</Text>
        <Pressable onPress={() => setOrden("distancia")}>
          <Text
            style={[
              styles.opcionOrden,
              orden === "distancia" && styles.opcionOrdenActiva,
            ]}
          >
            Distancia
          </Text>
        </Pressable>
        <Pressable onPress={() => setOrden("nombre")}>
          <Text
            style={[
              styles.opcionOrden,
              orden === "nombre" && styles.opcionOrdenActiva,
            ]}
          >
            Nombre
          </Text>
        </Pressable>
      </View>

      {error && <Text style={styles.error}>{error}</Text>}
      {cargando && <Text style={styles.texto}>Cargando...</Text>}

      <FlatList
        data={lugaresFiltrados}
        keyExtractor={(l) => l.id}
        renderItem={({ item }) => (
          <TarjetaLugar
            lugar={item}
            distanciaMetros={
              posicion ? distanciaALugar(item, posicion) : undefined
            }
          />
        )}
        ListEmptyComponent={
          !cargando ? (
            <Text style={styles.texto}>
              No encontramos lugares con ese criterio.
            </Text>
          ) : null
        }
        contentContainerStyle={{ paddingBottom: 24 }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: "#f7fafc", paddingHorizontal: 16 },
  titulo: {
    fontSize: 24,
    fontWeight: "800",
    color: "#1a202c",
    marginVertical: 12,
  },
  buscador: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginBottom: 10,
  },
  filtros: { marginBottom: 10, flexGrow: 0 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#e2e8f0",
    marginRight: 8,
  },
  chipTexto: { color: "#2d3748", fontWeight: "600" },
  chipTextoActivo: { color: "#fff" },
  filaOrden: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
  },
  label: { color: "#4a5568", fontSize: 14 },
  opcionOrden: { color: "#a0aec0", fontWeight: "600", fontSize: 14 },
  opcionOrdenActiva: { color: "#2E86AB" },
  error: { color: "#c53030", marginBottom: 8 },
  texto: { textAlign: "center", color: "#4a5568", marginTop: 20 },
});
