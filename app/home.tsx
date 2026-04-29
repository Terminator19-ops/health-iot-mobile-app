import React, { useState, useEffect, useRef } from 'react';
import { View, Text, Image, TouchableOpacity, ScrollView, SafeAreaView, Dimensions, Animated, Share, Modal } from 'react-native';
import { Feather, MaterialIcons, Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Svg, { Path, Polyline, Circle } from 'react-native-svg';
import { auth } from '../firebaseConfig';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SlideToSOSButton from '../components/SlideToSOSButton';

export default function HomeScreen() {
  const router = useRouter();
  const [userData, setUserData] = useState({ name: 'User', profileImage: null as string | null, condition: null });
  const [selectedHrIndex, setSelectedHrIndex] = useState(3);
  const [selectedSpo2Index, setSelectedSpo2Index] = useState(4);
  const [isQRModalVisible, setIsQRModalVisible] = useState(false);
  const growAnim = useRef(new Animated.Value(0)).current;

  // Blynk API state for Share functionality
  const [ecg, setEcg] = useState<string | number>('--');
  const [bpm, setBpm] = useState<string | number>('--');
  const [spo2, setSpo2] = useState<string | number>('--');
  const [motion, setMotion] = useState<string | number>('--');

  // Anomaly Tracking Refs
  const spo2AnomalyStart = useRef<number | null>(null);
  const bpmAnomalyStart = useRef<number | null>(null);
  const fallSpikeTime = useRef<number | null>(null);
  const postFallStillnessStart = useRef<number | null>(null);
  const isSosActiveRef = useRef(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resEcg, resBpm, resSpo2, resMotion] = await Promise.all([
          fetch('https://blynk.cloud/external/api/get?token=C-Ovqyps3ufg0aoNrW4TfAaegXZc7v34&v0'),
          fetch('https://blynk.cloud/external/api/get?token=C-Ovqyps3ufg0aoNrW4TfAaegXZc7v34&v1'),
          fetch('https://blynk.cloud/external/api/get?token=C-Ovqyps3ufg0aoNrW4TfAaegXZc7v34&v2'),
          fetch('https://blynk.cloud/external/api/get?token=C-Ovqyps3ufg0aoNrW4TfAaegXZc7v34&v3')
        ]);
        
        const fetchedEcg = await resEcg.text();
        const fetchedBpm = await resBpm.text();
        const fetchedSpo2 = await resSpo2.text();
        const fetchedMotion = await resMotion.text();

        setEcg(fetchedEcg);
        setBpm(fetchedBpm);
        setSpo2(fetchedSpo2);
        setMotion(fetchedMotion);

        // --- ANOMALY DETECTION ENGINE ---
        const now = Date.now();
        const numSpo2 = parseFloat(fetchedSpo2);
        const numBpm = parseFloat(fetchedBpm);
        const numMotion = parseFloat(fetchedMotion);

        let sosTriggered = false;
        let reason = '';

        // SpO2 Logic (< 88 for 5s)
        if (!isNaN(numSpo2)) {
          if (numSpo2 < 88) {
            if (!spo2AnomalyStart.current) spo2AnomalyStart.current = now;
            else if (now - spo2AnomalyStart.current >= 5000) {
              sosTriggered = true; reason = 'Low SpO2';
            }
          } else {
            spo2AnomalyStart.current = null;
          }
        }

        // BPM Logic (< 50 or > 120 for 5s)
        if (!isNaN(numBpm)) {
          if (numBpm < 50 || numBpm > 120) {
            if (!bpmAnomalyStart.current) bpmAnomalyStart.current = now;
            else if (now - bpmAnomalyStart.current >= 5000) {
              sosTriggered = true; reason = 'Abnormal Heart Rate';
            }
          } else {
            bpmAnomalyStart.current = null;
          }
        }

        // Fall Logic (Motion > 20, followed by Motion < 5 for 3s)
        if (!isNaN(numMotion)) {
          if (numMotion > 20) {
            fallSpikeTime.current = now;
            postFallStillnessStart.current = null; // Reset stillness tracker
          } else if (fallSpikeTime.current && now - fallSpikeTime.current < 10000) { 
            // Look for stillness within 10s of the spike
            if (numMotion < 5) {
              if (!postFallStillnessStart.current) postFallStillnessStart.current = now;
              else if (now - postFallStillnessStart.current >= 3000) {
                sosTriggered = true; reason = 'Fall Detected';
                fallSpikeTime.current = null; // Reset so it doesn't re-trigger infinitely
              }
            } else {
              postFallStillnessStart.current = null; // Movement detected, cancel stillness
            }
          } else {
            fallSpikeTime.current = null; // Expire spike
          }
        }

        // Trigger Local SOS
        if (sosTriggered && !isSosActiveRef.current) {
          isSosActiveRef.current = true;
          router.push('/sos-alert');
        }
      } catch (error) {
        console.error('Error fetching Blynk API data:', error);
      }
    };
    
    fetchData();
    const interval = setInterval(fetchData, 1000); // Increased to 1s for accurate 5s threshold
    return () => clearInterval(interval);
  }, []);

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Patient Health Monitor Readings:\nECG: ${ecg}\nHeart Rate: ${bpm} BPM\nSpO2: ${spo2}%\nMotion: ${motion}`,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  useEffect(() => {
    Animated.spring(growAnim, {
      toValue: 1,
      friction: 6,
      useNativeDriver: false,
    }).start();
  }, [growAnim]);

    const fetchLocalData = async () => {
      try {
        const profileStr = await AsyncStorage.getItem('@user_profile');
        if (profileStr) {
          const profile = JSON.parse(profileStr);
          setUserData({ 
            name: profile.name || 'User', 
            profileImage: profile.profileImage || null,
            condition: null
          } as any);
        }
      } catch (error) {
        console.error('Error fetching local profile:', error);
      }
    };
    fetchLocalData();

  const handleTakeReading = () => {
    router.push('/taking-reading');
  };

  const hrData = [
    { height: 35, label: '18', status: 'excellent' },
    { height: 50, label: '19', status: 'critical' },
    { height: 30, label: '20' },
    { height: 69, label: '21', status: 'excellent' },
    { height: 40, label: '22', status: 'excellent' },
    { height: 25, label: '23', status: 'excellent' },
  ];

  const spo2Data = [
    { height: 40, label: '18', status: 'excellent' },
    { height: 60, label: '19', status: 'excellent' },
    { height: 35, label: '20', status: 'critical' },
    { height: 50, label: '21' },
    { height: 69, label: '22', status: 'excellent' },
    { height: 30, label: '23', status: 'excellent' },
  ];

  return (
    <SafeAreaView className="flex-1 bg-[#FCFAFF]">
      <ScrollView 
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Section */}
        <View className="flex-row items-center justify-between px-6 pt-4 pb-4">
          <View className="flex-row items-center gap-3">
            <View className="rounded-full border-[2.5px] border-[#311442] p-[2px] bg-white">
              <Image 
                source={userData.profileImage ? { uri: userData.profileImage } : require('../assets/images/create-profile-hero.png')} 
                className="w-[46px] h-[46px] rounded-full bg-[#F3F0F8]" 
              />
            </View>
            <View>
              <Text className="text-gray-600 text-[15px] font-medium mb-0.5">Good Morning,</Text>
              <Text className="text-[#311442] text-[22px] font-bold">{userData.name || 'Abhishek'}</Text>
            </View>
          </View>
          
          <View className="flex-row items-center gap-4">
            <TouchableOpacity onPress={() => setIsQRModalVisible(true)} activeOpacity={0.7} className="items-center justify-center">
              <MaterialIcons name="qr-code-2" size={28} color="#311442" />
            </TouchableOpacity>

            <TouchableOpacity activeOpacity={0.7} className="relative justify-center items-center h-10 w-10 rounded-full border-[1.5px] border-[#311442] bg-[#F3F0F8]">
              <Ionicons name="notifications" size={20} color="#311442" />
              <View className="absolute bottom-0 right-0 w-3 h-3 bg-[#DC2626] rounded-full border-[1.5px] border-[#FCFAFF]" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Summary Text Section */}
        <View className="px-6 mb-5 mt-2">
          <Text className="text-[#311442] text-[22px] font-black mb-1.5">Here's your summary</Text>
          <View className="flex-row items-center flex-wrap">
            <Text className="text-gray-500 text-[15px] font-medium">Your resting HR is 3 BPM </Text>
            <View className="mx-1 mt-[2px]">
               <Feather name="trending-down" size={18} color="#166534" />
            </View>
            <Text className="text-gray-500 text-[15px] font-medium">than yesterday.</Text>
          </View>
        </View>

        {/* Heart Rate Card */}
        <View className="mx-6 mb-4 bg-[#311442] rounded-[32px] p-6 shadow-sm" style={{ elevation: 4, shadowColor: '#311442', shadowOpacity: 0.2, shadowRadius: 8 }}>
          {/* Top Row */}
          <View className="flex-row justify-between items-center mb-6">
            <View className="flex-row items-center gap-2.5">
              <View className="border border-white/20 rounded-xl p-2 bg-white/5">
                <Feather name="heart" size={18} color="#166534" />
              </View>
              <Text className="text-white text-[17px] font-bold tracking-wide">Heart Rate</Text>
            </View>
            <View className="flex-row items-center gap-1.5">
              <View className={`w-2 h-2 rounded-full ${bpm === '--' ? 'bg-gray-400' : Number(bpm) >= 60 && Number(bpm) <= 100 ? 'bg-[#166534]' : 'bg-[#DC2626]'}`} />
              <Text className="text-white font-bold text-[11px] tracking-wider uppercase">
                {bpm === '--' ? 'No Reading' : Number(bpm) >= 60 && Number(bpm) <= 100 ? 'Excellent' : 'Warning'}
              </Text>
            </View>
          </View>
          
          {/* Content Row */}
          <View className="flex-row justify-between items-end">
            <View className="pb-1">
              <View className="flex-row items-baseline gap-1 mb-[2px]">
                <Text className="text-white text-[52px] leading-[58px]" style={{ fontFamily: 'GeistMono_600SemiBold' }}>
                  {bpm}
                </Text>
                <Text className="text-white text-[18px] font-bold">BPM</Text>
              </View>
              <Text className="text-gray-300 text-[11px] font-semibold tracking-wider">24 March 2026</Text>
            </View>
            {/* Mock Chart */}
            <View className="flex-row gap-2 items-end pb-1.5">
              {hrData.map((b, i) => (
                <TouchableOpacity 
                  key={i} 
                  className="items-center justify-end"
                  onPress={() => setSelectedHrIndex(i)}
                  activeOpacity={0.7}
                >
                  <View className="items-center gap-[4px] justify-end">
                    <View 
                      className={`w-[10px] h-[10px] rounded-full ${b.status === 'excellent' ? 'bg-[#16A34A]' : b.status === 'critical' ? 'bg-[#DC2626]' : 'bg-transparent'}`} 
                    />
                    <Animated.View 
                      className={`w-[10px] rounded-full ${selectedHrIndex === i ? 'bg-[#9333EA]' : 'bg-[#E8E2F4]'}`} 
                      style={{ 
                        height: growAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0, b.height]
                        }), 
                        opacity: selectedHrIndex === i ? 1 : 0.9 
                      }}
                    />
                  </View>
                  <Text className="text-white/80 text-[10px] font-bold mt-[2px]">{b.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* SPO2 Card */}
        <View className="mx-6 mb-6 bg-[#311442] rounded-[32px] p-6 shadow-sm" style={{ elevation: 4, shadowColor: '#311442', shadowOpacity: 0.2, shadowRadius: 8 }}>
          {/* Top Row */}
          <View className="flex-row justify-between items-center mb-6">
            <View className="flex-row items-center gap-2.5">
              <View className="border border-white/20 rounded-xl p-2 bg-white/5">
                <Feather name="droplet" size={18} color="#0EA5E9" />
              </View>
              <Text className="text-white text-[17px] font-bold tracking-wide">SPO2</Text>
            </View>
            <View className="flex-row items-center gap-1.5">
              <View className={`w-2 h-2 rounded-full ${spo2 === '--' ? 'bg-gray-400' : Number(spo2) > 95 ? 'bg-[#166534]' : 'bg-[#DC2626]'}`} />
              <Text className="text-white font-bold text-[11px] tracking-wider uppercase">
                {spo2 === '--' ? 'No Reading' : Number(spo2) > 95 ? 'Excellent' : 'Warning'}
              </Text>
            </View>
          </View>
          
          {/* Content Row */}
          <View className="flex-row justify-between items-end">
            <View className="pb-1">
              <View className="flex-row items-baseline gap-1 mb-[2px]">
                <Text className="text-white text-[52px] leading-[58px]" style={{ fontFamily: 'GeistMono_600SemiBold' }}>
                  {spo2}
                </Text>
                <Text className="text-white text-[18px] font-bold">%</Text>
              </View>
              <Text className="text-gray-300 text-[11px] font-semibold tracking-wider">24 March 2026</Text>
            </View>
            {/* Mock Chart */}
            <View className="flex-row gap-2 items-end pb-1.5">
              {spo2Data.map((b, i) => (
                <TouchableOpacity 
                  key={i} 
                  className="items-center justify-end"
                  onPress={() => setSelectedSpo2Index(i)}
                  activeOpacity={0.7}
                >
                  <View className="items-center gap-[4px] justify-end">
                    <View 
                      className={`w-[10px] h-[10px] rounded-full ${b.status === 'excellent' ? 'bg-[#16A34A]' : b.status === 'critical' ? 'bg-[#DC2626]' : 'bg-transparent'}`} 
                    />
                    <Animated.View 
                      className={`w-[10px] rounded-full ${selectedSpo2Index === i ? 'bg-[#9333EA]' : 'bg-[#E8E2F4]'}`} 
                      style={{ 
                        height: growAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0, b.height]
                        }), 
                        opacity: selectedSpo2Index === i ? 1 : 0.9 
                      }}
                    />
                  </View>
                  <Text className="text-white/80 text-[10px] font-bold mt-[2px]">{b.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Bottom Action Grid */}
        <View className="flex-row justify-between px-6 pb-6">
          {/* Left Column (Take ECG) */}
          <View className="w-[48%] bg-[#311442] rounded-[32px] p-5 justify-between min-h-[220px] shadow-md" style={{ elevation: 3, shadowColor: '#311442', shadowOpacity: 0.15, shadowRadius: 5 }}>
            <Image source={require('../assets/images/heart.png')} className="w-8 h-8" resizeMode="contain" />
            <View className="flex-1 justify-center items-center py-2 mx-1 overflow-hidden">
              <Image 
                source={require('../assets/images/reading.gif')} 
                className="w-full h-[70px] opacity-90 rounded-lg"
                resizeMode="cover"
              />
            </View>
            <TouchableOpacity 
              className="bg-[#E8E2F4] rounded-full py-[12px] items-center w-full shadow-sm" 
              activeOpacity={0.8}
              onPress={() => router.push('/take-ecg')}
            >
              <Text className="text-[#311442] font-black tracking-widest text-[12px]">TAKE ECG</Text>
            </TouchableOpacity>
          </View>

          {/* Right Column Stack */}
          <View className="w-[48%] justify-between h-[220px]">
            {/* SOS Slider Button */}
            <SlideToSOSButton />

            {/* MPU Sensor Card */}
            <View className="bg-[#320052] w-full rounded-[32px] mt-3 items-center justify-center shadow-sm" style={{ height: 140, elevation: 2 }}>
              <View className="w-[90px] h-[90px] bg-white/10 rounded-full items-center justify-center">
                <View className="w-[74px] h-[74px] bg-[#EBE5F7] rounded-full items-center justify-center shadow-md">
                  <Text className="text-[#320052] text-[24px]" style={{ fontFamily: 'GeistMono_900Black' }}>{motion === '--' ? motion : Math.round(Number(motion))}</Text>
                </View>
              </View>
              <Text className="text-white text-[12px] font-bold tracking-widest mt-2">MPU</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* FIXED FOOTER ELEMENTS */}
      
      {/* Custom Bottom Tab Bar Background */}
      <View 
        className="absolute bottom-0 w-full bg-white flex-row h-[85px] px-3 justify-between items-start pt-[14px] shadow-2xl border-t border-gray-100" 
        style={{ elevation: 15, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: -4 } }}
      >
        <TouchableOpacity className="items-center flex-1" activeOpacity={0.5}>
          <View className="bg-[#311442] w-10 h-10 rounded-full items-center justify-center shadow-lg -mt-1">
            <Feather name="home" size={20} color="white" />
          </View>
          <Text className="text-[#a493b8] text-[9px] font-black mt-[4px]">HOME</Text>
        </TouchableOpacity>
        
        <TouchableOpacity className="items-center flex-1 mt-1" activeOpacity={0.5}>
          <Feather name="heart" size={22} color="#a493b8" />
          <Text className="text-[#a493b8] text-[9px] font-bold mt-[5px]">ECG</Text>
        </TouchableOpacity>

        {/* Blank Spacer Space for FAB */}
        <View className="flex-[1.2]" />

        <TouchableOpacity className="items-center flex-1 mt-1" activeOpacity={0.5} onPress={handleShare}>
          <Feather name="share-2" size={22} color="#a493b8" />
          <Text className="text-[#a493b8] text-[9px] font-bold mt-[5px]">SHARE</Text>
        </TouchableOpacity>

        <TouchableOpacity className="items-center flex-1 mt-1" activeOpacity={0.5}>
          <Feather name="hexagon" size={22} color="#a493b8" />
          <Text className="text-[#a493b8] text-[9px] font-bold mt-[5px]">SETTINGS</Text>
        </TouchableOpacity>
      </View>

      {/* Floating Action Button - Pinned correctly across layout */}
      <View className="absolute bottom-[28px] self-center items-center z-50" pointerEvents="box-none">
        <TouchableOpacity 
          activeOpacity={0.8}
          onPress={handleTakeReading}
          className="w-[72px] h-[72px] bg-[#f4ebf8] rounded-full items-center justify-center shadow-md mb-2"
          style={{ elevation: 10, shadowColor: '#311442', shadowOpacity: 0.1, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } }}
        >
          <View className="w-[40px] h-[40px] rounded-full items-center justify-center border-[2.5px] border-[#311442]">
            <Feather name="plus" size={24} color="#311442" />
          </View>
        </TouchableOpacity>
        <Text className="text-[#a493b8] text-[9px] font-black tracking-widest text-center uppercase mt-1">TAKE READING</Text>
      </View>

      {/* QR Code Modal */}
      <Modal
        visible={isQRModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsQRModalVisible(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/60 px-6">
          <View className="bg-white rounded-[32px] w-full p-8 items-center shadow-lg">
            <Text className="text-[#311442] text-[22px] font-bold mb-2">Your Patient QR</Text>
            <Text className="text-gray-500 text-center text-[13px] mb-8">
              Show this code to your caregiver so they can link with your profile.
            </Text>
            
            <View className="p-4 bg-white rounded-2xl shadow-sm border border-gray-100 mb-8" style={{ elevation: 4, shadowColor: '#311442', shadowOpacity: 0.1, shadowRadius: 10 }}>
              <Image 
                source={{ uri: `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(JSON.stringify({ token: 'C-Ovqyps3ufg0aoNrW4TfAaegXZc7v34', name: userData.name }))}` }} 
                className="w-[200px] h-[200px]"
              />
            </View>

            <TouchableOpacity 
              onPress={() => setIsQRModalVisible(false)}
              className="bg-[#311442] w-full py-4 rounded-full items-center"
              activeOpacity={0.8}
            >
              <Text className="text-white font-bold text-[15px]">Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}
