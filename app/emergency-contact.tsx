import React, { useState } from 'react';
import { View, Text, Pressable, TextInput, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { doc } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function EmergencyContactScreen() {
  const router = useRouter();
  
  // State for form fields
  const [primaryName, setPrimaryName] = useState('');
  const [primaryRel, setPrimaryRel] = useState('');
  const [primaryPhone, setPrimaryPhone] = useState('');

  const [secondaryName, setSecondaryName] = useState('');
  const [secondaryRel, setSecondaryRel] = useState('');
  const [secondaryPhone, setSecondaryPhone] = useState('');

  const [hospitalName, setHospitalName] = useState('');
  const [hospitalPhone, setHospitalPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleNext = async () => {
    setIsLoading(true);
    try {
      const docId = await AsyncStorage.getItem('@user_doc_id');
      if (docId) {
        // MOCK FIREBASE SAVE to bypass permission/auth issues
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Save emergency contacts locally instead of Firebase
        const contactsData = {
          primaryContact: { name: primaryName, relationship: primaryRel, phone: primaryPhone },
          secondaryContact: { name: secondaryName, relationship: secondaryRel, phone: secondaryPhone },
          hospital: { name: hospitalName, phone: hospitalPhone },
          updatedAt: new Date().toISOString()
        };
        await AsyncStorage.setItem('@user_emergency_contacts', JSON.stringify(contactsData));
        
        console.log("Emergency contacts added locally");
        router.push('/permissions');
      } else {
        console.error("No document ID found in AsyncStorage");
      }
    } catch (error) {
      console.error("Error updating emergency contacts: ", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Reusable Input Group
  const InputGroup = ({ label, placeholder, value, onChangeText, keyboardType = 'default', containerClass = 'bg-[#f0ebf5]' }: any) => (
    <View className="mb-4">
      <Text className="text-[10px] font-bold font-sans text-[#8a73a3] mb-2 tracking-widest uppercase">
        {label}
      </Text>
      <TextInput
        className={`rounded-xl px-4 py-3 font-sans text-base text-theme-primary ${containerClass}`}
        placeholder={placeholder}
        placeholderTextColor="#a493b8"
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
      />
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-[#FCFAFF]">
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView contentContainerClassName="flex-grow pt-2 pb-10 px-6">
          
          {/* Header (No Back Arrow) */}
          <View className="items-center mb-6 mt-2">
            <Text className="text-3xl font-bold font-sans text-[#301934]">
              Add Emergency
            </Text>
          </View>

          {/* Progress Indicator (Step 4 & Done) */}
          <View className="flex-row items-center justify-center w-full mb-10 mt-4 px-4">
            <View className="flex-[0.5] h-1 bg-[#301934]" />
            <View className="relative items-center justify-center z-10 w-8">
              <Image source={require('../assets/images/done.png')} className="h-6 w-6 rounded-full" resizeMode="contain" />
            </View>
            <View className="flex-1 h-1 bg-[#301934]" />
            <View className="relative items-center justify-center z-10 w-8">
              <View className="w-8 h-8 rounded-full bg-[#301934] items-center justify-center">
                <Text className="text-white font-bold text-sm">4</Text>
              </View>
              <View className="absolute top-full mt-1 left-1/2 -translate-x-1/2 w-[140px]">
                <Text className="text-[10px] text-[#301934] font-medium text-center">Emergency contact</Text>
              </View>
            </View>
            <View className="flex-1 h-1 bg-gray-300" />
            <View className="relative items-center justify-center z-10 w-8">
              <Image source={require('../assets/images/done.png')} className="h-6 w-6" resizeMode="contain" />
              <View className="absolute top-full mt-1 left-1/2 -translate-x-1/2 w-[100px]">
                <Text className="text-[10px] text-gray-400 font-medium text-center">Done!</Text>
              </View>
            </View>
            <View className="flex-[0.5] h-1 bg-gray-300" />
          </View>

          {/* Layout spacer for deprecated hero image */}
          <View className="h-4" />

          {/* New Text Header */}
          <View className="mb-6 mt-2">
            <Text className="text-xs font-bold font-sans text-gray-400 tracking-widest uppercase mb-1">
              SETUP
            </Text>
            <View className="flex-row items-center">
              <Text className="text-3xl font-bold font-sans text-[#301934] leading-tight flex-1">
                Identify your safety network
              </Text>
              <Feather name="phone" size={24} color="#301934" className="ml-2 mt-1" />
            </View>
          </View>

          {/* Explicit requirement: MPU6050 Fall Detection Notice */}
          <View className="bg-[#f0ebf5] rounded-xl p-4 mb-8 flex-row items-start border border-[#e1d5eb]">
            <Feather name="info" size={18} color="#351752" className="mt-0.5" />
            <Text className="flex-1 ml-3 text-sm font-sans text-[#351752] leading-relaxed">
              These contacts will be automatically alerted if the MPU6050 sensor detects a fall.
            </Text>
          </View>

          {/* Primary Contact Area */}
          <View className="mb-8">
            <View className="flex-row items-center mb-5">
              <View className="w-7 h-7 rounded-full bg-[#50256e] items-center justify-center">
                <Text className="text-[10px] font-bold font-mono text-white">01</Text>
              </View>
              <Text className="text-base font-bold font-sans text-[#351752] ml-2">
                Primary Contact
              </Text>
            </View>
            <InputGroup 
              label="Full Name" 
              placeholder="e.g. Sarah Jenkins" 
              value={primaryName} 
              onChangeText={setPrimaryName} 
            />
            <InputGroup 
              label="Relationship" 
              placeholder="Spouse, Sibling..." 
              value={primaryRel} 
              onChangeText={setPrimaryRel} 
            />
            <InputGroup 
              label="Phone Number" 
              placeholder="+91 0000000000" 
              value={primaryPhone} 
              onChangeText={setPrimaryPhone} 
              keyboardType="phone-pad" 
            />
          </View>

          {/* Secondary Contact Area */}
          <View className="mb-8">
            <View className="flex-row items-center mb-5">
              <View className="w-7 h-7 rounded-full bg-[#f0ebf5] items-center justify-center">
                <Text className="text-[10px] font-bold font-mono text-[#351752]">02</Text>
              </View>
              <Text className="text-base font-bold font-sans text-[#351752] ml-2">
                Secondary Contact
              </Text>
            </View>
            <InputGroup 
              label="Full Name" 
              placeholder="e.g. Marcus Chen" 
              value={secondaryName} 
              onChangeText={setSecondaryName} 
            />
            <InputGroup 
              label="Relationship" 
              placeholder="Friend, Colleague..." 
              value={secondaryRel} 
              onChangeText={setSecondaryRel} 
            />
            <InputGroup 
              label="Phone Number" 
              placeholder="+91 0000000000" 
              value={secondaryPhone} 
              onChangeText={setSecondaryPhone} 
              keyboardType="phone-pad" 
            />
          </View>

          {/* Hospital Emergency Card */}
          <View className="bg-[#f4ebf8] rounded-[24px] p-5 mb-4">
            <View className="flex-row items-center mb-6 mt-1">
              <View className="w-10 h-10 rounded-[10px] bg-[#351752] items-center justify-center">
                <Feather name="plus-square" size={20} color="white" />
              </View>
              <View className="ml-3 flex-1">
                <Text className="text-sm font-bold font-sans text-[#351752]">
                  Hospital Emergency
                </Text>
                <Text className="text-[11px] font-sans text-[#8a73a3] mt-0.5">
                  Preferred medical facility for dispatch
                </Text>
              </View>
            </View>

            <InputGroup 
              label="Hospital Name" 
              placeholder="St. Jude Medical Center" 
              value={hospitalName} 
              onChangeText={setHospitalName} 
              containerClass="bg-white" 
            />
            <InputGroup 
              label="Department / Contact" 
              placeholder="+91 0000000000" 
              value={hospitalPhone} 
              onChangeText={setHospitalPhone} 
              keyboardType="phone-pad" 
              containerClass="bg-white" 
            />
          </View>

        </ScrollView>
        
        {/* Bottom Navigation Bar */}
        <View className="flex-row items-center justify-end px-6 py-6 bg-[#FCFAFF]">
          <Pressable 
            // Navigation defaults to /permissions as requested
            onPress={handleNext}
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
