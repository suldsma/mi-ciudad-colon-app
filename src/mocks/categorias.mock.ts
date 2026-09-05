import type { Categoria } from '@/tipos';

export const CATEGORIAS_MOCK: Categoria[] = [
  { id: 'cat-playas', nombre: 'Playas', icono: 'sunny-outline', color: '#2E86AB', orden: 1 },
  { id: 'cat-termas', nombre: 'Termas', icono: 'water-outline', color: '#1B998B', orden: 2 },
  { id: 'cat-museos', nombre: 'Museos y patrimonio', icono: 'business-outline', color: '#8E5A4A', orden: 3 },
  { id: 'cat-gastronomia', nombre: 'Gastronomía', icono: 'restaurant-outline', color: '#E4572E', orden: 4 },
  { id: 'cat-artesanias', nombre: 'Artesanías', icono: 'color-palette-outline', color: '#F3A712', orden: 5 },
  { id: 'cat-naturaleza', nombre: 'Naturaleza', icono: 'leaf-outline', color: '#3A7D44', orden: 6 },
  { id: 'cat-alojamiento', nombre: 'Alojamiento', icono: 'bed-outline', color: '#6247AA', orden: 7 },
];
