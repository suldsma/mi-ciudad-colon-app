// COMPARTIDO — Tabs principales, tal como los pidió la directora en el
// mockup: Mapa / Agenda / Mi recorrido / Yo.

import { Tabs } from 'expo-router';
import IonIcon from '@react-native-vector-icons/ionicons';

export default function LayoutTabs() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: '#2E86AB' }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Mapa', tabBarIcon: ({ color, size }) => <IonIcon name="map-outline" size={size} color={color} /> }}
      />
      <Tabs.Screen
        name="agenda"
        options={{ title: 'Agenda', tabBarIcon: ({ color, size }) => <IonIcon name="calendar-outline" size={size} color={color} /> }}
      />
      <Tabs.Screen
        name="recorrido"
        options={{ title: 'Mi recorrido', tabBarIcon: ({ color, size }) => <IonIcon name="footsteps-outline" size={size} color={color} /> }}
      />
      <Tabs.Screen
        name="yo"
        options={{ title: 'Yo', tabBarIcon: ({ color, size }) => <IonIcon name="person-outline" size={size} color={color} /> }}
      />
    </Tabs>
  );
}
