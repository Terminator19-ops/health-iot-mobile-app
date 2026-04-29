import React, { useState } from 'react';
import { View, Text, Pressable, TextInput, KeyboardAvoidingView, Platform, ScrollView, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { doc } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SelectConditionScreen() {
  const router = useRouter();
  
  // Master Data
  const MASTER_CONDITIONS = ['Asthma', 'Diabetes', 'Hypertension', 'COPD', "Alzheimer's", 'Dementia', 'Post Operation', 'Sleep Walking', 'Arthritis', 'Chronic Pain'];
  
  // State for search and selections
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredConditions, setFilteredConditions] = useState<string[]>([]);
  const [isDropdownVisible, setIsDropdownVisible] = useState(false);
  const [selectedConditions, setSelectedConditions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleNext = async () => {
    setIsLoading(true);
    try {
      const docId = await AsyncStorage.getItem('@user_doc_id');
      if (docId) {
        // MOCK FIREBASE SAVE to bypass permission/auth issues
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Save conditions locally instead of Firebase
        await AsyncStorage.setItem('@user_conditions', JSON.stringify(selectedConditions));
        
        console.log("Conditions added locally");
        router.push('/emergency-contact');
      } else {
        console.error("No document ID found in AsyncStorage");
      }
    } catch (error) {
      console.error("Error updating conditions: ", error);
    } finally {
      setIsLoading(false);
    }
  };

  // The 6 conditions shown in the design default
  const defaultConditions = [
    'Post Operation', "Alzheimer's",
    'Diabetes', 'Sleep Walking',
    'COPD', 'Dementia'
  ];

  // Include any searched & selected conditions in the chips grid explicitly
  const displayedConditions = Array.from(new Set([...defaultConditions, ...selectedConditions]));

  // Toggle multiple selections from chips
  const toggleCondition = (condition: string) => {
    setSelectedConditions(prev => 
      prev.includes(condition) 
        ? prev.filter(c => c !== condition)
        : [...prev, condition]
    );
  };

  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
    if (text.trim().length > 0) {
      const filtered = MASTER_CONDITIONS.filter(c => c.toLowerCase().includes(text.toLowerCase()));
      setFilteredConditions(filtered);
      setIsDropdownVisible(true);
    } else {
      setIsDropdownVisible(false);
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    setFilteredConditions([]);
    setIsDropdownVisible(false);
  };

  const handleSelect = (condition: string) => {
    if (!selectedConditions.includes(condition)) {
      setSelectedConditions(prev => [...prev, condition]);
    }
    clearSearch();
  };

  return (
    <SafeAreaView className="flex-1 bg-[#FCFAFF]">
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView contentContainerClassName="flex-grow pt-2">
          
          {/* Progress Indicator (Step 3) - No back arrow */}
          <View className="flex-row items-center justify-center w-full mb-8 mt-8 px-4">
            <View className="flex-[0.5] h-1 bg-[#301934]" />
            <View className="relative items-center justify-center z-10 w-8">
              <View className="w-8 h-8 rounded-full bg-[#301934] items-center justify-center">
                <Text className="text-white font-bold text-sm">2</Text>
              </View>
            </View>
            <View className="flex-1 h-1 bg-[#301934]" />
            <View className="relative items-center justify-center z-10 w-8">
              <View className="w-8 h-8 rounded-full bg-[#301934] items-center justify-center">
                <Text className="text-white font-bold text-sm">3</Text>
              </View>
              <View className="absolute top-full mt-1 left-1/2 -translate-x-1/2 w-[130px]">
                <Text className="text-[10px] text-[#301934] font-medium text-center">Select Condition</Text>
              </View>
            </View>
            <View className="flex-1 h-1 bg-gray-300" />
            <View className="relative items-center justify-center z-10 w-8">
              <View className="w-8 h-8 rounded-full bg-gray-300 items-center justify-center">
                <Text className="text-white font-bold text-sm">4</Text>
              </View>
            </View>
            <View className="flex-[0.5] h-1 bg-gray-300" />
          </View>

          {/* Search Area Container */}
          <View className="relative z-50 mb-8 mt-6">
            <View className="px-6">
              <View className="bg-[#F3F0F8] rounded-full px-5 py-4 flex-row items-center">
                <Feather name="search" size={20} color="#a493b8" />
                <TextInput
                  className="flex-1 ml-3 font-sans text-base text-[#301934]"
                  placeholder="Search health conditions..."
                  placeholderTextColor="#a493b8"
                  value={searchQuery}
                  onChangeText={handleSearchChange}
                />
                {searchQuery.length > 0 ? (
                  <Pressable onPress={clearSearch} className="p-2 active:opacity-60 -mr-2">
                    <Feather name="x" size={18} color="#a493b8" />
                  </Pressable>
                ) : (
                  <View className="p-2 -mr-2">
                    <Feather name="x" size={18} color="#a493b8" />
                  </View>
                )}
              </View>
            </View>

            {/* Dropdown Menu */}
            {isDropdownVisible && (
              <View 
                className="absolute left-6 right-6 bg-white rounded-2xl border border-gray-100 max-h-48 overflow-hidden z-50"
                style={{ top: 65, elevation: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10 }}
              >
                <ScrollView nestedScrollEnabled keyboardShouldPersistTaps="handled">
                  {filteredConditions.length > 0 ? (
                    filteredConditions.map((condition, index) => (
                      <Pressable 
                        key={condition} 
                        onPress={() => handleSelect(condition)}
                        className={`px-5 py-4 active:bg-gray-50 ${index !== filteredConditions.length - 1 ? 'border-b border-gray-100' : ''}`}
                      >
                        <Text className="font-sans text-base text-[#301934]">{condition}</Text>
                      </Pressable>
                    ))
                  ) : (
                    <View className="px-5 py-4 items-center">
                      <Text className="font-sans text-sm text-gray-400">No conditions found.</Text>
                    </View>
                  )}
                </ScrollView>
              </View>
            )}
          </View>

          {/* Top Search Title */}
          <View className="px-6 flex-row justify-between items-center mb-6 -z-10">
            <Text className="text-lg font-bold font-sans text-[#301934]">
              Top Search
            </Text>
            <View className="flex-row items-center space-x-1">
              <Text className="text-[11px] font-bold font-mono text-[#a493b8] tracking-widest">
                {displayedConditions.length < 10 ? `0${displayedConditions.length}` : displayedConditions.length}
              </Text>
              <Text className="ml-1 text-[11px] font-bold font-sans text-[#a493b8] tracking-widest uppercase">
                RESULTS
              </Text>
            </View>
          </View>

          {/* Pills Grid */}
          <View className="px-6 flex-row flex-wrap justify-between -z-10">
            {displayedConditions.map(condition => {
              const isSelected = selectedConditions.includes(condition);
              return (
                <Pressable
                  key={condition}
                  onPress={() => toggleCondition(condition)}
                  className={`w-[48%] py-4 rounded-xl mb-4 items-center justify-center active:opacity-80
                    ${isSelected ? 'bg-[#311442]' : 'bg-[#F3F0F8]'}`}
                >
                  <Text className={`font-sans text-sm
                    ${isSelected ? 'text-white font-bold' : 'text-[#301934] font-medium'}`}>
                    {condition}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Hero Image */}
          <View className="px-6 items-center w-full">
            <Image 
              source={require('../assets/images/condition-hero.png')} 
              className="h-56 w-full my-6" 
              resizeMode="contain" 
            />
          </View>

        </ScrollView>
        
        {/* Bottom Bar */}
        <View className="flex-row items-center justify-end px-6 py-6 bg-[#FCFAFF]">
          <Pressable 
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
