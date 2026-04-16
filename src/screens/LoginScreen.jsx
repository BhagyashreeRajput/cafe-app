import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { sendOtp, verifyOtp } from "../api/authapi";

export default function LoginScreen() {
  const router = useRouter();

  const [phone, setPhone] = useState("");
  const [showOTP, setShowOTP] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "",""]);
  const [isNewInvestor, setIsNewInvestor] = useState(false);
  const inputs = useRef([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


  const consents = {
  isAdult: isNewInvestor,
  acceptTerms: isNewInvestor,
  understandRisk: isNewInvestor,
  kycAgree: isNewInvestor,
  fundsLegal: isNewInvestor,
  notProxy: isNewInvestor,
};
  // ================= SEND OTP =================
const handleSendOtp = async () => {
  if (phone.length !== 10) {
    setError("Enter valid 10-digit mobile number");
    return;
  }

  try {
    setLoading(true);
    setError("");

    const formattedPhone = `+91${phone}`;

    const payload = {
      phone: formattedPhone,
      consents: isNewInvestor ? consents : undefined, // ✅ EXACT STRUCTURE
    };

    console.log("📤 FINAL PAYLOAD:", payload);

    const res = await sendOtp(payload);
    setShowOTP(true);
  } catch (err) {
    console.log("❌ Error:", err?.response?.data);
    setError(err?.response?.data?.message || "Failed to send OTP");
  } finally {
    setLoading(false);
  }
};

  // ================= OTP INPUT =================
  const handleOTPChange = (text, index) => {
  if (!/^\d?$/.test(text)) return;

  const newOtp = [...otp];
  newOtp[index] = text;
  setOtp(newOtp);

  // ✅ FIXED for 6 digits
  if (text && index < 5) {
    inputs.current[index + 1]?.focus();
  }
};

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === "Backspace" && !otp[index] && index > 0) {
      inputs.current[index - 1].focus();
    }
  };

  // ================= VERIFY OTP =================
const handleVerifyOtp = async () => {
  const finalOtp = otp.join("");

  if (finalOtp.length < 6) {
    setError("Enter complete 6-digit OTP");
    return;
  }

  try {
    setLoading(true);
    setError("");

    const formattedPhone = `+91${phone}`;

    console.log("📤 Verifying:", formattedPhone, finalOtp);

    const res = await verifyOtp(formattedPhone, finalOtp);

    console.log("✅ FULL RESPONSE:", res.data);

    // ✅ EXTRACT DATA
    const { accessToken, refreshToken, user } = res.data.data;

    console.log("🔑 ACCESS TOKEN:", accessToken);
    console.log("🔁 REFRESH TOKEN:", refreshToken);
    console.log("👤 USER:", user);

    // ✅ SAVE IN ASYNC STORAGE
    await AsyncStorage.setItem("token", accessToken);
    await AsyncStorage.setItem("refreshToken", refreshToken);
    await AsyncStorage.setItem("user", JSON.stringify(user));

    // ✅ OPTIONAL (fast access)
    global.token = accessToken;

    console.log("💾 TOKEN SAVED SUCCESS");

    // 🚀 NAVIGATE
    router.replace("/home");

  } catch (err) {
    console.log("❌ Verify OTP Error:", err?.response?.data);
    setError(err?.response?.data?.message || "Invalid OTP");
  } finally {
    setLoading(false);
  }
};
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Hi,</Text>
      <Text style={styles.subText}>
        Enter your mobile number to continue
      </Text>

      {/* PHONE INPUT */}
      <View style={styles.phoneWrapper}>
        <Text style={styles.countryCode}>+91</Text>
        <TextInput
          style={styles.phoneInput}
          placeholder="Enter mobile number"
          keyboardType="numeric"
          maxLength={10}
          value={phone}
          onChangeText={(text) => {
            const cleaned = text.replace(/\D/g, "");
            setPhone(cleaned);
          }}
        />
      </View>

      {/* ERROR */}
      {error ? <Text style={styles.error}>{error}</Text> : null}


      <TouchableOpacity
  style={styles.checkboxContainer}
  onPress={() => setIsNewInvestor(!isNewInvestor)}
>
  <View style={[styles.checkbox, isNewInvestor && styles.checkboxActive]}>
    {isNewInvestor && <Text style={styles.tick}>✓</Text>}
  </View>

  <Text style={styles.checkboxText}>
    I am a new investor
  </Text>
</TouchableOpacity>

      {/* SEND OTP */}
      {!showOTP && (
        <TouchableOpacity style={styles.button} onPress={handleSendOtp}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnText}>Send OTP</Text>
          )}
        </TouchableOpacity>
      )}

      {/* OTP UI */}
      {showOTP && (
        <>
          <Text style={styles.info}>
            OTP sent to +91 {phone}
          </Text>

          <View style={styles.otpContainer}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                ref={(ref) => (inputs.current[index] = ref)}
                style={styles.otpBox}
                maxLength={1}
                keyboardType="numeric"
                value={digit}
                onChangeText={(text) => handleOTPChange(text, index)}
                onKeyPress={(e) => handleKeyPress(e, index)}
              />
            ))}
          </View>

          <TouchableOpacity style={styles.button} onPress={handleVerifyOtp}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.btnText}>Verify OTP</Text>
            )}
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAF9F7",
    paddingHorizontal: 20,
    paddingTop:90
    // justifyContent: "center",
  },

  heading: {
    color: "#302222",
    fontSize: 28,
    fontWeight: "bold",
  },

  subText: {
    color: "#666666",
    marginVertical: 10,
  },

  phoneWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E0E0E0",
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 10,
    marginVertical: 15,
  },

  countryCode: {
    color: "#302222",
    fontWeight: "600",
    marginRight: 8,
  },

  phoneInput: {
    flex: 1,
    padding: 14,
    fontSize: 16,
    color: "#302222",
  },

  button: {
    backgroundColor: "#333333",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },

  btnText: {
    color: "#fff",
    fontWeight: "600",
  },

  error: {
    color: "red",
    marginBottom: 10,
  },

  info: {
    color: "#666666",
    marginBottom: 10,
  },

  otpContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 15,
  },

  otpBox: {
    width: 55,
    height: 55,
    borderWidth: 1,
    borderColor: "#DDD",
    backgroundColor: "#fff",
    textAlign: "center",
    fontSize: 18,
    color: "#302222",
    borderRadius: 10,
  },

  checkboxContainer: {
  flexDirection: "row",
  alignItems: "center",
  marginVertical: 10,
},

checkbox: {
  width: 20,
  height: 20,
  borderWidth: 1.5,
  borderColor: "#E0E0E0",
  borderRadius: 5,
  marginRight: 10,
  justifyContent: "center",
  alignItems: "center",
},

checkboxActive: {
  backgroundColor: "#E67E22",
  borderColor: "#E67E22",
},

tick: {
  color: "#fff",
  fontSize: 14,
},

checkboxText: {
  color: "#302222",
  fontSize: 13,
},
});