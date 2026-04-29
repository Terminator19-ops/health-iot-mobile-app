import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, Pressable, ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Keyboard } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { PhoneAuthProvider, signInWithCredential } from 'firebase/auth';
import { auth } from '../firebaseConfig';

export default function OTPVerificationScreen() {
  const router = useRouter();
  const { verificationId, phoneNumber, flow, role } = useLocalSearchParams();
  
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [timer, setTimer] = useState(30);

  const inputRefs = useRef<Array<TextInput | null>>([]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleOtpChange = (text: string, index: number) => {
    // Only allow numeric input
    const cleanedText = text.replace(/[^0-9]/g, '');
    
    const newOtp = [...otp];
    newOtp[index] = cleanedText;
    setOtp(newOtp);

    // Auto-advance to the next input if a number is typed
    if (cleanedText !== '' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    // Move backward to the previous input if Backspace is pressed on an empty digit
    if (e.nativeEvent.key === 'Backspace' && index > 0 && otp[index] === '') {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleResend = () => {
    if (timer === 0) {
      setTimer(30);
      // Implementation to re-trigger Firebase OTP sending would go here.
      // Usually requires going back to the first screen or handling recaptcha again.
      Alert.alert('Resend', 'A new code has been requested.');
    }
  };

  const handleVerifyOTP = async () => {
    const otpCode = otp.join('');
    if (otpCode.length !== 6) {
      Alert.alert('Error', 'Please enter a valid 6-digit code.');
      return;
    }
    
    if (!verificationId) {
      Alert.alert('Error', 'Missing verification session. Please go back and try again.');
      return;
    }

    Keyboard.dismiss();
    setIsLoading(true);

    try {
      const credential = PhoneAuthProvider.credential(
        verificationId as string,
        otpCode
      );
      
      // Perform Firebase login
      await signInWithCredential(auth, credential);
      
      // Check flow to determine navigation
      if (flow === 'login') {
        if (role === 'caregiver') {
          router.replace('/caregiver-home' as any);
        } else {
          router.replace('/home');
        }
      } else {
        // Default signup flow
        router.replace('/create-profile');
      }
      
    } catch (error: any) {
      console.error('OTP Verification Error:', error);
      Alert.alert('Verification Failed', 'The code you entered is invalid or has expired.');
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
        <View className="flex-grow pt-10 px-6 justify-between">
          
          <View>
            {/* Header: Center the title 'Verify Phone' at the top. Strict Forward-Only: no back button. */}
            <View className="mb-10 items-center">
              <Text className="text-3xl font-bold text-[#301934] font-sans">Verify Phone</Text>
            </View>

            {/* Instruction Text */}
            <View className="mb-10 items-center">
              <Text className="text-gray-500 text-center font-sans text-base">
                We have sent a 6-digit code to 
              </Text>
              <Text className="text-[#301934] text-center font-bold font-sans text-base mt-1">
                {phoneNumber || '+91 - XXXX XXXXXX'}
              </Text>
            </View>

            {/* OTP Input Row */}
            <View className="flex-row justify-between mb-8">
              {otp.map((digit, index) => (
                <TextInput
                  key={index}
                  ref={(ref) => { inputRefs.current[index] = ref; }}
                  value={digit}
                  onChangeText={(text) => handleOtpChange(text, index)}
                  onKeyPress={(e) => handleKeyPress(e, index)}
                  onFocus={() => setFocusedIndex(index)}
                  keyboardType="number-pad"
                  maxLength={1}
                  selectTextOnFocus
                  className={`h-14 w-12 bg-[#F3F0F8] rounded-xl text-center text-xl font-bold text-[#301934] border-2 transition-colors duration-200 ${
                    focusedIndex === index ? 'border-[#311442]' : 'border-transparent'
                  }`}
                />
              ))}
            </View>

            {/* Resend Timer */}
            <View className="items-center">
              <Pressable onPress={handleResend} disabled={timer > 0}>
                <Text className={`font-sans font-bold text-base ${timer > 0 ? 'text-gray-400' : 'text-[#311442] active:opacity-80'}`}>
                  {timer > 0 ? `Resend Code in ${timer}s` : 'Resend Code'}
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Verify Button Area at bottom right */}
          <View className="flex-row justify-end mb-10 pb-6">
            <Pressable 
              onPress={handleVerifyOTP} 
              disabled={isLoading}
              className={`rounded-full py-4 px-10 items-center active:opacity-80 flex-row justify-center shadow-[#311442]/20 ${isLoading ? 'bg-[#4a2e57]' : 'bg-[#311442] shadow-md'}`}
              style={Platform.OS === 'android' ? { elevation: isLoading ? 0 : 5 } : {}}
            >
              {isLoading ? (
                <>
                  <ActivityIndicator color="white" size="small" className="mr-2" />
                  <Text className="text-white font-bold font-sans text-base tracking-wider">VERIFYING...</Text>
                </>
              ) : (
                <Text className="text-white font-bold font-sans text-base tracking-wider">VERIFY</Text>
              )}
            </Pressable>
          </View>

        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
