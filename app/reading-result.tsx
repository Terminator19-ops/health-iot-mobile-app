import React, { useEffect, useState, useRef } from 'react';
import { View, Text, Pressable, Animated, ScrollView, TouchableOpacity, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, Stack } from 'expo-router';
import Svg, { Circle } from 'react-native-svg';
import { Feather, MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';

export default function ReadingResultScreen() {
  const router = useRouter();
  
  // Blynk API state
  const [ecg, setEcg] = useState<string | number>('--');
  const [bpm, setBpm] = useState<string | number>('--');
  const [spo2, setSpo2] = useState<string | number>('--');
  const [motion, setMotion] = useState<string | number>('--');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resEcg, resBpm, resSpo2, resMotion] = await Promise.all([
          fetch('https://blynk.cloud/external/api/get?token=C-Ovqyps3ufg0aoNrW4TfAaegXZc7v34&v0'),
          fetch('https://blynk.cloud/external/api/get?token=C-Ovqyps3ufg0aoNrW4TfAaegXZc7v34&v1'),
          fetch('https://blynk.cloud/external/api/get?token=C-Ovqyps3ufg0aoNrW4TfAaegXZc7v34&v2'),
          fetch('https://blynk.cloud/external/api/get?token=C-Ovqyps3ufg0aoNrW4TfAaegXZc7v34&v3')
        ]);

        const textEcg = await resEcg.text();
        const textBpm = await resBpm.text();
        const textSpo2 = await resSpo2.text();
        const textMotion = await resMotion.text();

        setEcg(textEcg);
        setBpm(textBpm);
        setSpo2(textSpo2);
        setMotion(textMotion);
      } catch (error) {
        console.error('Error fetching Blynk API data:', error);
      }
    };

    fetchData(); // Fetch immediately on mount
    const interval = setInterval(fetchData, 3000);

    return () => clearInterval(interval);
  }, []);

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Here are my latest health readings: Heart Rate: ${bpm} BPM, SpO2: ${spo2}%`,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  // Animations
  const rippleScale = useRef(new Animated.Value(1)).current;
  const rippleOpacity = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    // Continuous 2-second loop for the ripples
    const rippleLoop = Animated.loop(
      Animated.parallel([
        Animated.timing(rippleScale, {
          toValue: 1.5,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(rippleOpacity, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    );
    rippleLoop.start();

    return () => {
      rippleLoop.stop();
    };
  }, [rippleScale, rippleOpacity]);

  // Handle ring math
  const RADIUS = 75;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
  
  // Heart Rate: Max 200 BPM
  const hrProgress = (bpm === '--' ? 0 : Number(bpm)) / 200;
  const hrOffset = CIRCUMFERENCE * (1 - hrProgress);
  
  // SpO2: Max 100%
  const spo2Progress = (spo2 === '--' ? 0 : Number(spo2)) / 100;
  const spo2Offset = CIRCUMFERENCE * (1 - spo2Progress);

  return (
    <SafeAreaView className="flex-1 bg-[#faf8fc]">
      <Stack.Screen options={{ headerShown: false }} />
      {/* Top Header */}
      <View className="flex-row items-center justify-between px-6 py-4 border-b border-transparent">
        <View className="flex-row items-center">
          <Pressable onPress={() => router.back()} hitSlop={16} className="active:opacity-60 mr-4">
            <Feather name="menu" size={24} color="#351752" />
          </Pressable>
          <Text className="text-[20px] font-bold font-sans text-[#351752] uppercase tracking-[0.1em]">
            Vitalis
          </Text>
        </View>
        <Pressable onPress={handleShare} hitSlop={16} className="active:opacity-60">
          <Feather name="share" size={24} color="#351752" />
        </Pressable>
      </View>

      <ScrollView 
        className="flex-1 px-6 pt-4"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {/* Page Title Section */}
        <Text className="text-[10px] font-bold font-sans text-[#a493b8] uppercase tracking-[0.2em] mb-1">
          Clinical Summary
        </Text>
        <Text className="text-[32px] font-bold font-sans text-[#351752] mb-1">
          Readings
        </Text>
        <View className="w-12 h-1 bg-[#351752] rounded-full mb-8" />

        {/* Heart Rate Card */}
        <View className="bg-[#f4ebf8] rounded-[32px] p-6 mb-6 items-center">
          <View className="flex-row items-center justify-center mb-6">
            <MaterialIcons name="favorite" size={18} color="#351752" />
            <Text className="text-[12px] font-bold font-sans text-[#5c4a6b] uppercase tracking-[0.15em] ml-2">
              Heart Rate
            </Text>
          </View>
          
          <View className="relative items-center justify-center w-[160px] h-[160px] mb-6">
            {/* Pulsating Ripple */}
            <Animated.View 
              className="absolute w-full h-full rounded-full bg-gray-400"
              style={{ 
                opacity: rippleOpacity,
                transform: [{ scale: rippleScale }],
                zIndex: -1
              }}
            />
            <Svg width={160} height={160} className="absolute">
              {/* Background Ring */}
              <Circle
                cx={80}
                cy={80}
                r={RADIUS}
                stroke="#ffffff"
                strokeWidth={8}
                fill="#ffffff"
              />
              {/* Progress Ring */}
              <Circle
                cx={80}
                cy={80}
                r={RADIUS}
                stroke="#351752"
                strokeWidth={8}
                fill="none"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={hrOffset}
                strokeLinecap="round"
                origin="80, 80"
                rotation="-90"
              />
            </Svg>
            
            <View className="absolute items-center justify-center inset-0 pt-2">
              <Text 
                className="text-[48px] font-bold font-mono text-[#351752] leading-none tracking-tighter"
              >
                {bpm}
              </Text>
              <Text className="text-[9px] font-bold font-sans text-[#8a73a3] uppercase mt-1">
                bpm
              </Text>
            </View>
          </View>

          <View className="flex-row items-center justify-center">
            <View className={`w-2 h-2 rounded-full mr-2 ${Number(bpm) >= 60 && Number(bpm) <= 100 ? 'bg-emerald-500' : 'bg-orange-500'}`} />
            <Text className="text-[11px] font-sans text-[#5c4a6b]">
              {Number(bpm) >= 60 && Number(bpm) <= 100 ? 'Resting • Optimal' : 'Warning • Check Pulse'}
            </Text>
          </View>
        </View>

        {/* SpO2 Card */}
        <View className="bg-[#f4ebf8] rounded-[32px] p-6 mb-6 items-center">
          <View className="flex-row items-center justify-center mb-6">
            <MaterialCommunityIcons name="weather-windy" size={18} color="#351752" />
            <Text className="text-[12px] font-bold font-sans text-[#5c4a6b] uppercase tracking-[0.15em] ml-2">
              Blood Oxygen
            </Text>
          </View>
          
          <View className="relative items-center justify-center w-[160px] h-[160px] mb-6">
            {/* Pulsating Ripple */}
            <Animated.View 
              className="absolute w-full h-full rounded-full bg-gray-400"
              style={{ 
                opacity: rippleOpacity,
                transform: [{ scale: rippleScale }],
                zIndex: -1
              }}
            />
            <Svg width={160} height={160} className="absolute">
              {/* Background Ring */}
              <Circle
                cx={80}
                cy={80}
                r={RADIUS}
                stroke="#ffffff"
                strokeWidth={8}
                fill="#ffffff"
              />
              {/* Progress Ring */}
              <Circle
                cx={80}
                cy={80}
                r={RADIUS}
                stroke="#351752"
                strokeWidth={8}
                fill="none"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={spo2Offset}
                strokeLinecap="round"
                origin="80, 80"
                rotation="-90"
              />
            </Svg>
            
            <View className="absolute items-center justify-center inset-0 pt-2">
              <Text 
                className="text-[48px] font-bold font-mono text-[#351752] leading-none tracking-tighter"
              >
                {spo2}
              </Text>
              <Text className="text-[9px] font-bold font-sans text-[#8a73a3] uppercase mt-1">
                percent
              </Text>
            </View>
          </View>

          <View className="flex-row items-center justify-center">
            <View className={`w-2 h-2 rounded-full mr-2 ${Number(spo2) > 95 ? 'bg-emerald-500' : 'bg-orange-500'}`} />
            <Text className="text-[11px] font-sans text-[#5c4a6b]">
              {Number(spo2) > 95 ? 'Excellent Oxygenation' : 'Warning • Low Oxygen'}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Navigation */}
      <View className="absolute bottom-0 w-full pb-6 px-4 bg-transparent">
        <TouchableOpacity 
          onPress={() => router.replace('/home' as any)}
          className="w-full bg-[#311442] py-4 rounded-full shadow-md items-center justify-center"
        >
          <Text className="text-white font-bold text-lg">
            Dashboard
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
