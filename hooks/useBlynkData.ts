import axios from 'axios';
import { useEffect, useState } from 'react';

const blynkAuthToken = process.env.EXPO_PUBLIC_BLYNK_AUTH_TOKEN;
const blynkServer = process.env.EXPO_PUBLIC_BLYNK_SERVER || 'blynk.cloud';

export interface TelemetryData {
    heartRate: number;
    spO2: number;
    ecg: number[];
    fallDetected: boolean;
}

export const useBlynkData = () => {
    const [data, setData] = useState<TelemetryData>({
        heartRate: 75, // initial mock value
        spO2: 98,    // initial mock value
        ecg: Array(50).fill(0),
        fallDetected: false,
    });
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!blynkAuthToken || blynkAuthToken === 'your_auth_token_here') {
            setError('Blynk Auth Token is missing. Please check .env file.');
            return;
        }

        const fetchData = async () => {
            try {
                const response = await axios.get(
                    `https://${blynkServer}/external/api/get`,
                    {
                        params: {
                            token: blynkAuthToken,
                            v1: '', // Heart Rate
                            v2: '', // SpO2
                            v3: '', // Fall Detection
                            v4: '', // Single ECG current reading
                        },
                    }
                );

                const resData = response.data;

                if (resData && typeof resData === 'object') {
                    setData((prev) => {
                        const newEcgValue = parseFloat(resData.v4 || '0');
                        const newEcgArr = [...prev.ecg.slice(1), newEcgValue];

                        return {
                            heartRate: parseInt(resData.v1 || '0', 10),
                            spO2: parseInt(resData.v2 || '0', 10),
                            fallDetected: resData.v3 === '1' || resData.v3 === 'true',
                            ecg: newEcgArr,
                        };
                    });
                    setError(null);
                }
            } catch (err: any) {
                console.error('Error fetching Blynk data:', err.message);
                setError('Failed to fetch data from Blynk Cloud.');
            }
        };

        const interval = setInterval(fetchData, 1000); // Poll every second

        return () => clearInterval(interval);
    }, []);

    return { data, error };
};
