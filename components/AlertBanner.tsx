import React from 'react';
import { Text, View } from 'react-native';

interface AlertBannerProps {
    isVisible: boolean;
    message: string;
}

export const AlertBanner: React.FC<AlertBannerProps> = ({ isVisible, message }) => {
    if (!isVisible) return null;

    return (
        <View className="bg-red-600 p-3 rounded-lg my-2 flex-row items-center justify-center">
            <Text className="text-white font-bold text-base font-sans">⚠️ {message}</Text>
        </View>
    );
};
