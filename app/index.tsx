import { useEffect } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function SplashScreen() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      // Navigate to onboarding exactly after 3 seconds
      router.replace('/onboarding');
    }, 3000);

    return () => clearTimeout(timer); // Cleanup timeout if the component unmounts
  }, [router]);

  return (
    <View className="flex-1 items-center justify-center bg-theme-bg">
      {/* 
        Applying the 60-30-10 principles:
        60% Background: bg-theme-bg (#ede7f9)
        30% Surface Elements: The card (if any) or secondary elements. Let's use it for a decorative ring or subtle background behind the icon.
        10% Primary Color: theme-primary (#50256e) 
      */}
      
      {/* Decorative Container */}
      <View className="items-center justify-center w-40 h-40 rounded-full bg-theme-surface mb-8 shadow-sm">
        <View className="items-center justify-center w-32 h-32 rounded-full bg-theme-bg shadow-sm">
          {/* We can use the Activity icon as a placeholder for health/medical telemetry */}
          <MaterialCommunityIcons name="heart-pulse" size={48} color="#50256e" />
        </View>
      </View>

      {/* Typography */}
      <Text className="text-4xl font-sans font-bold text-theme-primary mb-2 tracking-tight">
        VitalSync
      </Text>
      <Text className="text-base font-sans text-theme-primary-light mb-12 opacity-80 text-center px-8">
        Connecting to your health vitals...
      </Text>

      {/* Loading Indicator */}
      <ActivityIndicator size="large" color="#50256e" />
    </View>
  );
}
