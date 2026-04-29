import React from 'react';
import { View, Text, TouchableOpacity, SafeAreaView, Platform, StyleSheet } from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import * as Linking from 'expo-linking';

export default function CaregiverMapScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const lat = parseFloat(params.lat as string);
  const lng = parseFloat(params.lng as string);

  const handleDirections = () => {
    if (!lat || !lng) return;
    const url = Platform.select({
      ios: `maps:0,0?q=${lat},${lng}`,
      android: `geo:0,0?q=${lat},${lng}`
    });
    if (url) {
      Linking.openURL(url);
    }
  };

  return (
    <View style={styles.container}>
      {/* Full Screen Map */}
      {!isNaN(lat) && !isNaN(lng) ? (
        <MapView
          provider={PROVIDER_DEFAULT}
          style={styles.map}
          initialRegion={{
            latitude: lat,
            longitude: lng,
            latitudeDelta: 0.005,
            longitudeDelta: 0.005,
          }}
          showsUserLocation={true}
        >
          <Marker coordinate={{ latitude: lat, longitude: lng }}>
            <View className="items-center justify-center">
               <View className="w-10 h-10 rounded-full bg-blue-500/20 border border-blue-500/40 items-center justify-center">
                   <View className="w-3.5 h-3.5 bg-blue-600 rounded-full border-2 border-white shadow-md" />
               </View>
            </View>
          </Marker>
        </MapView>
      ) : (
        <View className="flex-1 items-center justify-center bg-gray-100">
          <Text className="text-gray-500">Location data unavailable</Text>
        </View>
      )}

      {/* Floating Header */}
      <SafeAreaView style={styles.headerContainer}>
        <View className="flex-row items-center justify-between px-6 pt-4">
          <TouchableOpacity 
            className="w-10 h-10 rounded-full bg-white items-center justify-center shadow-lg"
            style={{ elevation: 5 }}
            onPress={() => router.back()}
          >
            <Feather name="arrow-left" size={20} color="#311442" />
          </TouchableOpacity>
          
          <View className="bg-white px-4 py-2 rounded-full shadow-lg flex-row items-center gap-2" style={{ elevation: 5 }}>
            <View className="w-2 h-2 rounded-full bg-[#16A34A]" />
            <Text className="text-[#311442] font-bold text-[12px] tracking-wider">LIVE LOCATION</Text>
          </View>
          
          <View className="w-10 h-10" /> {/* Spacer for alignment */}
        </View>
      </SafeAreaView>

      {/* Bottom Action Sheet */}
      <View style={styles.bottomSheet} className="bg-white rounded-t-[32px] px-6 pt-6 pb-10 shadow-2xl">
        <View className="w-12 h-1.5 bg-gray-200 rounded-full self-center mb-6" />
        
        <Text className="text-[#311442] text-[24px] font-black mb-1">Patient Location</Text>
        <Text className="text-gray-500 text-[14px] font-medium mb-6">
          Real-time GPS tracking from device
        </Text>
        
        <TouchableOpacity 
          className="bg-[#311442] rounded-2xl h-[60px] flex-row items-center justify-center px-4 mb-3 shadow-lg"
          onPress={handleDirections}
          activeOpacity={0.8}
        >
          <View className="absolute left-6">
            <Feather name="navigation" size={20} color="#fff" />
          </View>
          <Text className="text-white font-bold text-[16px]">Get Directions</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          className="bg-[#F3F0F8] border border-[#E8E2F4] rounded-2xl h-[60px] flex-row items-center justify-center px-4"
          activeOpacity={0.7}
          onPress={() => router.back()}
        >
          <Text className="text-[#311442] font-bold text-[16px]">Return to Dashboard</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  headerContainer: {
    position: 'absolute',
    top: 0,
    width: '100%',
    zIndex: 10,
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    zIndex: 10,
    elevation: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: -10 },
  }
});
