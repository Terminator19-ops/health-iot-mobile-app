import React, { useMemo } from 'react';
import { Dimensions, Text, View } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';

interface EcgChartProps {
    data: number[];
}

export const EcgChart: React.FC<EcgChartProps> = ({ data }) => {
    // react-native-gifted-charts expects array of objects {value: number}
    const chartData = useMemo(() => {
        return data.map((val) => ({ value: val }));
    }, [data]);

    const screenWidth = Dimensions.get('window').width;

    return (
        <View className="bg-theme-surface rounded-xl p-4 my-2 shadow-sm">
            <Text className="text-base font-bold text-theme-primary mb-3 font-sans">Live ECG feed</Text>
            <View className="items-center justify-center">
                <LineChart
                    data={chartData}
                    width={screenWidth - 80}
                    height={160}
                    thickness={2}
                    color="#50256e"
                    yAxisColor="transparent"
                    xAxisColor="transparent"
                    hideRules
                    hideYAxisText
                    hideDataPoints
                    curved
                    animateOnDataChange={false}
                />
            </View>
        </View>
    );
};
