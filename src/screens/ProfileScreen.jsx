import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
} from "react-native";
import {
  getProfile,
  updateProfile,
  verifyEmail,
} from "../api/profileApi";

const COLORS = {
  brown: "#302222",
  orange: "#E67E22",
  textDark: "#4A4A4A",
  textMuted: "#666666",
  btnDark: "#333333",
};

// 🔹 Reusable Input
const InputField = ({ label, value, onChangeText, editable = true }) => (
  <View style={styles.inputWrapper}>
    <Text style={styles.label}>{label}</Text>
    <TextInput
      value={value}
      onChangeText={onChangeText}
      editable={editable}
      placeholder={label}
      placeholderTextColor="#aaa"
      style={[
        styles.input,
        !editable && { backgroundColor: "#f5f5f5", opacity: 0.7 },
      ]}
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
      alert("Verification link sent 📩");
    } catch {
      alert("Verification failed ❌");
    }
  };

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={COLORS.orange} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* 🔥 HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Profile</Text>

        {!editing && (
          <TouchableOpacity onPress={() => setEditing(true)}>
            <Text style={styles.editBtn}>Edit</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* 💎 CARD */}
      <View style={styles.card}>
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

        {/* Email Status */}
        <View style={styles.statusRow}>
          <Text style={styles.statusText}>Email Status:</Text>
          <Text
            style={{
              color: userData?.isEmailVerified ? "green" : COLORS.orange,
              fontWeight: "bold",
            }}
          >
            {userData?.isEmailVerified ? "Verified" : "Pending"}
          </Text>
        </View>

        {!userData?.isEmailVerified && editing && (
          <TouchableOpacity onPress={handleVerify}>
            <Text style={styles.verifyBtn}>Verify Email</Text>
          </TouchableOpacity>
        )}

        <InputField label="Phone" value={tempData?.phone} editable={false} />

        <InputField
          label="Address"
          value={tempData?.address}
          onChangeText={(t) => setTempData({ ...tempData, address: t })}
          editable={editing}
        />

        {/* Divider */}
        <View style={styles.divider} />

        <InputField
          label="Account Number"
          value={tempData?.accNo}
          editable={false}
        />

        <InputField
          label="IFSC Code"
          value={tempData?.ifsc}
          editable={false}
        />

        {/* BUTTON */}
        {editing && (
          <TouchableOpacity style={styles.button} onPress={handleUpdate}>
            <Text style={styles.buttonText}>UPDATE PROFILE</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f7f7f7",
  },

  header: {
    // backgroundColor: "#302222",
    paddingHorizontal: 20,
    paddingTop: 50,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },

  headerTitle: {
    color: "#302222",
    fontSize: 22,
    fontWeight: "900",
  },

  editBtn: {
    color: "#E67E22",
    fontWeight: "bold",
  },

  card: {
    backgroundColor: "#fff",
    margin: 20,
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 5,
  },

  inputWrapper: {
    marginBottom: 14,
  },

  label: {
    fontSize: 10,
    color: "#666",
    marginBottom: 4,
    fontWeight: "bold",
  },

  input: {
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 12,
    padding: 14,
    fontWeight: "600",
    color: "#4A4A4A",
  },

  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 10,
  },

  statusText: {
    color: "#666",
    fontWeight: "bold",
  },

  verifyBtn: {
    color: "#E67E22",
    fontSize: 12,
    fontWeight: "bold",
    marginBottom: 10,
  },

  divider: {
    height: 1,
    backgroundColor: "#eee",
    marginVertical: 15,
  },

  button: {
    backgroundColor: "#333",
    padding: 16,
    borderRadius: 14,
    marginTop: 10,
  },

  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
  },

  loader: {
    flex: 1,
    justifyContent: "center",
  },
});
export default ProfileScreen;