import React, { useState, useRef } from 'react';
import { View, Text, Pressable, TextInput, KeyboardAvoidingView, Platform, ScrollView, Image, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { FirebaseRecaptchaVerifierModal } from 'expo-firebase-recaptcha';
import { signInWithPhoneNumber } from 'firebase/auth';
import { auth, app, firebaseConfig } from '../firebaseConfig';

export default function LoginScreen() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<'patient' | 'caregiver'>('patient');
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const recaptchaVerifier = useRef(null);

  const handleLogin = async () => {
    if (!phone) {
      Alert.alert('Error', 'Please enter a valid phone number.');
      return;
    }
    
    setIsLoading(true);
    try {
      // Format with +91 prefix implicitly if missing, and ensure strictly digits
      const cleaned = phone.replace(/\D/g, '');
      const formattedPhone = phone.startsWith('+') ? `+${cleaned}` : `+91${cleaned}`;
      
      // Perform Firebase phone sign-in request
      const confirmation = await signInWithPhoneNumber(auth, formattedPhone, recaptchaVerifier.current as any);
      
      // Navigate to OTP hook passing verification ID payload and flow details
      router.push({ 
        pathname: '/otp-verification', 
        params: { 
          verificationId: confirmation.verificationId,
          flow: 'login',
          role: selectedRole
        } 
      });
    } catch (err: any) {
      console.log('Firebase OTP Error details:', err);
      console.error(err);
      Alert.alert('Error sending OTP', err.message || 'Failed to send verification code.');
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
          
          {/* Header */}
          <View className="mb-6">
            <TouchableOpacity onPress={() => router.back()} className="self-start">
              <Feather name="arrow-left" size={24} color="#301934" />
            </TouchableOpacity>
          </View>

          {/* Progress Indicator */}
          <View className="items-center mb-8">
            <View className="flex-row items-center justify-center w-full px-12">
              <View className="flex-1 h-1 bg-[#301934]" />
              <View className="w-8 h-8 rounded-full bg-[#301934] items-center justify-center mx-2 z-10">
                <Text className="text-white font-bold text-sm">1</Text>
              </View>
              <View className="flex-1 h-1 bg-gray-300" />
              <View className="w-8 h-8 rounded-full bg-[#301934] items-center justify-center mx-2 z-10">
                <Text className="text-white font-bold text-sm">2</Text>
              </View>
            </View>
            <Text className="text-[10px] text-[#301934] mt-1 font-medium text-center absolute top-10 left-[26%]">Role Selection</Text>
          </View>

          {/* Title */}
          <View className="items-center mb-10 mt-6">
            <Text className="text-2xl font-bold font-sans text-[#301934]">Who Are You?</Text>
          </View>

          {/* Role Cards Row */}
          <View className="flex-row justify-between mb-10">
            
            {/* Patient Card */}
            <Pressable 
              onPress={() => setSelectedRole('patient')}
              className={`w-[45%] aspect-square rounded-[32px] items-center justify-center transition-colors duration-200 ${
                selectedRole === 'patient' 
                  ? 'border border-[#301934] bg-white' 
                  : 'bg-[#F3F0F8]'
              }`}
            >
              <View className="mb-3">
                <Image 
                  source={require('../assets/images/patient-icon.png')} 
                  className="h-16 w-16 mb-2" 
                  resizeMode="contain" 
                />
              </View>
              <Text className={`font-sans text-[13px] ${
                selectedRole === 'patient' ? 'text-[#301934] font-medium' : 'text-gray-500'
              }`}>
                {"I'm a Patient"}
              </Text>
            </Pressable>

            {/* Caregiver Card */}
            <Pressable 
              onPress={() => setSelectedRole('caregiver')}
              className={`w-[45%] aspect-square rounded-[32px] items-center justify-center transition-colors duration-200 ${
                 selectedRole === 'caregiver' 
                  ? 'border border-[#301934] bg-white' 
                  : 'bg-[#F3F0F8]'
              }`}
            >
              <View className="mb-3">
                <Image 
                  source={require('../assets/images/caregiver-icon.png')} 
                  className="h-16 w-16 mb-2" 
                  resizeMode="contain" 
                />
              </View>
              <Text className={`font-sans text-[13px] ${
                selectedRole === 'caregiver' ? 'text-[#301934] font-medium' : 'text-gray-500'
              }`}>
                Caregiver
              </Text>
            </Pressable>
          </View>

          {/* Phone Number Input */}
          <View className="mb-6">
            <Text className="text-[12px] font-sans text-[#301934] mb-2 ml-1">Phone Number</Text>
            <View className="bg-[#EAE4F2] rounded-xl px-4 py-4">
              <TextInput
                value={phone}
                onChangeText={setPhone}
                placeholder="+91 000-000-0000"
                placeholderTextColor="#a493b8"
                keyboardType="phone-pad"
                className="font-mono text-base text-[#301934]"
              />
            </View>
          </View>

          {/* Login Button */}
          <Pressable 
            onPress={handleLogin} 
            disabled={isLoading}
            className={`rounded-[32px] py-4 items-center active:opacity-80 flex-row justify-center ${isLoading ? 'bg-[#4a2e57]' : 'bg-[#43235A]'}`}
          >
            {isLoading ? (
              <>
                <ActivityIndicator color="white" size="small" className="mr-2" />
                <Text className="text-white font-bold font-sans text-sm">Logging in...</Text>
              </>
            ) : (
              <Text className="text-white font-bold font-sans text-[15px]">Login</Text>
            )}
          </Pressable>

        </ScrollView>
        
        {/* Fixed Bottom Bar */}
        <View className="flex-row items-center justify-between px-6 py-6 bg-[#FCFAFF]">
          <Pressable onPress={() => router.back()} className="flex-row items-center p-2">
            <Feather name="chevron-left" size={16} color="#301934" />
            <Text className="text-[11px] font-bold font-sans text-[#301934] uppercase ml-1 tracking-wider">BACK</Text>
          </Pressable>
          
          <Pressable 
            onPress={() => {
              if (selectedRole === 'caregiver') {
                router.push('/caregiver-home' as any);
              } else {
                router.push('/home');
              }
            }}
            className="flex-row items-center bg-[#43235A] py-3.5 px-6 rounded-[24px] active:opacity-80"
          >
            <Text className="text-[11px] font-bold font-sans text-white uppercase tracking-wider mr-1">NEXT</Text>
            <Feather name="chevron-right" size={16} color="white" />
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      {/* Recaptcha Verification Modal specifically loaded globally */}
      <FirebaseRecaptchaVerifierModal
        ref={recaptchaVerifier}
        firebaseConfig={firebaseConfig}
        attemptInvisibleVerification={false}
      />
    </SafeAreaView>
  );
}
