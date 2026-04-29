import React, { useState, useEffect, useRef } from 'react';
import { View, Text, Image, TouchableOpacity, ScrollView, SafeAreaView, Dimensions, Animated, Share, Platform, AppState } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Svg, { Path, Polyline, Circle } from 'react-native-svg';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';

import * as Linking from 'expo-linking';
import { auth } from '../firebaseConfig';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SlideToSOSButton from '../components/SlideToSOSButton';

export default function HomeScreen() {
  const router = useRouter();
  const [userData, setUserData] = useState({ name: 'User', profileImage: null as string | null, condition: null });
  const [selectedHrIndex, setSelectedHrIndex] = useState(3);
  const [selectedSpo2Index, setSelectedSpo2Index] = useState(4);
  const growAnim = useRef(new Animated.Value(0)).current;

  // Blynk API state for Share functionality
  const [ecg, setEcg] = useState<string | number>('--');
  const [bpm, setBpm] = useState<string | number>('--');
  const [spo2, setSpo2] = useState<string | number>('--');
  const [motion, setMotion] = useState<string | number>('--');
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [gpsLink, setGpsLink] = useState<string | null>(null);
  const latRef = useRef<number | null>(null);
  const lngRef = useRef<number | null>(null);
  const gpsLinkRef = useRef<string | null>(null);

  const [linkedPatientUid, setLinkedPatientUid] = useState<string | null>(null);
  const [patientName, setPatientName] = useState<string | null>(null);
  const [blynkToken, setBlynkToken] = useState<string>('C-Ovqyps3ufg0aoNrW4TfAaegXZc7v34');

  // Load linked patient token and name
  useEffect(() => {
    const loadPatient = async () => {
      try {
        const token = await AsyncStorage.getItem('@linked_patient_token');
        const name = await AsyncStorage.getItem('@linked_patient_name');
        const uid = await AsyncStorage.getItem('@linked_patient_uid');
        if (token) {
          setBlynkToken(token);
          setLinkedPatientUid(uid || token);
          setPatientName(name || 'Patient');
        } else if (uid) {
          setLinkedPatientUid(uid);
          setPatientName(name || 'Patient');
        }
      } catch (e) {
        console.error('Error loading linked patient', e);
      }
    };
    loadPatient();
  }, []);

  // Listen to linked patient for SOS triggers
  const isPatientSosActiveRef = useRef(false);
  useEffect(() => {
    if (!linkedPatientUid) return;
    // MOCK: Listen to patient SOS triggers
  }, [linkedPatientUid]);

  // Fetch data - pauses when app is in background
  const appState = useRef(AppState.currentState);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      // Skip fetching if app is not active
      if (appState.current !== 'active') return;
      try {
        const baseUrl = `https://blynk.cloud/external/api/get?token=${blynkToken}`;
        const [resEcg, resBpm, resSpo2, resMotion, resLat, resLng, resGpsLink] = await Promise.all([
          fetch(`${baseUrl}&v0`),
          fetch(`${baseUrl}&v1`),
          fetch(`${baseUrl}&v2`),
          fetch(`${baseUrl}&v3`),
          fetch(`${baseUrl}&v5`),
          fetch(`${baseUrl}&v6`),
          fetch(`${baseUrl}&v7`)
        ]);
        // Only update state if app is still active
        if (appState.current !== 'active') return;
        setEcg(await resEcg.text());
        setBpm(await resBpm.text());
        setSpo2(await resSpo2.text());
        setMotion(await resMotion.text());
        
        const fetchedLat = parseFloat(await resLat.text());
        const fetchedLng = parseFloat(await resLng.text());
        const fetchedGpsLink = await resGpsLink.text();

        // Only update state once to prevent MapView re-renders stealing focus
        if (!isNaN(fetchedLat) && fetchedLat !== 0) {
          latRef.current = fetchedLat;
          if (lat === null) setLat(fetchedLat);
        }
        if (!isNaN(fetchedLng) && fetchedLng !== 0) {
          lngRef.current = fetchedLng;
          if (lng === null) setLng(fetchedLng);
        }
        if (fetchedGpsLink && fetchedGpsLink.trim() !== '' && fetchedGpsLink.trim() !== '--') {
          gpsLinkRef.current = fetchedGpsLink.trim();
        }
      } catch (error) {
        console.error('Error fetching Blynk API data:', error);
      }
    };

    // Start fetching
    fetchData();
    intervalRef.current = setInterval(fetchData, 3000);

    // Pause/resume on app state change
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (appState.current === 'active' && nextAppState.match(/inactive|background/)) {
        // App going to background - stop fetching
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      } else if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
        // App coming back to foreground - resume fetching
        fetchData();
        intervalRef.current = setInterval(fetchData, 3000);
      }
      appState.current = nextAppState;
    });

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      subscription.remove();
    };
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

  useEffect(() => {
    const fetchLocalData = async () => {
      try {
        const profileStr = await AsyncStorage.getItem('@caregiver_profile');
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
  }, []);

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
            <Image 
              source={userData.profileImage ? { uri: userData.profileImage } : require('../assets/images/create-profile-hero.png')} 
              className="w-[52px] h-[52px] rounded-full bg-gray-200 border border-gray-100" 
            />
            <View>
              <Text className="text-gray-500 text-[13px] font-medium mb-0.5">Good Morning,</Text>
              <Text className="text-[#311442] text-[22px] font-black">{userData.name || 'Abhishek'}</Text>
            </View>
          </View>
          <View className="relative justify-center items-center h-10 w-10">
            <Feather name="bell" size={24} color="#311442" />
            <View className="absolute top-1 right-1 w-2.5 h-2.5 bg-[#EF4444] rounded-full border-[1.5px] border-[#FCFAFF]" />
          </View>
        </View>

        {/* Summary Text Section */}
        <View className="px-6 mb-5 mt-2">
          <Text className="text-[#311442] text-[22px] font-black mb-1.5">
            {patientName ? `Here's ${patientName}'s summary` : 'Waiting for Patient Link'}
          </Text>
          <View className="flex-row items-center flex-wrap">
            <Text className="text-gray-500 text-[15px] font-medium">
              {patientName ? `Their resting HR is 3 BPM ` : 'Scan a QR code to view live vitals.'}
            </Text>
            {patientName && (
              <>
                <View className="mx-1 mt-[2px]">
                   <Feather name="trending-down" size={18} color="#166534" />
                </View>
                <Text className="text-gray-500 text-[15px] font-medium">than yesterday.</Text>
              </>
            )}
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
          {/* Left Column (Location) */}
          <View className="w-[48%] rounded-[32px] overflow-hidden justify-end min-h-[220px] shadow-md bg-[#FCFAFF]" style={{ elevation: 3, shadowColor: '#311442', shadowOpacity: 0.15, shadowRadius: 5 }}>
            {lat && lng ? (
              <MapView
                provider={PROVIDER_DEFAULT}
                style={{ position: 'absolute', width: '100%', height: '100%' }}
                initialRegion={{
                  latitude: lat,
                  longitude: lng,
                  latitudeDelta: 0.005,
                  longitudeDelta: 0.005,
                }}
                pitchEnabled={false}
                rotateEnabled={false}
                scrollEnabled={false}
                zoomEnabled={false}
                liteMode={true}
              >
                <Marker coordinate={{ latitude: lat, longitude: lng }}>
                  <View className="w-4 h-4 bg-blue-600 rounded-full border-2 border-white shadow-sm" />
                </Marker>
              </MapView>
            ) : (
              <Image 
                source={require('../assets/images/location.jpeg')} 
                style={{ position: 'absolute', width: '100%', height: '100%' }}
                resizeMode="cover"
              />
            )}
            <View className="absolute top-2 right-2 flex-row items-center bg-white/80 px-2 py-0.5 rounded-full">
               <View className="w-1.5 h-1.5 rounded-full bg-[#16A34A] mr-1" />
               <Text className="text-[#311442] text-[9px] font-bold">LIVE</Text>
            </View>
            <View className="px-3 pb-4 pt-10 z-20" style={{ backgroundColor: 'rgba(255,255,255,0.1)', zIndex: 20, elevation: 11 }}>
              <TouchableOpacity 
                className="bg-[#311442] rounded-[20px] py-[14px] items-center w-full shadow-sm" 
                activeOpacity={0.8}
                onPress={() => {
                  const currentLat = latRef.current;
                  const currentLng = lngRef.current;
                  if (currentLat && currentLng) {
                    // Use direct Google Maps URL to skip the "just once or always" chooser
                    const url = `https://www.google.com/maps/search/?api=1&query=${currentLat},${currentLng}`;
                    Linking.openURL(url).catch(err => console.error("Couldn't open map", err));
                  }
                }}
              >
                <Text className="text-white font-bold tracking-wide text-[13px]">Location</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Right Column Stack */}
          <View className="w-[48%] justify-between h-[220px]">
            {/* SOS Slider Button */}
            <SlideToSOSButton targetRoute="/caregiver-sos-alert" />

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
          className="w-[76px] h-[76px] bg-[#EBE5F7] rounded-full items-center justify-center shadow-md mb-2"
          style={{ elevation: 10, shadowColor: '#311442', shadowOpacity: 0.1, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } }}
        />
        <Text className="text-[#a493b8] text-[9px] font-black tracking-widest text-center uppercase mt-1">CALL PATIENT</Text>
      </View>

    </SafeAreaView>
  );
}
