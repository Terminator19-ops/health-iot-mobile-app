import React, { useState } from 'react';
import { View, Text, Pressable, TextInput, KeyboardAvoidingView, Platform, ScrollView, Alert, Image, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig';

export default function CaregiverProfileScreen() {
  const router = useRouter();
  
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);

  const handlePickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (permissionResult.granted === false) {
      Alert.alert('Permission Denied', 'You need to grant permission to access your photos.');
      return;
    }

    const pickerResult = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
    });

    if (!pickerResult.canceled && pickerResult.assets && pickerResult.assets.length > 0) {
      setProfileImage(pickerResult.assets[0].uri);
    }
  };

  const handleScanQR = async () => {
    if (!name || !relation) {
      Alert.alert('Missing Info', 'Please fill out your name and relation before scanning.');
      return;
    }
    // Handle saving caregiver info and navigating to QR scanner
    setIsLoading(true);
    try {
      // MOCK FIREBASE SAVE to bypass permission/auth issues
      await new Promise(resolve => setTimeout(resolve, 1000));
      const mockDocId = 'mock_user_' + Date.now();
      await AsyncStorage.setItem('@user_doc_id', mockDocId);
      
      // Save caregiver profile locally instead of Firebase
      const caregiverData = {
        name,
        relation,
        role: 'caregiver',
        profileImage,
        createdAt: new Date().toISOString()
      };
      await AsyncStorage.setItem('@caregiver_profile', JSON.stringify(caregiverData));
      
      // Navigate to the real QR scanner screen
      router.push('/qr-scanner');
    } catch (error: any) {
      console.error("Error adding document: ", error);
      Alert.alert('Firebase Error', error.message || 'An unknown error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#FCFAFF]">
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView contentContainerClassName="flex-grow pt-6 px-6 pb-24">
          
          {/* Header with Back Arrow */}
          <View className="mb-2">
            <TouchableOpacity onPress={() => router.back()} className="self-start">
              <Feather name="arrow-left" size={24} color="#301934" />
            </TouchableOpacity>
          </View>

          {/* Progress Indicator */}
          <View className="flex-row items-center justify-center w-full mb-12 px-2 mt-4">
            {/* Cut off circle 1 at the left edge */}
            <View className="absolute left-[-24px] w-6 h-6 rounded-r-full bg-[#301934] z-10" />
            
            <View className="flex-[0.8] h-1.5 bg-[#301934]" />
            <View className="relative items-center justify-center z-10 w-8">
              <View className="w-6 h-6 rounded-full bg-[#301934] items-center justify-center">
                <Text className="text-white font-bold text-xs">2</Text>
              </View>
              <View className="absolute top-full mt-2 left-1/2 -translate-x-1/2 w-[100px]">
                <Text className="text-[10px] text-[#301934] font-medium text-center">Create Profile</Text>
              </View>
            </View>
            <View className="flex-[1.2] h-1.5 bg-gray-300" />
            <View className="relative items-center justify-center z-10 w-8">
              <View className="w-6 h-6 rounded-full bg-[#301934] items-center justify-center opacity-80">
                <Text className="text-white font-bold text-xs">3</Text>
              </View>
            </View>
            <View className="flex-[0.2] h-1.5 bg-[#FCFAFF]" />
            <View className="absolute right-[-24px] w-6 h-6 rounded-l-full bg-[#301934] opacity-0" />
          </View>

          {/* Avatar Section */}
          <View className="items-center mb-8 mt-2">
            <TouchableOpacity onPress={handlePickImage} activeOpacity={0.8} className="relative">
              <View className="rounded-full border border-[#301934] p-1">
                <Image 
                  source={profileImage ? { uri: profileImage } : require('../assets/images/create-profile-hero.png')} 
                  className="h-32 w-32 rounded-full" 
                  resizeMode="cover"
                />
              </View>
              <View className="absolute bottom-1 right-1 h-10 w-10 rounded-full bg-[#301934] items-center justify-center shadow-sm">
                <MaterialCommunityIcons name="pencil" size={18} color="white" />
              </View>
            </TouchableOpacity>
          </View>

          {/* Input Fields */}
          
          {/* NAME */}
          <View className="mb-6">
            <Text className="text-xs font-bold font-sans text-gray-700 mb-2 ml-1 tracking-widest uppercase">NAME</Text>
            <View className="bg-[#F3F0F8] rounded-2xl px-6 py-4 flex-row items-center justify-between w-full">
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Enter full name"
                placeholderTextColor="#a493b8"
                autoCapitalize="words"
                className="flex-1 font-sans text-base text-[#301934]"
              />
              <Feather name="user" color="#a493b8" size={20} className="ml-auto" />
            </View>
          </View>

          {/* RELATION */}
          <View className="mb-8">
            <Text className="text-xs font-bold font-sans text-gray-700 mb-2 ml-1 tracking-widest uppercase">RELATION</Text>
            <View className="bg-[#F3F0F8] rounded-2xl px-6 py-4 flex-row items-center justify-between w-full">
              <TextInput
                value={relation}
                onChangeText={setRelation}
                placeholder="Son"
                placeholderTextColor="#a493b8"
                className="flex-1 font-sans text-base text-[#301934]"
              />
              <Feather name="gift" color="#a493b8" size={20} className="ml-auto" />
            </View>
          </View>

          {/* CONNECT TO PATIENT */}
          <View className="mb-4">
            <Text className="text-xs font-bold font-sans text-gray-700 mb-4 ml-1 tracking-widest uppercase">CONNECT TO PATIENT</Text>
            <View className="items-center justify-center">
              <Image 
                source={require('../assets/images/qr.png')} 
                style={{ width: 187, height: 187 }}
                resizeMode="contain"
              />
            </View>
          </View>

        </ScrollView>
        
        {/* Bottom Button */}
        <View className="px-6 py-6 bg-[#FCFAFF]">
          <Pressable 
            onPress={handleScanQR}
            disabled={isLoading}
            className={`bg-[#4A2E5B] py-4 rounded-[28px] shadow-md active:opacity-80 flex-row items-center justify-center ${isLoading ? 'opacity-70' : ''}`}
          >
            <Text className="text-white font-bold font-sans text-base tracking-wider">
              {isLoading ? 'Processing...' : 'Scan QR'}
            </Text>
          </Pressable>
        </View>

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
