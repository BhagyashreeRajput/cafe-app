import axios from "axios";

const client = axios.create({
  baseURL: `${process.env.EXPO_PUBLIC_API_BASE_URL}/api/v1`, // ✅ FIX
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Debug log (IMPORTANT)
console.log("🌐 API BASE URL:", process.env.EXPO_PUBLIC_API_BASE_URL);

export default client;