import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Image, SafeAreaView, Alert } from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function CaregiverSOSAlertScreen() {
  const router = useRouter();

  // Mock data for the alert
  const [spo2] = useState('96');
  const [bpm] = useState('74');

  // Listen to linked patient's SOS status for auto-cancel
  useEffect(() => {
    // MOCK: In a real app this would listen to patient SOS status
    const checkPatientStatus = async () => {
      // Intentionally left blank to bypass Firebase errors
    };
    checkPatientStatus();
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-[#090510]">
      <View className="flex-1 px-5 pt-2 pb-6 justify-between">
        {/* Header */}
        <View className="flex-row justify-between items-center mb-8">
          <Text className="text-gray-500 font-medium text-[13px] tracking-widest">10:42 AM</Text>
          
          {/* Top Center Icon */}
          <View className="absolute w-full items-center z-[-1]" pointerEvents="none">
             <View className="w-8 h-8 rounded-full bg-[#1A112A] items-center justify-center">
                <Feather name="shield" size={14} color="#60A5FA" />
             </View>
          </View>
          
          {/* Live Indicator */}
          <View className="flex-row items-center bg-[#3F1122] px-2.5 py-1 rounded-full">
            <View className="w-2 h-2 rounded-full bg-[#EF4444] mr-1.5" />
            <Text className="text-[#EF4444] text-[10px] font-bold tracking-wider">LIVE</Text>
          </View>
        </View>

        {/* Incident Title */}
        <View className="items-center mb-6">
          <Text className="text-[#EF4444] text-[11px] font-bold tracking-widest mb-1.5">INCIDENT DETECTED</Text>
          <Text className="text-white text-[32px] font-bold">Fall Detected</Text>
        </View>

        {/* Stats Cards */}
        <View className="flex-row justify-between mb-6">
          <View className="w-[48%] bg-[#1A112A] rounded-[20px] p-5">
            <Text className="text-gray-400 text-[10px] font-medium tracking-widest mb-2">SPO₂</Text>
            <View className="flex-row items-baseline mb-1">
              <Text className="text-white text-[28px] font-bold">{spo2}</Text>
              <Text className="text-gray-400 text-[12px] ml-1">%</Text>
            </View>
            <Text className="text-[#10B981] text-[11px] font-medium">Normal</Text>
          </View>

          <View className="w-[48%] bg-[#1A112A] rounded-[20px] p-5">
            <Text className="text-gray-400 text-[10px] font-medium tracking-widest mb-2">HEART RATE</Text>
            <View className="flex-row items-baseline mb-1">
              <Text className="text-white text-[28px] font-bold">{bpm}</Text>
              <Text className="text-gray-400 text-[12px] ml-1">bpm</Text>
            </View>
            <Text className="text-[#10B981] text-[11px] font-medium">Normal</Text>
          </View>
        </View>

        {/* Map View */}
        <View className="h-[220px] w-full rounded-[24px] overflow-hidden mb-8 relative">
          <Image 
            source={require('../assets/images/location.jpeg')} 
            className="w-full h-full"
            resizeMode="cover"
          />
          {/* Location Overlay Pin */}
          <View className="absolute top-0 left-0 right-0 bottom-0 items-center justify-center">
             <View className="w-10 h-10 rounded-full bg-blue-500/20 border border-blue-500/40 items-center justify-center">
                 <View className="w-3.5 h-3.5 bg-blue-600 rounded-full border-2 border-white" />
             </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View className="gap-3 mb-4">
          <TouchableOpacity 
            className="bg-[#1A112A] flex-row items-center justify-center py-4 rounded-[16px] gap-3"
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <Ionicons name="call" size={18} color="white" />
            <Text className="text-white text-[15px] font-medium">Call Patient</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            className="bg-[#FF4B4B] flex-row items-center justify-center py-4 rounded-[16px] gap-3"
            activeOpacity={0.7}
          >
            <Ionicons name="call" size={18} color="white" />
            <Text className="text-white text-[15px] font-semibold">Call Emergency Now</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            className="bg-[#1A112A] flex-row items-center justify-center py-4 rounded-[16px] gap-3"
            activeOpacity={0.7}
          >
            <Ionicons name="share-social" size={18} color="white" />
            <Text className="text-white text-[15px] font-medium">Share Location</Text>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <Text className="text-[#4b5563] text-center text-[11px] mt-2">
          Alert will auto-send in 24s if no response
        </Text>
      </View>
    </SafeAreaView>
  );
}
