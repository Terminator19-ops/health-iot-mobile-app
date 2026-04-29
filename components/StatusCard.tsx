import React from 'react';
import { Text, View } from 'react-native';

interface StatusCardProps {
    title: string;
    statusText: string;
    isAlert: boolean;
}

export const StatusCard: React.FC<StatusCardProps> = ({ title, statusText, isAlert }) => {
    return (
        <View className={`rounded-xl p-4 my-2 items-center justify-center ${isAlert ? 'bg-red-100' : 'bg-theme-surface'}`}>
            <Text className={`text-base font-bold mb-1 font-sans ${isAlert ? 'text-red-700' : 'text-theme-primary'}`}>
                {title}
            </Text>
            <Text className={`text-xl font-bold font-sans ${isAlert ? 'text-red-700' : 'text-theme-primary-light'}`}>
                {statusText}
            </Text>
        </View>
    );
};
