import client from "./client";

// 🔐 Get Auth Header
const getAuthHeader = () => ({
  headers: {
    Authorization: `Bearer ${global.token}`, // ya AsyncStorage use karo
  },
});

// 👤 Get Profile
export const getProfile = async () => {
  try {
    const res = await client.get("/api/v1/user/details", getAuthHeader());
    return res?.data?.data || res?.data;
  } catch (error) {
    console.log("❌ Profile Fetch Error:", error?.response?.data || error.message);
    throw error;
  }
};

// ✏️ Update Profile
export const updateProfile = async (payload) => {
  try {
    const res = await client.patch(
      "/api/v1/user/details",
      payload,
      getAuthHeader()
    );
    return res?.data;
  } catch (error) {
    console.log("❌ Profile Update Error:", error?.response?.data || error.message);
    throw error;
  }
};

// 📧 Verify Email
export const verifyEmail = async (email) => {
  try {
    const res = await client.post(
      "/api/v1/auth/init-verify-email",
      { email },
      getAuthHeader()
    );
    return res?.data;
  } catch (error) {
    console.log("❌ Email Verify Error:", error?.response?.data || error.message);
    throw error;
  }
};

// 🔄 Refresh Token
export const refreshToken = async (refreshToken) => {
  try {
    const res = await client.post(
      "/api/v1/auth/refresh",
      { refreshToken },
      getAuthHeader()
    );
    return res?.data;
  } catch (error) {
    console.log("❌ Refresh Token Error:", error?.response?.data || error.message);
    throw error;
  }
};