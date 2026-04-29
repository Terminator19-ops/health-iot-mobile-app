import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, SafeAreaView, Dimensions, Animated, StyleSheet } from 'react-native';
import { Feather, MaterialIcons } from '@expo/vector-icons';
import { useRouter, Stack } from 'expo-router';
import Svg, { Circle } from 'react-native-svg';
import * as Linking from 'expo-linking';
import { doc } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export default function SOSAlertScreen() {
  const router = useRouter();
  const [timeLeft, setTimeLeft] = useState(24);
  const animationValue = useRef(new Animated.Value(1)).current; // 1 to 0 for countdown
  
  const svgSize = width * 0.7;
  const circleRadius = svgSize * 0.35;
  const center = svgSize / 2;
  const strokeWidth = 6;
  const circumference = 2 * Math.PI * circleRadius;

  const makeEmergencyCall = async () => {
    let phoneNumber = '112'; // Default fallback emergency number
    try {
      const emergencyContactsStr = await AsyncStorage.getItem('@user_emergency_contacts');
      if (emergencyContactsStr) {
        const contacts = JSON.parse(emergencyContactsStr);
        if (contacts?.primaryContact?.phone) {
          phoneNumber = contacts.primaryContact.phone;
        }
      }
    } catch (error) {
      console.error('Error fetching emergency contact:', error);
    }
    Linking.openURL(`tel:${phoneNumber}`);
  };

  useEffect(() => {
    // Animate the circle ring over 24 seconds
    Animated.timing(animationValue, {
      toValue: 0,
      duration: 24000,
      useNativeDriver: true,
    }).start();

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          makeEmergencyCall();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const strokeDashoffset = animationValue.interpolate({
    inputRange: [0, 1],
    outputRange: [circumference, 0],
  });

  const handleCancel = async () => {
    console.log("SOS Cancelled locally");
    router.back();
  };

  const handleEmergencyCall = () => {
    makeEmergencyCall();
  };

  const formatTime = () => {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <SafeAreaView className="flex-1 bg-[#0A0512]">
      <Stack.Screen options={{ headerShown: false }} />
      <View className="flex-1 justify-between">
        
        {/* Top Section */}
        <View>
          {/* Header */}
          <View className="flex-row justify-between items-center px-6 pt-4 pb-4">
        <Text className="text-gray-400 font-medium tracking-widest">{formatTime()}</Text>
        <View className="flex-row items-center gap-1.5 bg-[#1F0A18] px-2.5 py-1 rounded-full">
          <View className="w-2 h-2 rounded-full bg-[#EF4444]" />
          <Text className="text-[#EF4444] font-bold text-[10px] tracking-widest">LIVE</Text>
        </View>
      </View>

      {/* Incident Title */}
      <View className="items-center mb-6">
        <Text className="text-[#EF4444] font-bold text-[11px] tracking-widest uppercase mb-2">
          Incident Detected
        </Text>
        <Text className="text-white text-[34px] font-bold tracking-tight">
          Fall Detected
        </Text>
      </View>

      {/* Vitals Cards */}
      <View className="flex-row justify-center gap-4 px-6 mb-10">
        <View className="bg-[#1A1025] rounded-[20px] p-4 flex-1">
          <Text className="text-gray-500 text-[10px] font-bold tracking-widest uppercase mb-2">SPO₂</Text>
          <View className="flex-row items-baseline gap-1 mb-1">
            <Text className="text-white text-[28px] font-bold">96</Text>
            <Text className="text-gray-400 text-[12px]">%</Text>
          </View>
          <Text className="text-[#10B981] text-[11px] font-medium">Normal</Text>
        </View>

        <View className="bg-[#1A1025] rounded-[20px] p-4 flex-1">
          <Text className="text-gray-500 text-[10px] font-bold tracking-widest uppercase mb-2">Heart Rate</Text>
          <View className="flex-row items-baseline gap-1 mb-1">
            <Text className="text-white text-[28px] font-bold">74</Text>
            <Text className="text-gray-400 text-[12px]">bpm</Text>
          </View>
          <Text className="text-[#10B981] text-[11px] font-medium">Normal</Text>
          </View>
        </View>
      </View>

        {/* Circular Timer */}
        <View className="flex-1 items-center justify-center relative min-h-[220px]">
          <View className="absolute z-10 items-center justify-center">
          {timeLeft > 0 ? (
            <>
              <Text className="text-[#EF4444] text-[11px] font-bold tracking-widest uppercase mb-1">Alert</Text>
              <Text className="text-[#FF4D4D] text-[64px] font-black leading-[70px]">
                {timeLeft}
              </Text>
              <Text className="text-gray-500 text-[10px] font-bold tracking-widest uppercase mt-1">Tap to stop</Text>
            </>
          ) : (
            <>
              <Text className="text-[#EF4444] text-[12px] font-medium tracking-wide mb-2">Emergency</Text>
              <Text className="text-white text-[16px] font-bold tracking-wide">Calling.....</Text>
            </>
          )}
          </View>
          
          <Svg width={svgSize} height={svgSize} viewBox={`0 0 ${svgSize} ${svgSize}`} className="items-center justify-center">
            {/* Faint outer background rings for effect */}
            <Circle
              cx={center}
              cy={center}
              r={circleRadius + 30}
              stroke="#1A0A20"
              strokeWidth="1"
              fill="transparent"
            />
            <Circle
              cx={center}
              cy={center}
              r={circleRadius + 15}
              stroke="#2A1030"
              strokeWidth="1"
              fill="transparent"
            />
            {/* Track Ring */}
            <Circle
              cx={center}
              cy={center}
              r={circleRadius}
              stroke="#3A1020"
              strokeWidth={strokeWidth}
              fill="transparent"
            />
            {timeLeft > 0 ? (
              /* Animated Progress Ring */
              <AnimatedCircle
                cx={center}
                cy={center}
                r={circleRadius}
                stroke="#FF4D4D"
                strokeWidth={strokeWidth}
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                transform={`rotate(-90 ${center} ${center})`}
              />
            ) : (
              /* Emergency Calling Static Arcs */
              <Circle
                cx={center}
                cy={center}
                r={circleRadius}
                stroke="#FF4D4D"
                strokeWidth={strokeWidth}
                fill="transparent"
                strokeDasharray={`${circumference * 0.25} ${circumference * 0.25}`}
                strokeLinecap="round"
                transform={`rotate(-45 ${center} ${center})`}
              />
            )}
          </Svg>
      </View>

      {/* Action Buttons */}
      <View className="px-6 pb-8 gap-3">
        {/* Cancel Alert Button */}
        <TouchableOpacity 
          onPress={handleCancel}
          className="bg-[#1A1025] border border-[#2A1A35] rounded-2xl h-[60px] flex-row items-center justify-center px-4"
        >
          <View className="absolute left-6">
            <Feather name="x" size={20} color="#9CA3AF" />
          </View>
          <Text className="text-white font-medium text-[15px]">I'm okay — Cancel Alert</Text>
        </TouchableOpacity>

        {/* Call Emergency Button */}
        <TouchableOpacity 
          onPress={handleEmergencyCall}
          className="bg-[#FF4D4D] rounded-2xl h-[60px] flex-row items-center justify-center px-4"
        >
          <View className="absolute left-6">
            <Feather name="phone" size={20} color="#fff" />
          </View>
          <Text className="text-white font-bold text-[16px]">Call Emergency Now</Text>
        </TouchableOpacity>

        {/* Notifying Caregiver Card */}
        <TouchableOpacity className="bg-[#1A1025] rounded-2xl p-4 flex-row items-center justify-between mt-2">
          <View>
            <Text className="text-gray-500 text-[10px] font-bold tracking-widest uppercase mb-1">
              Notifying Caregiver
            </Text>
            <Text className="text-white font-medium text-[15px]">
              Emergency Contact
            </Text>
          </View>
          <View className="w-8 h-8 rounded-full bg-[#2A1A35] items-center justify-center">
            <Feather name="chevron-right" size={16} color="#9CA3AF" />
          </View>
        </TouchableOpacity>

          {/* Auto-send warning text */}
          <Text className="text-gray-500 text-center text-[12px] mt-2">
            Alert will auto-send in {timeLeft}s if no response
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
