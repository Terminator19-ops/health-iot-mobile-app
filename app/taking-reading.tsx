import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState, useRef } from 'react';
import { Pressable, Text, View, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

export default function TakingReadingScreen() {
  const router = useRouter();
  const [timeLeft, setTimeLeft] = useState(30);

  // Animation values
  const rippleScale = useRef(new Animated.Value(1)).current;
  const rippleOpacity = useRef(new Animated.Value(0.6)).current;
  const textOpacity = useRef(new Animated.Value(1)).current;

  // Background Ripple Setup
  useEffect(() => {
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
    
    if (timeLeft > 0) {
      rippleLoop.start();
    } else {
      rippleLoop.stop();
      rippleOpacity.setValue(0);
    }

    return () => rippleLoop.stop();
  }, [rippleScale, rippleOpacity, timeLeft > 0]);

  // Text Pulsation Setup (2.5s cycle)
  useEffect(() => {
    const textLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(textOpacity, {
          toValue: 0.3,
          duration: 1250,
          useNativeDriver: true,
        }),
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 1250,
          useNativeDriver: true,
        }),
      ])
    );

    if (timeLeft > 0) {
      textLoop.start();
    } else {
      textLoop.stop();
      textOpacity.setValue(1); // Solid for 'DONE!'
    }

    return () => textLoop.stop();
  }, [textOpacity, timeLeft > 0]);

  // Timer Countdown Logic
  useEffect(() => {
    if (timeLeft === 0) {
      return; // Do not auto-navigate anymore! Force user to click NEXT when DONE.
    }

    const timerId = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timerId);
  }, [timeLeft]);

  // Derived Sequence Message Mapping
  const getMessage = () => {
    if (timeLeft > 15) return 'Please Stay Still';
    if (timeLeft > 10) return 'You Are Doing Great!';
    if (timeLeft > 0) return 'Almost There!';
    return 'DONE!';
  };

  return (
    <SafeAreaView className="flex-1 bg-[#FCFAFF]">
      {/* Header (No Back Arrow) */}
      <View className="items-center px-6 py-4 mb-2 mt-4">
        <Text className="text-3xl font-bold font-sans text-[#301934]">
          Taking Readings
        </Text>
      </View>

      <View className="flex-1 items-center justify-center -mt-10 px-8">
        
        {/* Dynamic Pulsating Message Group */}
        <Animated.View style={{ opacity: textOpacity }} className="mb-12 h-6 justify-center">
          <Text className="text-base font-bold font-sans text-gray-500 text-center tracking-wide">
            {getMessage()}
          </Text>
        </Animated.View>

        {/* Circular Timer UI */}
        <View className="items-center justify-center relative mb-12 w-[260px] h-[260px]">
          {/* Animated Pulsating Ripple */}
          <Animated.View 
            className="absolute w-full h-full rounded-full bg-gray-400"
            style={{ 
              opacity: rippleOpacity,
              transform: [{ scale: rippleScale }],
              zIndex: -1
            }}
          />
          <Svg width={260} height={260} className="absolute">
            {/* Outer Track */}
            <Circle
              cx={130}
              cy={130}
              r={127}
              stroke="#ebe5f0"
              strokeWidth={6}
              fill="none"
            />
            {/* Active Completion Ring */}
            <Circle
              cx={130}
              cy={130}
              r={127}
              stroke="#311442"
              strokeWidth={6}
              fill="none"
              strokeDasharray={2 * Math.PI * 127}
              strokeDashoffset={(2 * Math.PI * 127) * (1 - timeLeft / 30)}
              strokeLinecap="round"
              origin="130, 130"
              rotation="-90"
            />
          </Svg>

          {/* Inner Layer 1 Background */}
          <View className="w-[230px] h-[230px] rounded-full bg-[#f4ebf8] items-center justify-center absolute">
            {/* Inner Layer 2 White Center */}
            <View className="w-[196px] h-[196px] rounded-full bg-white items-center justify-center shadow-sm">
              <Text
                className="text-[72px] font-bold font-mono text-[#301934] leading-none tracking-tighter mt-4"
              >
                00:{timeLeft.toString().padStart(2, '0')}
              </Text>
              <Text className="text-[12px] font-bold font-sans text-gray-400 mt-2 tracking-[0.25em] pl-1 uppercase">
                Timer
              </Text>
            </View>
          </View>
        </View>

        {/* Pagination Indicators */}
        <View className="flex-row items-center justify-center gap-2 mb-10">
          <View className="w-6 h-1.5 rounded-full bg-[#311442]" />
          <View className="w-1.5 h-1.5 rounded-full bg-[#d3c5e0]" />
          <View className="w-1.5 h-1.5 rounded-full bg-[#d3c5e0]" />
        </View>
      </View>

      {/* Conditional Next Button Footer */}
      <View className="pb-8 bg-[#FCFAFF]">
        <Pressable
          onPress={() => {
            if (timeLeft === 0) router.push('/reading-result');
          }}
          className={`py-4 mx-8 rounded-full items-center justify-center shadow-md ${timeLeft === 0 ? 'bg-[#311442] active:opacity-80' : 'bg-gray-300'}`}
        >
          <Text className="text-white font-bold font-sans text-base tracking-widest uppercase">
            NEXT
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
