import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Image, SafeAreaView, ScrollView, Text, TouchableOpacity, View } from 'react-native';

export default function TakeEcgScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView
        className="flex-1 px-6 pt-4"
        contentContainerStyle={{ paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Back Button */}
        <TouchableOpacity onPress={() => router.back()} className="w-10 h-10 justify-center mb-6">
          <Feather name="chevron-left" size={28} color="#3B0955" />
        </TouchableOpacity>

        {/* Top Section */}
        <View className="flex-row items-center justify-between mb-10">
          <View className="flex-1 pr-4">
            <Text className="text-[#3B0955] text-[52px] font-black leading-[60px] tracking-tight">
              ECG
            </Text>
            <Text className="text-gray-900 text-[16px] font-semibold mt-3 leading-[24px]">
              Instructions to{'\n'}Follow:
            </Text>
          </View>
          <Image
            source={require('../assets/images/patient-icon.png')}
            className="w-[120px] h-[120px] bg-[#F8F4FA] rounded-xl border border-gray-50 border-solid"
            resizeMode="contain"
          />
        </View>

        {/* Middle Section (Cards) */}
        <View className="gap-5">
          {/* Card 1 */}
          <View className="bg-[#F8F4FA] rounded-[16px] p-4 flex-row items-center">
            <Image
              source={require('../assets/images/RA.png')}
              className="w-[60px] h-[60px] bg-white rounded-full mr-4 border border-gray-200"
              resizeMode="contain"
            />
            <View className="flex-1">
              <Text className="text-[#3B0955] text-[12px] font-bold tracking-widest mb-1.5 uppercase">RA (RIGHT ARM)</Text>
              <Text className="text-gray-700 text-[14px] leading-[20px]">
                A red cable. Place it near the right shoulder or on the right wrist.
              </Text>
            </View>
          </View>

          {/* Card 2 */}
          <View className="bg-[#F8F4FA] rounded-[16px] p-4 flex-row items-center">
            <Image
              source={require('../assets/images/LA.png')}
              className="w-[60px] h-[60px] bg-white rounded-full mr-4 border border-gray-200"
              resizeMode="contain"
            />
            <View className="flex-1">
              <Text className="text-[#3B0955] text-[12px] font-bold tracking-widest mb-1.5 uppercase">LA (LEFT ARM)</Text>
              <Text className="text-gray-700 text-[14px] leading-[20px]">
                A yellow/white cable. Place it near the left shoulder or on the left wrist.
              </Text>
            </View>
          </View>

          {/* Card 3 */}
          <View className="bg-[#F8F4FA] rounded-[16px] p-4 flex-row items-center">
            <Image
              source={require('../assets/images/RL.png')}
              className="w-[60px] h-[60px] bg-white rounded-full mr-4 border border-gray-200"
              resizeMode="contain"
            />
            <View className="flex-1">
              <Text className="text-[#3B0955] text-[12px] font-bold tracking-widest mb-1.5 uppercase">RL (RIGHT LEG)</Text>
              <Text className="text-gray-700 text-[14px] leading-[20px]">
                A green/black cable. Place it on the right lower abdomen or right leg.
              </Text>
            </View>
          </View>
        </View>

      </ScrollView>

      {/* Bottom Button */}
      <View className="absolute bottom-8 left-6 right-6">
        <TouchableOpacity
          className="bg-[#3B0955] rounded-[32px] py-[18px] items-center shadow-lg"
          style={{ elevation: 8, shadowColor: '#3B0955', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 8 }}
          activeOpacity={0.9}
          onPress={() => router.push('/live-ecg' as any)}
        >
          <Text className="text-white text-[17px] font-bold tracking-wide">I'm Ready</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
