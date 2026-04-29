import React, { useState } from 'react';
import { View, Text, Pressable, TextInput, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { doc } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ProfileSetupScreen() {
  const router = useRouter();
  
  const [age, setAge] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleNext = async () => {
    if (!age || !height || !weight) {
      console.log('Fields are missing');
      return;
    }
    setIsLoading(true);
    try {
      const docId = await AsyncStorage.getItem('@user_doc_id');
      if (docId) {
        // MOCK FIREBASE SAVE to bypass permission/auth issues
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Save physical metrics locally instead of Firebase
        const metricsData = { age, height, weight, updatedAt: new Date().toISOString() };
        await AsyncStorage.setItem('@user_metrics', JSON.stringify(metricsData));
        
        console.log("Physical metrics added locally");
        router.push('/select-condition');
      } else {
        console.error("No document ID found in AsyncStorage");
      }
    } catch (error) {
      console.error("Error updating document: ", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#faf8fc]">
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView contentContainerClassName="flex-grow p-6">
          
          {/* Header */}
          <View className="flex-row items-center mb-10 mt-2">
            <TouchableOpacity onPress={() => router.back()} hitSlop={16} className="active:opacity-60">
              <Feather name="arrow-left" size={24} color="#50256e" />
            </TouchableOpacity>
            <Text className="text-xl font-bold font-sans text-theme-primary ml-3">
              Physical Metrics
            </Text>
          </View>
          
          {/* Instructions */}
          <View className="mb-8">
            <Text className="text-[11px] font-bold font-sans text-theme-primary-light tracking-widest uppercase mb-1">
              Step 2
            </Text>
            <Text className="text-2xl font-bold font-sans text-theme-primary leading-tight w-[90%]">
              Help us understand your baseline
            </Text>
          </View>

          {/* AGE Field */}
          <View className="mb-6">
            <Text className="text-xs font-bold font-sans text-theme-primary-light mb-2 ml-2 tracking-wider uppercase">Age</Text>
            <View className="bg-theme-bg rounded-2xl px-5 py-4 flex-row items-center">
              <TextInput
                value={age}
                onChangeText={setAge}
                placeholder="25"
                placeholderTextColor="#a493b8"
                keyboardType="numeric"
                className="flex-1 font-sans text-base text-theme-primary"
              />
              <Text className="text-sm font-bold text-theme-primary-light">YRS</Text>
            </View>
          </View>

          {/* HEIGHT Field */}
          <View className="mb-6">
            <Text className="text-xs font-bold font-sans text-theme-primary-light mb-2 ml-2 tracking-wider uppercase">Height</Text>
            <View className="bg-theme-bg rounded-2xl px-5 py-4 flex-row items-center">
              <TextInput
                value={height}
                onChangeText={setHeight}
                placeholder="175"
                placeholderTextColor="#a493b8"
                keyboardType="numeric"
                className="flex-1 font-sans text-base text-theme-primary"
              />
              <Text className="text-sm font-bold text-theme-primary-light">CM</Text>
            </View>
          </View>

          {/* WEIGHT Field */}
          <View className="mb-8">
            <Text className="text-xs font-bold font-sans text-theme-primary-light mb-2 ml-2 tracking-wider uppercase">Weight</Text>
            <View className="bg-theme-bg rounded-2xl px-5 py-4 flex-row items-center">
              <TextInput
                value={weight}
                onChangeText={setWeight}
                placeholder="70"
                placeholderTextColor="#a493b8"
                keyboardType="numeric"
                className="flex-1 font-sans text-base text-theme-primary"
              />
              <Text className="text-sm font-bold text-theme-primary-light">KG</Text>
            </View>
          </View>

        </ScrollView>
        
        {/* Fixed Bottom Bar */}
        <View className="flex-row items-center justify-center px-6 py-4 bg-[#faf8fc] pb-10">
          <Pressable 
            onPress={handleNext}
            disabled={isLoading}
            className={`flex-row items-center py-3 px-6 rounded-full active:opacity-80 ${isLoading ? 'bg-gray-400' : 'bg-theme-primary'}`}
          >
            <Text className="text-xs font-bold font-sans text-white mr-2 tracking-wider uppercase">
              {isLoading ? 'Saving...' : 'Continue'}
            </Text>
            <Feather name="chevron-right" size={16} color="#ffffff" />
          </Pressable>
        </View>

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
