import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Dimensions, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

export default function CaregiverSuccessScreen() {
  const router = useRouter();
  const [userName, setUserName] = useState('Abhi');
  const [patientName, setPatientName] = useState('your patient');

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const profileStr = await AsyncStorage.getItem('@caregiver_profile');
        if (profileStr) {
          const profile = JSON.parse(profileStr);
          if (profile.name) {
            setUserName(profile.name.split(' ')[0]);
          }
        }
        const linkedName = await AsyncStorage.getItem('@linked_patient_name');
        if (linkedName) {
          setPatientName(linkedName);
        }
      } catch (e) {
        console.error("Error fetching user name", e);
      }
    };
    fetchUser();
  }, []);

  const SCREEN_WIDTH = Dimensions.get('window').width;
  const SCREEN_HEIGHT = Dimensions.get('window').height;
  const CURVE_HEIGHT = SCREEN_HEIGHT * 0.42;
  const CIRCLE_RADIUS = SCREEN_WIDTH * 1.2;
  const CIRCLE_SIZE = CIRCLE_RADIUS * 2;
  const CIRCLE_TOP = -(CIRCLE_SIZE - CURVE_HEIGHT);
  const GRADIENT_START_Y = (CIRCLE_SIZE - CURVE_HEIGHT) / CIRCLE_SIZE;

  return (
    <View className="flex-1 bg-[#FCFAFF]">
      {/* Top Curved Header */}
      <View style={{ height: CURVE_HEIGHT, width: SCREEN_WIDTH, overflow: 'hidden', alignItems: 'center' }}>
        <View style={{
          position: 'absolute',
          top: CIRCLE_TOP,
          width: CIRCLE_SIZE,
          height: CIRCLE_SIZE,
          borderRadius: CIRCLE_RADIUS,
          overflow: 'hidden'
        }}>
          <LinearGradient
            colors={['#8F17DC', '#390A57']}
            start={{ x: 0.5, y: GRADIENT_START_Y }}
            end={{ x: 0.5, y: 1 }}
            style={{ 
              width: '100%', 
              height: '100%', 
              alignItems: 'center', 
              justifyContent: 'flex-end', 
              paddingBottom: CURVE_HEIGHT * 0.25 
            }}
          >
            <Text className="text-white/80 font-sans font-semibold text-[13px] mb-2 tracking-widest uppercase">
              Setup Successful
            </Text>
            <Text className="text-white text-[32px] font-bold font-sans tracking-wide">
              Profile Created
            </Text>
          </LinearGradient>
        </View>
      </View>

      {/* Main Content */}
      <SafeAreaView className="flex-1 items-center justify-between px-6 pb-10 -mt-10" edges={['bottom']}>
        
        <View className="flex-1 items-center justify-center w-full">
          {/* Tick GIF */}
          <View className="items-center justify-center mb-10 shadow-sm rounded-full bg-white p-2">
            <Image 
              source={require('../assets/images/tick.gif')} 
              style={{ width: 140, height: 140 }}
              resizeMode="contain"
            />
          </View>

          {/* Welcome Text */}
          <Text className="text-center text-[#1A1A1A] font-bold font-sans text-lg leading-8 px-4">
            Welcome, {userName}! We're so glad you're here to care for {patientName}.
          </Text>
        </View>

        {/* Dashboard Button */}
        <View className="w-full">
          <Pressable 
            onPress={() => router.push('/caregiver-home')}
            className="bg-[#4A2E5B] w-full py-4 rounded-full active:opacity-80 shadow-md"
          >
            <Text className="text-center text-white font-bold font-sans text-base">
              Dashboard
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const { height } = Dimensions.get('window');
