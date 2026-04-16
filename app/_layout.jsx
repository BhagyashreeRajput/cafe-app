import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Drawer } from "expo-router/drawer";
import { DrawerContentScrollView, DrawerItemList } from "@react-navigation/drawer";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

// 🎨 COLORS
const C = {
  brown: "#302222",
  orange: "#E67E22",
  textDark: "#4A4A4A",
  textMuted: "#666666",
  btnDark: "#333333",
  white: "#FFFFFF",
};

// 🔥 CUSTOM DRAWER UI
function CustomDrawerContent(props) {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem("accessToken");
      await AsyncStorage.removeItem("refreshToken");

      console.log("🚪 Logged out, tokens cleared");

      router.replace("/"); // 👈 login screen pe bhej
    } catch (e) {
      console.log("❌ Logout error:", e);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      
      {/* 🔝 HEADER */}
      <View style={styles.header}>
        <Text style={styles.logo}>☕ MyApp</Text>
        <Text style={styles.sub}>Premium Dashboard</Text>
      </View>

      {/* 📂 MENU */}
      <DrawerContentScrollView {...props} contentContainerStyle={{ paddingTop: 10 }}>
        <DrawerItemList {...props} />
      </DrawerContentScrollView>

      {/* 🔻 FOOTER (LOGOUT) */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// 🧠 MAIN LAYOUT
export default function Layout() {
  return (
    <Drawer
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerStyle: {
          backgroundColor: C.white,
          width: 260,
        },
        drawerActiveTintColor: C.orange,
        drawerInactiveTintColor: C.textMuted,
        drawerLabelStyle: {
          fontSize: 15,
          fontWeight: "500",
        },
      }}
    >
      <Drawer.Screen name="home" options={{ title: "Home" }} />
       <Drawer.Screen
        name="index"
        options={{
          drawerItemStyle: { display: "none" },
        }}
      />
       <Drawer.Screen
        name="cafedetail"
        options={{
          drawerItemStyle: { display: "none" },
        }}
      />
       <Drawer.Screen
        name="invest-detail"
        options={{
          drawerItemStyle: { display: "none" },
        }}
      />
    </Drawer>
  );
}

// 🎨 STYLES
const styles = StyleSheet.create({
  header: {
    padding: 20,
    paddingTop:40,
    backgroundColor: "#302222",
  },
  logo: {
    color: "#E67E22",
    fontSize: 22,
    fontWeight: "bold",
  },
  sub: {
    color: "#FFFFFF",
    marginTop: 4,
    fontSize: 12,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  logoutBtn: {
    backgroundColor: "#333333",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    marginBottom:40
  },
  logoutText: {
    color: "#FFFFFF",
    fontWeight: "600",
    
    fontSize: 15,
  },
});