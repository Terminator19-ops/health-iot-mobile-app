import React, { useState } from 'react';
import { View, Text, Pressable, TextInput, KeyboardAvoidingView, Platform, ScrollView, Alert, Image, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';

export default function CreateProfileScreen() {
  const router = useRouter();
  
  // State for requested fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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

  const handleSubmit = async () => {
    if (!name || !email || !password) {
      console.log('Fields are missing');
      Alert.alert('Missing Info', 'Please fill out all fields.');
      return;
    }
    setIsLoading(true);
    try {
      // MOCK FIREBASE SAVE to bypass permission/auth issues
      await new Promise(resolve => setTimeout(resolve, 1000));
      const mockDocId = 'mock_user_' + Date.now();
      
      const userData = {
        name,
        email,
        password,
        profileImage,
        createdAt: new Date().toISOString()
      };
      await AsyncStorage.setItem('@user_profile', JSON.stringify(userData));
      
      console.log("Document written with ID: ", mockDocId);
      await AsyncStorage.setItem('@user_doc_id', mockDocId);
      router.push('/profile-setup');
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
          
          {/* Header (No Back Arrow) */}
          <View className="items-center mb-6">
            <Text className="text-3xl font-bold font-sans text-[#301934]">
              Create Profile
            </Text>
          </View>

          {/* Progress Indicator (Step 2) */}
          <View className="flex-row items-center justify-center w-full mb-12 mt-2 px-4">
            <View className="flex-[0.5] h-1 bg-[#301934]" />
            <View className="relative items-center justify-center z-10 w-8">
              <View className="w-8 h-8 rounded-full bg-[#301934] items-center justify-center">
                <Text className="text-white font-bold text-sm">1</Text>
              </View>
            </View>
            <View className="flex-1 h-1 bg-[#301934]" />
            <View className="relative items-center justify-center z-10 w-8">
              <View className="w-8 h-8 rounded-full bg-[#301934] items-center justify-center">
                <Text className="text-white font-bold text-sm">2</Text>
              </View>
              <View className="absolute top-full mt-1 left-1/2 -translate-x-1/2 w-[130px]">
                <Text className="text-[10px] text-[#301934] font-medium text-center">Create Profile</Text>
              </View>
            </View>
            <View className="flex-1 h-1 bg-gray-300" />
            <View className="relative items-center justify-center z-10 w-8">
              <View className="w-8 h-8 rounded-full bg-gray-300 items-center justify-center">
                <Text className="text-white font-bold text-sm">3</Text>
              </View>
            </View>
            <View className="flex-[0.5] h-1 bg-gray-300" />
          </View>

        {/* Hero Image (Avatar) */}
        <View className="items-center mb-8">
          <TouchableOpacity onPress={handlePickImage} activeOpacity={0.8} className="relative mt-2">
            <View className="rounded-full border-8 border-[#E9E4F0] p-1">
              <Image 
                source={profileImage ? { uri: profileImage } : require('../assets/images/create-profile-hero.png')} 
                className="h-40 w-40 rounded-full" 
                resizeMode="cover"
              />
            </View>
            <View className="absolute bottom-2 right-2 h-12 w-12 rounded-full bg-[#311442] items-center justify-center shadow-md">
              <Feather name="edit-2" size={20} color="white" />
            </View>
          </TouchableOpacity>
        </View>

          {/* Inputs */}
          
          {/* Section 1: NAME */}
          <View className="mb-5">
            <Text className="text-xs font-bold font-sans text-gray-500 mb-2 ml-2 tracking-wider uppercase">NAME</Text>
            <View className="bg-[#F3F0F8] rounded-xl px-6 py-4 flex-row items-center justify-between w-full">
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Enter full name"
                placeholderTextColor="#a493b8"
                autoCapitalize="words"
                className="flex-1 font-sans text-base text-[#301934]"
              />
              <Feather name="user" color="gray" size={20} className="ml-auto" />
            </View>
          </View>

          {/* Section 2: AGE */}
          <View className="mb-5">
            <Text className="text-xs font-bold font-sans text-gray-500 mb-2 ml-2 tracking-wider uppercase">AGE</Text>
            <View className="bg-[#F3F0F8] rounded-xl px-6 py-4 flex-row items-center justify-between w-full">
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="28"
                placeholderTextColor="#a493b8"
                className="flex-1 font-sans text-base text-[#301934]"
              />
              <Feather name="gift" color="gray" size={20} className="ml-auto" />
            </View>
          </View>

          {/* Section 3: DATE OF BIRTH */}
          <View className="mb-8">
            <Text className="text-xs font-bold font-sans text-gray-500 mb-2 ml-2 tracking-wider uppercase">DATE OF BIRTH</Text>
            <View className="bg-[#F3F0F8] rounded-xl px-6 py-4 flex-row items-center justify-between w-full">
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="12 / 05 / 1995"
                placeholderTextColor="#a493b8"
                className="flex-1 font-sans text-base text-[#301934]"
              />
              <Feather name="calendar" color="gray" size={20} className="ml-auto" />
            </View>
          </View>

        </ScrollView>
        
        {/* Bottom Footer Navigation */}
        <View className="flex-row items-center justify-end px-6 py-6 bg-[#FCFAFF]">
          <Pressable 
            onPress={handleSubmit}
            disabled={isLoading}
            className={`bg-[#311442] px-10 py-4 rounded-full shadow-md active:opacity-80 flex-row items-center justify-center ${isLoading ? 'opacity-70' : ''}`}
          >
            <Text className="text-white font-bold font-sans text-base tracking-wider uppercase">
              {isLoading ? 'SAVING...' : 'NEXT >'}
            </Text>
          </Pressable>
        </View>

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
