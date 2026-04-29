import React, { useRef, useState, useEffect } from 'react';
import { View, Text, Animated, PanResponder, Easing } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function SlideToSOSButton({ targetRoute = '/sos-alert' }: { targetRoute?: string }) {
  const router = useRouter();
  const [containerWidth, setContainerWidth] = useState(0);
  const slideAnim = useRef(new Animated.Value(0)).current;

  // Knob dimensions
  const knobSize = 44; // Outer red halo size
  const padding = 6; // Padding from the container edges
  const maxSlide = Math.max(1, containerWidth - knobSize - (padding * 2));

  // Ref to hold the latest maxSlide for the pan responder closure
  const maxSlideRef = useRef(maxSlide);
  useEffect(() => {
    maxSlideRef.current = maxSlide;
  }, [maxSlide]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gestureState) => {
        let newX = gestureState.dx;
        const currentMax = maxSlideRef.current;
        
        if (newX < 0) newX = 0;
        if (newX > currentMax) newX = currentMax;
        
        slideAnim.setValue(newX);
      },
      onPanResponderRelease: (_, gestureState) => {
        const currentMax = maxSlideRef.current;
        // If slid more than 60%, trigger SOS
        if (gestureState.dx > currentMax * 0.6) {
          Animated.timing(slideAnim, {
            toValue: currentMax,
            duration: 300, // 300ms as per Figma spec
            easing: Easing.out(Easing.ease), // Ease out as per Figma spec
            useNativeDriver: false,
          }).start(() => {
            router.push(targetRoute as any);
            // Reset slider after a short delay so it's ready when returning
            setTimeout(() => {
              slideAnim.setValue(0);
            }, 500);
          });
        } else {
          // Snap back to start
          Animated.timing(slideAnim, {
            toValue: 0,
            duration: 300, // 300ms as per Figma spec
            easing: Easing.out(Easing.ease),
            useNativeDriver: false,
          }).start();
        }
      },
    })
  ).current;

  // No longer need this empty useEffect


  // Interpolate Opacities for Crossfade
  const opacitySlideText = slideAnim.interpolate({
    inputRange: [0, maxSlide * 0.4],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const opacityEmergencyText = slideAnim.interpolate({
    inputRange: [maxSlide * 0.6, maxSlide],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  return (
    <View 
      className="bg-[#6f1212] rounded-[32px] h-[60px] justify-center w-full overflow-hidden" 
      style={{ elevation: 4, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 6, shadowOffset: { width: 0, height: 3 } }}
      onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
    >
      {/* Default State Text */}
      <Animated.Text 
        className="text-white/90 font-bold text-[12px] tracking-wide absolute w-full text-center pl-8" 
        style={{ opacity: opacitySlideText }}
        pointerEvents="none"
      >
        Slide for SOS
      </Animated.Text>

      {/* Active State Text */}
      <Animated.Text 
        className="text-white/90 font-bold text-[12px] tracking-wide absolute w-full text-center pr-8" 
        style={{ opacity: opacityEmergencyText }}
        pointerEvents="none"
      >
        Emergency
      </Animated.Text>
      
      {/* Sliding Knob */}
      <Animated.View 
        {...panResponder.panHandlers}
        style={{ transform: [{ translateX: slideAnim }] }}
        className="absolute left-1.5 top-0 bottom-0 justify-center z-10"
      >
        {/* Outer Knob Halo */}
        <View 
          className="bg-[#c22e2e] rounded-full items-center justify-center shadow-sm" 
          style={{ width: knobSize, height: knobSize, elevation: 2 }}
        >
          {/* Inner White Circle */}
          <View className="bg-white w-7 h-7 rounded-full items-center justify-center">
            <Feather name="clock" size={16} color="#c22e2e" />
          </View>
        </View>
      </Animated.View>
    </View>
  );
}
