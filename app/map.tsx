import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker } from 'react-native-maps';

export default function MapScreen() {
  const stores = [
    { id: 1, title: 'Sucursal Centro', coordinate: { latitude: 19.432608, longitude: -99.133209 } },
    { id: 2, title: 'Sucursal Norte', coordinate: { latitude: 19.4978, longitude: -99.1269 } },
    { id: 3, title: 'Sucursal Sur', coordinate: { latitude: 19.3566, longitude: -99.1601 } },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Nuestras Sucursales</Text>
      </View>
      <MapView 
        style={styles.map}
        initialRegion={{
          latitude: 19.432608,
          longitude: -99.133209,
          latitudeDelta: 0.2,
          longitudeDelta: 0.2,
        }}
        showsUserLocation={true}
      >
        {stores.map(store => (
          <Marker
            key={store.id}
            coordinate={store.coordinate}
            title={store.title}
            description="¡Visítanos para probar las computadoras!"
          />
        ))}
      </MapView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderColor: '#eee',
    alignItems: 'center',
  },
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  map: {
    width: '100%',
    height: '100%',
  },
});
