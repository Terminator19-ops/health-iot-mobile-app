import React from 'react';
import { Text, View } from 'react-native';

interface MetricCardProps {
    title: string;
    value: string | number;
    unit: string;
    color?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({ title, value, unit, color = '#50256e' }) => {
    return (
        <View 
            className="bg-theme-surface rounded-xl p-4 my-2 border-l-4 shadow-sm flex-1 mx-1"
            style={{ borderLeftColor: color }}
        >
            <View className="flex-row items-center mb-2">
                <Text className="text-sm text-theme-primary font-sans">{title}</Text>
            </View>
            <View className="flex-row items-baseline">
                <Text className="text-3xl font-bold font-mono" style={{ color }}>{value}</Text>
                <Text className="text-sm text-theme-primary-light ml-1 font-sans">{unit}</Text>
            </View>
        </View>
    );
};
