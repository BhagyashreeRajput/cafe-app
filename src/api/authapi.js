import client from "./client";

// ✅ SEND OTP
export const sendOtp = async (data) => {
  console.log("📦 API PAYLOAD (sendOtp):", data);

  return client.post("/auth/send-otp", data); // ✅ correct
};

// ✅ VERIFY OTP
export const verifyOtp = async (phone, otp) => {
  console.log("📦 API PAYLOAD (verifyOtp):", phone, otp);

  return client.post("/auth/verify-otp", {
    phone: phone, // ✅ MUST BE SAME
    otp: otp,
  });
};