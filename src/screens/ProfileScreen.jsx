import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import {
  getProfile,
  updateProfile,
  verifyEmail,
} from "../api/profileApi";

const InputField = ({ label, value, onChangeText, editable = true }) => (
  <View style={{ marginBottom: 16 }}>
    <Text style={{ fontSize: 10, color: "#999", marginBottom: 4 }}>
      {label}
    </Text>
    <TextInput
      value={value}
      onChangeText={onChangeText}
      editable={editable}
      style={{
        backgroundColor: editable ? "#fff" : "#f3f3f3",
        borderWidth: 1,
        borderColor: "#eee",
        borderRadius: 12,
        padding: 14,
        fontWeight: "bold",
      }}
    />
  </View>
);

const ProfileScreen = () => {
  const [userData, setUserData] = useState(null);
  const [tempData, setTempData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const data = await getProfile();
      setUserData(data);
      setTempData(data);
    } catch (err) {
      console.log("Error fetching profile");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    try {
      const payload = {
        firstName: tempData.firstName,
        lastName: tempData.lastName,
        address: tempData.address,
      };

      if (tempData.email !== userData.email) {
        payload.email = tempData.email;
      }

      await updateProfile(payload);
      await fetchProfile();

      setEditing(false);
      alert("Profile Updated ✅");
    } catch (err) {
      alert("Update failed ❌");
    }
  };

  const handleVerify = async () => {
    try {
      await verifyEmail(tempData.email);
      alert("Verification sent 📩");
    } catch {
      alert("Verification failed ❌");
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center" }}>
        <ActivityIndicator size="large" color="#E67E22" />
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#f7f7f7" }}>
      <View style={{ padding: 20 }}>
        {/* Header */}
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={{ fontSize: 22, fontWeight: "900" }}>
            My Profile
          </Text>

          {!editing && (
            <TouchableOpacity onPress={() => setEditing(true)}>
              <Text style={{ color: "#E67E22", fontWeight: "bold" }}>
                Edit
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Form */}
        <View
          style={{
            backgroundColor: "#fff",
            marginTop: 20,
            borderRadius: 20,
            padding: 20,
          }}
        >
          <InputField
            label="First Name"
            value={tempData?.firstName}
            onChangeText={(t) => setTempData({ ...tempData, firstName: t })}
            editable={editing}
          />

          <InputField
            label="Last Name"
            value={tempData?.lastName}
            onChangeText={(t) => setTempData({ ...tempData, lastName: t })}
            editable={editing}
          />

          <InputField
            label="Email"
            value={tempData?.email}
            onChangeText={(t) => setTempData({ ...tempData, email: t })}
            editable={editing}
          />

          {!userData?.isEmailVerified && editing && (
            <TouchableOpacity onPress={handleVerify}>
              <Text style={{ color: "#E67E22", fontSize: 12 }}>
                Verify Email
              </Text>
            </TouchableOpacity>
          )}

          <InputField
            label="Phone"
            value={tempData?.phone}
            editable={false}
          />

          <InputField
            label="Address"
            value={tempData?.address}
            onChangeText={(t) => setTempData({ ...tempData, address: t })}
            editable={editing}
          />

          <InputField
            label="Account Number"
            value={tempData?.accNo}
            editable={false}
          />

          <InputField
            label="IFSC"
            value={tempData?.ifsc}
            editable={false}
          />

          {/* Button */}
          {editing && (
            <TouchableOpacity
              onPress={handleUpdate}
              style={{
                marginTop: 20,
                backgroundColor: "#333",
                padding: 16,
                borderRadius: 14,
              }}
            >
              <Text
                style={{
                  color: "#fff",
                  textAlign: "center",
                  fontWeight: "bold",
                }}
              >
                UPDATE PROFILE
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </ScrollView>
  );
};

export default ProfileScreen;