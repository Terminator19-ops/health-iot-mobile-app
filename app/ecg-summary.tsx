import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, SafeAreaView, Dimensions, Share, PanResponder } from 'react-native';
import { Feather, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Svg, { Path, Defs, LinearGradient, Stop, Circle, Line, Text as SvgText, Rect } from 'react-native-svg';

const screenWidth = Dimensions.get('window').width;

// Helper to generate dynamic mock data based on timeframe
const generateData = (type: string) => {
  let count = 0;
  let labels: string[] = [];
  const baseBpm = 80;
  
  if (type === '30d') {
    count = 30;
    for (let i = count - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      labels.push(`${d.getDate()} ${d.toLocaleString('default', { month: 'short' })}`);
    }
  } else if (type === '7d') {
    count = 7;
    for (let i = count - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      labels.push(`${d.getDate()} ${d.toLocaleString('default', { month: 'short' })}`);
    }
  } else if (type === '2hr') {
    count = 24; // 24 points = 5 min intervals
    for (let i = count - 1; i >= 0; i--) {
      const d = new Date();
      d.setMinutes(d.getMinutes() - (i * 5));
      // Format 10:05am
      const hours = d.getHours();
      const ampm = hours >= 12 ? 'pm' : 'am';
      const formattedHours = hours % 12 || 12;
      labels.push(`${formattedHours}:${d.getMinutes().toString().padStart(2, '0')}${ampm}`);
    }
  }

  let currentBpm = baseBpm;
  const data = [];
  for (let i = 0; i < count; i++) {
    // Generate smooth walking values
    currentBpm = currentBpm + (Math.random() * 24 - 12);
    if (currentBpm < 55) currentBpm = 55 + Math.random() * 10;
    if (currentBpm > 145) currentBpm = 145 - Math.random() * 10;
    data.push({
      bpm: Math.round(currentBpm),
      label: labels[i]
    });
  }
  return data;
}

// Generates a smooth bezier path through all coordinates using Midpoint Bezier technique
const getSmoothPath = (points: {x: number, y: number}[]) => {
  if (points.length === 0) return '';
  let path = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = (p0.x + p1.x) / 2;
    path += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return path;
};

export default function EcgSummaryScreen() {
  const router = useRouter();
  const [selectedTimeframe, setSelectedTimeframe] = useState('30d');
  
  // Data State
  const data = useMemo(() => generateData(selectedTimeframe), [selectedTimeframe]);
  const [activeIndex, setActiveIndex] = useState(data.length - 1);

  // Reset active index when timeframe changes
  useEffect(() => {
    setActiveIndex(data.length - 1);
  }, [data]);

  const handleShare = async () => {
    try {
      await Share.share({
        message: `My latest ECG Summary: ${data[activeIndex].bpm} BPM on ${data[activeIndex].label}.`,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleTakeReading = () => {
    router.push('/taking-reading');
  };

  // Chart Rendering Math
  const chartHeight = 240;
  const chartWidth = screenWidth;
  
  const minBpm = Math.min(...data.map(d => d.bpm)) - 10;
  const maxBpm = Math.max(...data.map(d => d.bpm)) + 10;
  const rangeY = maxBpm - minBpm;

  // Map data to X,Y coordinates
  const points = useMemo(() => {
    return data.map((d, i) => {
      // Leave tiny padding on sides so dots aren't cut off
      const paddingX = 10;
      const usableWidth = chartWidth - paddingX * 2;
      const x = paddingX + (i / (data.length - 1)) * usableWidth;
      // Y is inverted (0 is top), add padding for tooltip and bottom axis
      const y = chartHeight - ((d.bpm - minBpm) / rangeY) * (chartHeight - 80) - 40; 
      return { x, y, bpm: d.bpm, label: d.label };
    });
  }, [data, chartWidth, chartHeight, minBpm, rangeY]);

  const pathStr = useMemo(() => getSmoothPath(points), [points]);
  // Gradient fill drops straight down from the ends
  const fillPathStr = useMemo(() => {
    if (points.length === 0) return '';
    return `${pathStr} L ${points[points.length - 1].x} ${chartHeight} L ${points[0].x} ${chartHeight} Z`;
  }, [pathStr, points, chartHeight]);

  const activePoint = points[activeIndex] || { x: 0, y: 0, bpm: 0, label: '' };
  const highlightX = activePoint.x;
  const highlightY = activePoint.y;

  // Clamp Tooltip so it doesn't bleed off screen
  const tooltipWidth = 160;
  let tooltipX = highlightX;
  if (highlightX < tooltipWidth / 2 + 16) tooltipX = tooltipWidth / 2 + 16;
  if (highlightX > chartWidth - (tooltipWidth / 2 + 16)) tooltipX = chartWidth - (tooltipWidth / 2 + 16);

  // PanResponder to track dragging on the chart
  const panResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: (evt) => {
      handleTouch(evt.nativeEvent.locationX);
    },
    onPanResponderMove: (evt) => {
      handleTouch(evt.nativeEvent.locationX);
    }
  }), [points]);

  const handleTouch = (x: number) => {
    let closestIdx = 0;
    let minDiff = Infinity;
    for (let i = 0; i < points.length; i++) {
      const diff = Math.abs(points[i].x - x);
      if (diff < minDiff) {
        minDiff = diff;
        closestIdx = i;
      }
    }
    setActiveIndex(closestIdx);
  };

  return (
    <SafeAreaView className="flex-1 bg-[#FCFAFF]">
      {/* Header */}
      <View className="flex-row items-center px-6 py-4">
        <TouchableOpacity 
          onPress={() => router.back()} 
          className="w-10 h-10 justify-center -ml-2"
        >
          <Feather name="chevron-left" size={28} color="#311442" />
        </TouchableOpacity>
        <Text className="text-[#311442] text-[18px] font-bold">
          ECG Summary
        </Text>
      </View>

      <ScrollView 
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 130 }}
        // Important: Disable scroll when touching chart to avoid gesture conflict
        scrollEnabled={true} 
      >
        {/* Top Section */}
        <View className="px-6 mt-4 relative">
          <View className="flex-row justify-between items-start">
            <View className="flex-row items-baseline gap-1 mb-2">
              <Text className="text-[72px] font-medium text-[#311442] leading-[80px]" style={{ fontFamily: 'GeistMono_600SemiBold' }}>
                {activePoint.bpm}
              </Text>
              <Text className="text-[20px] font-bold text-[#311442]">
                BPM
              </Text>
            </View>
            
            <TouchableOpacity className="bg-[#DC2626] flex-row items-center rounded-lg px-3 py-2 mt-4 shadow-sm">
              <MaterialIcons name="notifications-active" size={16} color="white" />
              <Text className="text-white font-bold text-[13px] ml-1.5 tracking-wide">
                Send Alert
              </Text>
            </TouchableOpacity>
          </View>
          
          <View className="flex-row items-center mb-6">
            <View className="w-2.5 h-2.5 rounded-full bg-[#16A34A] mr-2" />
            <Text className="text-[13px] font-medium text-[#4B5563]">
              Your resting HR was {activePoint.bpm} on {activePoint.label}.
            </Text>
          </View>
        </View>

        {/* Chart Section */}
        <View 
          className="w-full relative h-[240px] mb-2"
          {...panResponder.panHandlers} // Attach PanResponder here
        >
          <Svg width="100%" height={chartHeight} viewBox={`0 0 ${chartWidth} ${chartHeight}`}>
            <Defs>
              <LinearGradient id="gradientArea" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#E2D4F0" stopOpacity="0.8" />
                <Stop offset="1" stopColor="#E2D4F0" stopOpacity="0.1" />
              </LinearGradient>
            </Defs>
            
            {/* Area Fill */}
            <Path d={fillPathStr} fill="url(#gradientArea)" />
            
            {/* Line Path */}
            <Path 
              d={pathStr} 
              fill="none" 
              stroke="#311442" 
              strokeWidth={3.5} 
              strokeLinejoin="round" 
              strokeLinecap="round" 
            />

            {/* Dashed vertical line */}
            <Line 
              x1={highlightX} 
              y1={highlightY} 
              x2={highlightX} 
              y2={chartHeight - 20} 
              stroke="#311442" 
              strokeWidth={1.5} 
              strokeDasharray="4, 4" 
            />

            {/* Highlight Dot */}
            <Circle 
              cx={highlightX} 
              cy={highlightY} 
              r={6.5} 
              fill="#311442" 
            />
            {/* Outer Highlight Ring */}
            <Circle 
              cx={highlightX} 
              cy={highlightY} 
              r={12} 
              fill="#311442" 
              fillOpacity={0.2}
            />
          </Svg>

          {/* HTML Overlay Tooltip for Perfect Text Rendering */}
          <View 
            style={{
              position: 'absolute',
              left: tooltipX,
              top: highlightY - 42,
              width: 0,
              alignItems: 'center',
              pointerEvents: 'none',
            }}
          >
            <View 
              style={{
                backgroundColor: '#E4DAEF',
                borderRadius: 8,
                width: tooltipWidth,
                paddingVertical: 7,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                // Center it relative to the 0-width parent
                transform: [{ translateX: -tooltipWidth / 2 }]
              }}
            >
              <Text style={{ color: '#311442', fontWeight: '900', fontSize: 13, marginRight: 4, letterSpacing: 0.3 }}>
                {activePoint.bpm} BPM
              </Text>
              <Text style={{ color: '#9784A6', fontWeight: '800', fontSize: 13 }}>
                on {activePoint.label}
              </Text>
            </View>
          </View>
          
          {/* X-Axis Labels */}
          <View className="flex-row justify-between px-6 absolute bottom-0 w-full" pointerEvents="none">
            <Text className="text-[#4B5563] text-[12px] font-medium">{data[0].label}</Text>
            <Text className="text-[#4B5563] text-[12px] font-medium">{data[data.length - 1].label}</Text>
          </View>
        </View>

        {/* Separator line */}
        <View className="h-[1px] bg-gray-300 w-full mb-6" />

        {/* Timeframe Selector */}
        <View className="px-12 mb-8 z-10 relative">
          <View className="flex-row bg-[#F3EAF8] border border-[#311442] rounded-lg p-1">
            {['2hr', '7d', '30d'].map((time) => (
              <TouchableOpacity
                key={time}
                onPress={() => setSelectedTimeframe(time)}
                className={`flex-1 items-center justify-center py-2.5 rounded-md ${
                  selectedTimeframe === time ? 'bg-[#311442]' : 'bg-transparent'
                }`}
              >
                <Text 
                  className={`text-[14px] font-bold ${
                    selectedTimeframe === time ? 'text-white' : 'text-[#311442]'
                  }`}
                >
                  {time}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Stats Grid */}
        <View className="px-6 pb-6">
          <View className="flex-row justify-between mb-4">
            {/* Min Card */}
            <View className="w-[48%] bg-[#311442] rounded-[16px] p-5 shadow-sm" style={{ elevation: 3, shadowColor: '#311442', shadowOpacity: 0.15, shadowRadius: 5 }}>
              <Text className="text-white text-[16px] font-bold tracking-wide mb-2">Min</Text>
              <Text className="text-[#E2D4F0] text-[20px]" style={{ fontFamily: 'GeistMono_400Regular' }}>
                {data.length > 0 ? Math.min(...data.map(d => d.bpm)) : '--'} BPM
              </Text>
            </View>
            {/* Max Card */}
            <View className="w-[48%] bg-[#311442] rounded-[16px] p-5 shadow-sm" style={{ elevation: 3, shadowColor: '#311442', shadowOpacity: 0.15, shadowRadius: 5 }}>
              <Text className="text-white text-[16px] font-bold tracking-wide mb-2">Max</Text>
              <Text className="text-[#E2D4F0] text-[20px]" style={{ fontFamily: 'GeistMono_400Regular' }}>
                {data.length > 0 ? Math.max(...data.map(d => d.bpm)) : '--'} BPM
              </Text>
            </View>
          </View>
          
          <View className="flex-row justify-between">
            {/* Avg Card */}
            <View className="w-[48%] bg-[#311442] rounded-[16px] p-5 shadow-sm" style={{ elevation: 3, shadowColor: '#311442', shadowOpacity: 0.15, shadowRadius: 5 }}>
              <Text className="text-white text-[16px] font-bold tracking-wide mb-2">Avg</Text>
              <Text className="text-[#E2D4F0] text-[20px]" style={{ fontFamily: 'GeistMono_400Regular' }}>
                {data.length > 0 ? Math.round(data.reduce((sum, d) => sum + d.bpm, 0) / data.length) : '--'} BPM
              </Text>
            </View>
            {/* Last Reading Card */}
            <View className="w-[48%] bg-[#311442] rounded-[16px] p-5 shadow-sm" style={{ elevation: 3, shadowColor: '#311442', shadowOpacity: 0.15, shadowRadius: 5 }}>
              <Text className="text-white text-[16px] font-bold tracking-wide mb-2">Last Reading</Text>
              <Text className="text-[#E2D4F0] text-[20px]" style={{ fontFamily: 'GeistMono_400Regular' }}>
                {data.length > 0 ? data[data.length - 1].label : '--:--'}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* FIXED FOOTER ELEMENTS (Copied from home.tsx) */}
      
      {/* Custom Bottom Tab Bar Background */}
      <View 
        className="absolute bottom-0 w-full bg-[#FCFAFF] flex-row h-[85px] px-3 justify-between items-start pt-[14px] shadow-2xl border-t border-gray-100" 
        style={{ elevation: 15, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: -4 } }}
      >
        <TouchableOpacity className="items-center flex-1" activeOpacity={0.5} onPress={() => router.replace('/home' as any)}>
          <Feather name="home" size={22} color="#a493b8" className="mt-1" />
          <Text className="text-[#a493b8] text-[9px] font-bold mt-[5px]">HOME</Text>
        </TouchableOpacity>
        
        <TouchableOpacity className="items-center flex-1" activeOpacity={0.5}>
          <View className="bg-[#311442] w-10 h-10 rounded-full items-center justify-center shadow-lg -mt-1">
            <Feather name="heart" size={20} color="white" />
          </View>
          <Text className="text-[#a493b8] text-[9px] font-black mt-[4px]">ECG</Text>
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

    </SafeAreaView>
  );
}
