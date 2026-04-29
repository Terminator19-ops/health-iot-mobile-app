import { AlertBanner } from '@/components/AlertBanner';
import { EcgChart } from '@/components/EcgChart';
import { MetricCard } from '@/components/MetricCard';
import { StatusCard } from '@/components/StatusCard';
import { useBlynkData } from '@/hooks/useBlynkData';
import React from 'react';
import { SafeAreaView, ScrollView, Text, View } from 'react-native';

export default function DashboardScreen() {
  const { data, error } = useBlynkData();

  const isHrAlert = data.heartRate > 120;
  const isSpo2Alert = data.spO2 && data.spO2 < 90;

  const alertMessages = [];
  if (isHrAlert) alertMessages.push(`High Heart Rate: ${data.heartRate} BPM`);
  if (isSpo2Alert) alertMessages.push(`Low SpO2: ${data.spO2}%`);

  return (
    <SafeAreaView className="flex-1 bg-theme-bg">
      <ScrollView contentContainerClassName="p-4 pb-10">
        <View className="mb-5 items-center">
          <Text className="text-2xl font-bold text-theme-primary font-sans">Health Monitor</Text>
        </View>

        {alertMessages.map((msg, idx) => (
          <AlertBanner key={idx} isVisible={true} message={msg} />
        ))}

        {error ? (
          <AlertBanner isVisible={true} message={error} />
        ) : null}

        <View className="flex-row justify-between mb-2">
          <MetricCard
            title="Heart Rate"
            value={data.heartRate}
            unit="BPM"
            color={isHrAlert ? '#D32F2F' : '#50256e'}
          />
          <MetricCard
            title="SpO2"
            value={data.spO2}
            unit="%"
            color={isSpo2Alert ? '#D32F2F' : '#7c4a9f'}
          />
        </View>

        <StatusCard
          title="Fall Detection"
          statusText={data.fallDetected ? "FALL DETECTED!" : "Normal"}
          isAlert={data.fallDetected}
        />

        <EcgChart data={data.ecg} />

      </ScrollView>
    </SafeAreaView>
  );
}
