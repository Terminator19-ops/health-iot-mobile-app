import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function QRScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const router = useRouter();

  if (!permission) {
    // Camera permissions are still loading
    return <View className="flex-1 bg-black" />;
  }

  if (!permission.granted) {
    // Camera permissions are not granted yet
    return (
      <SafeAreaView className="flex-1 bg-[#FCFAFF] justify-center items-center px-6">
        <MaterialCommunityIcons name="camera-off" size={64} color="#301934" className="mb-4" />
        <Text className="text-center text-[#301934] mb-8 text-lg font-sans">
          We need your permission to access the camera to scan the QR code.
        </Text>
        <TouchableOpacity 
          onPress={requestPermission} 
          className="bg-[#311442] py-4 px-10 rounded-full active:opacity-80"
        >
          <Text className="text-white font-bold font-sans text-base">Grant Permission</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          onPress={() => router.push('/caregiver-success')} 
          className="mt-6"
        >
          <Text className="text-[#301934] font-bold font-sans text-base opacity-70">Skip for now</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const handleBarcodeScanned = async ({ type, data }: { type: string; data: string }) => {
    setScanned(true);
    
    // Parse the scanned QR data - it contains { token, name }
    try {
      let patientToken = data;
      let patientName = 'Patient';
      
      // Try parsing as JSON (new format with token + name)
      try {
        const parsed = JSON.parse(data);
        if (parsed.token) {
          patientToken = parsed.token;
          patientName = parsed.name || 'Patient';
        }
      } catch {
        // If not JSON, treat the raw data as the token
        patientToken = data;
      }

      await AsyncStorage.setItem('@linked_patient_uid', patientToken);
      await AsyncStorage.setItem('@linked_patient_token', patientToken);
      await AsyncStorage.setItem('@linked_patient_name', patientName);

      Alert.alert(
        "Patient Connected",
        `Successfully linked with ${patientName}.`,
        [
          {
            text: "Continue",
            onPress: () => router.push('/caregiver-success')
          }
        ]
      );
    } catch (e) {
      console.error('Failed to save patient data', e);
      Alert.alert("Error", "Failed to link with patient. Please try again.");
      setScanned(false);
    }
  };

  const skipScanning = () => {
    router.push('/caregiver-success');
  };

  return (
    <View className="flex-1 bg-black">
      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
        barcodeScannerSettings={{
          barcodeTypes: ["qr"],
        }}
      >
        <SafeAreaView className="flex-1 justify-between">
          {/* Header */}
          <View className="flex-row items-center justify-between px-6 pt-6">
            <TouchableOpacity 
              onPress={() => router.back()} 
              className="h-12 w-12 rounded-full bg-black/50 items-center justify-center backdrop-blur-md"
            >
              <Feather name="arrow-left" size={24} color="white" />
            </TouchableOpacity>
          </View>

          {/* Scanner Outline UI */}
          <View className="items-center justify-center flex-1 pb-10">
            <Text className="text-white text-center font-bold font-sans text-2xl mb-10 tracking-wide">
              Scan Patient QR
            </Text>
            
            <View className="w-64 h-64 relative">
              {/* Corner indicators */}
              <View className="absolute top-0 left-0 w-12 h-12 border-t-[4px] border-l-[4px] border-white rounded-tl-3xl" />
              <View className="absolute top-0 right-0 w-12 h-12 border-t-[4px] border-r-[4px] border-white rounded-tr-3xl" />
              <View className="absolute bottom-0 left-0 w-12 h-12 border-b-[4px] border-l-[4px] border-white rounded-bl-3xl" />
              <View className="absolute bottom-0 right-0 w-12 h-12 border-b-[4px] border-r-[4px] border-white rounded-br-3xl" />
              
              {/* Animated scan line */}
              <View className="absolute top-1/2 w-full h-[2px] bg-red-500 shadow-[0_0_10px_red]" />
            </View>
            
            <Text className="text-white/80 text-center font-sans mt-10 px-10 text-base">
              Position the QR code within the frame to connect automatically.
            </Text>
          </View>
          
          {/* Bottom Actions */}
          <View className="px-6 pb-12 pt-4 items-center">
             <TouchableOpacity 
               onPress={skipScanning}
               className="bg-white/20 py-4 px-10 rounded-full flex-row items-center backdrop-blur-md border border-white/30"
             >
               <Text className="text-white font-bold font-sans tracking-wide text-base">Skip Scanning</Text>
             </TouchableOpacity>
          </View>
        </SafeAreaView>
      </CameraView>
    </View>
  );
}
