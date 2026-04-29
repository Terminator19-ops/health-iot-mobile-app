import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, Dimensions, Animated, SafeAreaView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LineChart } from 'react-native-chart-kit';
import Svg, { Circle } from 'react-native-svg';

const screenWidth = Dimensions.get('window').width;

export default function LiveEcgScreen() {
  const router = useRouter();

  // State for Live Data
  const [ecgData, setEcgData] = useState<number[]>(Array(30).fill(0));
  const [bpmValue, setBpmValue] = useState<string>('--');
  
  // Timer State
  const [timeLeft, setTimeLeft] = useState(15);

  // Animation values for the timer
  const textOpacity = useRef(new Animated.Value(1)).current;

  // Fetching Logic
  useEffect(() => {
    let timerId: ReturnType<typeof setInterval>;

    const fetchData = async () => {
      if (timeLeft <= 0) return; // Stop fetching if timer ends

      try {
        const [resEcg, resBpm] = await Promise.all([
          fetch('https://blynk.cloud/external/api/get?token=C-Ovqyps3ufg0aoNrW4TfAaegXZc7v34&v0'),
          fetch('https://blynk.cloud/external/api/get?token=C-Ovqyps3ufg0aoNrW4TfAaegXZc7v34&v1')
        ]);
        
        const ecgText = await resEcg.text();
        const bpmText = await resBpm.text();

        // Convert to number
        const ecgValue = Number(ecgText);
        
        setBpmValue(bpmText);
        setEcgData(prev => {
          const newData = [...prev];
          newData.shift(); // remove first
          newData.push(ecgValue); // add new to end
          return newData;
        });

      } catch (error) {
        console.error('Error fetching Blynk API data:', error);
      }
    };

    // Initial fetch
    fetchData();
    
    // Polling every 1000ms
    if (timeLeft > 0) {
      timerId = setInterval(fetchData, 1000);
    }

    return () => clearInterval(timerId);
  }, [timeLeft]);

  // Timer Countdown Logic
  useEffect(() => {
    if (timeLeft === 0) {
      router.push('/ecg-summary' as any); // Navigate when done
      return;
    }

    const timerId = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timerId);
  }, [timeLeft]);

  // Pulsating Text Animation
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
      textOpacity.setValue(1);
    }

    return () => textLoop.stop();
  }, [textOpacity, timeLeft > 0]);

  // Prepare data for the chart
  const chartData = {
    labels: [],
    datasets: [
      {
        data: ecgData.length > 0 ? ecgData : [0], // Ensure array isn't empty to prevent crash
        color: (opacity = 1) => `rgba(49, 20, 66, ${opacity})`, // Dark purple #311442
        strokeWidth: 4, 
      }
    ]
  };

  return (
    <SafeAreaView className="flex-1 bg-[#FDF2F8]">
      {/* Header */}
      <View className="flex-row items-center px-6 py-4 mt-2 relative justify-center">
        <TouchableOpacity 
          onPress={() => router.back()} 
          className="absolute left-6 z-10 w-10 h-10 justify-center"
        >
          <Feather name="chevron-left" size={28} color="#311442" />
        </TouchableOpacity>
        <Text className="text-[#311442] text-[18px] font-bold">
          ECG Recording
        </Text>
      </View>

      <View className="flex-1 items-center justify-between py-6">
        
        {/* Top Section */}
        <View className="items-center">
          <Animated.View style={{ opacity: textOpacity }} className="mb-8">
            <Text className="text-[15px] font-medium text-[#311442] tracking-wide">
              Please Stay Still
            </Text>
          </Animated.View>

          <View className="flex-row items-baseline mb-4">
            <Text className="text-[84px] font-medium text-[#311442] leading-[90px]" style={{ fontFamily: 'GeistMono_600SemiBold' }}>
              {bpmValue === '--' ? '0' : bpmValue}
            </Text>
            <Text className="text-[24px] font-medium text-[#311442] ml-1">
              BPM
            </Text>
          </View>
        </View>

        {/* Live ECG Chart */}
        <View className="w-full items-center justify-center -ml-4 my-4 h-[220px]">
          <LineChart
            data={chartData}
            width={screenWidth + 20} // Slightly wider to hide edges
            height={220}
            withDots={false}
            withInnerLines={false}
            withOuterLines={false}
            withVerticalLabels={false}
            withHorizontalLabels={false}
            withShadow={false}
            chartConfig={{
              backgroundColor: 'transparent',
              backgroundGradientFrom: '#FDF2F8', // match background
              backgroundGradientTo: '#FDF2F8',
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(49, 20, 66, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              style: {
                borderRadius: 0,
              },
              propsForBackgroundLines: {
                strokeWidth: 0,
              },
            }}
            bezier // Adds smooth curves to the line
            style={{
              paddingRight: 0,
              paddingLeft: 0,
              marginVertical: 8,
              borderRadius: 0,
            }}
          />
        </View>

        {/* Circular Timer (Matching Design) */}
        <View className="items-center justify-center relative w-[220px] h-[220px] mb-8">
          
          {/* Faint Outer Circle */}
          <View className="absolute w-[220px] h-[220px] rounded-full bg-[#fdf2f8]" style={{ borderWidth: 1, borderColor: 'rgba(49, 20, 66, 0.03)' }} />
          <View className="absolute w-[180px] h-[180px] rounded-full bg-[#fae8f2]" />
          
          {/* Inner Light Purple Circle */}
          <View className="absolute w-[140px] h-[140px] rounded-full bg-[#f4ebf8] border border-[#eee2f5]" />

          {/* Time Display */}
          <View className="items-center justify-center z-10 mt-2">
            <Text className="text-[54px] font-bold text-[#311442] leading-[58px]" style={{ fontFamily: 'GeistMono_900Black' }}>
              {timeLeft.toString().padStart(2, '0')}
            </Text>
            <Text className="text-[11px] font-bold tracking-[0.25em] text-[#a493b8] mt-1 uppercase">
              Timer
            </Text>
          </View>
        </View>

      </View>
    </SafeAreaView>
  );
}
