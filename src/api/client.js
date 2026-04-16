import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const client = axios.create({
  baseURL: `${process.env.EXPO_PUBLIC_API_BASE_URL}/api/v1`,
  timeout: 10000,
});

// ✅ INTERCEPTOR
client.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem("token");

    console.log("🔐 TOKEN IN REQUEST:", token);

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default client;