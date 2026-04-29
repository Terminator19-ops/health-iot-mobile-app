import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, Text, View, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function OnboardingScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-[#FCFAFF]">
      <ScrollView contentContainerClassName="flex-grow justify-between p-6 pb-12">
        
        {/* Top Section */}
        <View className="items-center mt-4">
          {/* Header Logo */}
          <View className="flex-row items-center justify-center mb-10">
            <MaterialCommunityIcons name="leaf" size={28} color="#301934" />
            <Text className="text-[20px] font-bold font-sans text-[#301934] ml-2 tracking-wide">PulseVibe</Text>
          </View>

          {/* Title & Subtitle */}
          <Text className="text-[34px] font-bold font-sans text-[#301934] text-center mb-4 leading-tight">
            Welcome to{'\n'}PulseVibe
          </Text>
          <Text className="text-[15px] font-sans text-gray-500 text-center px-4 leading-relaxed mb-6">
            Your journey to precision health starts here.
          </Text>
        </View>

        {/* Hero Image */}
        <View className="flex-1 items-center justify-center w-full mb-8">
          <Image 
            source={require('../assets/images/freepik__background__12147.png')} 
            className="h-72 w-full"
            resizeMode="contain"
          />
        </View>

        {/* Bottom Section */}
        <View className="items-center w-full">
          <Pressable
            // CRITICAL: Preserve the existing onPress navigation
            onPress={() => router.push('/role-selection')}
            className="bg-[#311442] w-[85%] py-4 rounded-full flex-row items-center justify-center shadow-md active:opacity-80 mb-6"
            style={{ shadowColor: '#311442', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 8, elevation: 5 }}
          >
            <Text className="text-white font-bold font-sans text-[16px] mr-2">Get Started</Text>
            <Feather name="arrow-right" size={20} color="white" />
          </Pressable>

          {/* Footer Login */}
          <View className="flex-row justify-center items-center">
            <Text className="text-gray-500 font-sans text-[14px]">Already have an account? </Text>
            <Pressable onPress={() => router.push('/login')}>
              <Text className="text-[#301934] font-bold font-sans text-[14px]">Log In</Text>
            </Pressable>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}
