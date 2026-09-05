// Estado de conexión, usado por cualquier servicio que necesite decidir
// si lee de la red o del caché local.

import * as Network from 'expo-network';

export async function estaConectado(): Promise<boolean> {
  const estado = await Network.getNetworkStateAsync();
  return Boolean(estado.isConnected && estado.isInternetReachable);
}
