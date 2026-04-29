import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, Alert, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';

export default function PermissionsScreen() {
  const router = useRouter();

  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const locationGranted = selectedPermissions.includes('location');
  const bluetoothGranted = selectedPermissions.includes('bluetooth');

  const requestLocation = async () => {
    if (selectedPermissions.includes('location')) {
      // Toggle off if already granted locally
      setSelectedPermissions(prev => prev.filter(p => p !== 'location'));
      return;
    }

    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Permission to access location was denied.');
      } else {
        setSelectedPermissions(prev => [...prev, 'location']);
      }
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'An error occurred while requesting permission.');
    }
  };

  const toggleBluetooth = () => {
    if (selectedPermissions.includes('bluetooth')) {
      setSelectedPermissions(prev => prev.filter(p => p !== 'bluetooth'));
    } else {
      setSelectedPermissions(prev => [...prev, 'bluetooth']);
    }
  };

  const handleNext = () => {
    const allGranted = locationGranted && bluetoothGranted;
    if (!allGranted) {
      Alert.alert(
        'Permissions Missing',
        'Not all permissions were granted. Some features may not work. Continue anyway?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Continue', onPress: () => router.push('/taking-reading') }
        ]
      );
    } else {
      router.push('/taking-reading');
    }
  };

  const PermissionRow = ({ icon, title, subtitle, granted, onPress }: any) => (
    <Pressable 
      onPress={onPress}
      className="bg-[#F3F0F8] rounded-2xl p-4 mb-4 flex-row items-center active:opacity-80"
    >
      <View className="w-12 h-12 rounded-full bg-white items-center justify-center mr-4 shadow-sm">
        <Feather name={icon} size={20} color="#301934" />
      </View>
      <View className="flex-1 pr-2">
        <Text className="text-base font-bold font-sans text-[#301934]">{title}</Text>
        <Text className="text-[10px] font-bold font-sans text-gray-500 mt-1 tracking-widest uppercase">{subtitle}</Text>
      </View>
      <View className="ml-2">
        {granted ? (
          <Feather name="check-circle" size={24} color="#311442" />
        ) : (
          <Feather name="circle" size={24} color="#d3c5e0" />
        )}
      </View>
    </Pressable>
  );

  return (
    <SafeAreaView className="flex-1 bg-[#FCFAFF]">
      <ScrollView contentContainerClassName="flex-grow pt-6 pb-10" showsVerticalScrollIndicator={false}>
        
        {/* Header - No Back Navigation */}
        <View className="items-center px-6 mb-8 mt-2">
          <Text className="text-3xl font-bold font-sans text-[#301934]">
            Enable Permission
          </Text>
        </View>

        {/* Hero Image */}
        <Image 
          source={require('../assets/images/permissions-hero.png')} 
          className="h-48 w-48 rounded-full bg-[#F3F0F8] mb-8 self-center" 
          resizeMode="cover"
        />

        {/* Text Details */}
        <View className="items-center mb-8 px-8">
          <Text className="text-2xl font-bold font-sans text-[#301934] mb-3">
            Sync Your Devices
          </Text>
          <Text className="text-sm font-sans text-gray-500 text-center leading-relaxed">
            To provide clinical-grade insights, we need secure access to your hardware sensors.
          </Text>
        </View>

        {/* Permission Cards */}
        <View className="px-6 mb-6">
          <PermissionRow 
            icon="map-pin" 
            title="Location Permission"
            subtitle="NEEDED FOR REGION-SAFE DATA"
            granted={locationGranted}
            onPress={requestLocation}
          />
          <PermissionRow 
            icon="bluetooth" 
            title="Bluetooth Permission"
            subtitle="PAIR WITH IOT MONITORING UNITS"
            granted={bluetoothGranted}
            onPress={toggleBluetooth}
          />
        </View>

        {/* Security Footer */}
        <View className="flex-row items-center justify-center mt-auto mb-4 px-6 opacity-70">
          <Feather name="lock" size={12} color="gray" />
          <Text className="text-[10px] font-sans text-gray-500 ml-2 tracking-widest uppercase">
            END-TO-END ENCRYPTED SESSION: SEC-9823-X
          </Text>
        </View>
        
      </ScrollView>

      {/* Fixed Footer */}
      <View className="pb-8 bg-[#FCFAFF]">
        <Pressable 
          onPress={handleNext}
          className="bg-[#311442] py-4 mx-8 rounded-full items-center justify-center shadow-md active:opacity-80"
        >
          <Text className="text-white font-bold font-sans text-base tracking-widest uppercase">
            TAKE READING
          </Text>
        </Pressable>
      </View>

    </SafeAreaView>
  );
}
