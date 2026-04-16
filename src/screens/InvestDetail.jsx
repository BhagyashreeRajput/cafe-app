// ============================================================
// InvestmentDetails.jsx — Premium Light UI (Dark-style layout)
// ============================================================

import React, { useEffect, useRef, useState } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  ActivityIndicator, Animated, StatusBar,
  SafeAreaView, StyleSheet, Dimensions
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

const { width } = Dimensions.get("window");

// 🎨 Allowed Colors Only
const C = {
  bg: "#F7F6F3",
  surface: "#FFFFFF",
  border: "#EFEAE4",

  primary: "#E67E22",
  brown: "#302222",

  text: "#4A4A4A",
  textMuted: "#666666",

  btnDark: "#333333",
};

// Helpers
const fmtINR = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-GB", {
    day: "2-digit", month: "short", year: "numeric"
  }) : "—";

export default function InvestDetail() {
  const { investment } = useLocalSearchParams();
  const router = useRouter();

  const data = investment ? JSON.parse(investment) : null;

  const [loading, setLoading] = useState(true);
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setLoading(false);
    Animated.timing(fade, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, []);

  if (loading || !data) {
    return (
      <SafeAreaView style={s.center}>
        <ActivityIndicator color={C.primary} />
      </SafeAreaView>
    );
  }

  const { outletId, shares, totalAmount, investmentRef, status, createdAt } = data;
  const pricePerShare = shares ? totalAmount / shares : 0;

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" />

      <Animated.ScrollView style={{ opacity: fade }}>

        {/* HEADER */}
        <View style={s.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={s.back}>←</Text>
          </TouchableOpacity>

          <Text style={s.title}>Investment Details</Text>
        </View>

        {/* OUTLET HERO (No Image) */}
        <View style={s.hero}>
          <Text style={s.heroIcon}>☕</Text>

          <Text style={s.outletName}>
            {outletId?.outletName || "Cafe"}
          </Text>

          <Text style={s.location}>
            📍 {outletId?.city}, {outletId?.state}
          </Text>

          <View style={s.statusBadge}>
            <Text style={s.statusText}>
              {status === "ADMIN_APPROVED" ? "✅ Approved" : status}
            </Text>
          </View>
        </View>

        {/* SUMMARY */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>📊 Investment Summary</Text>

          <View style={s.grid}>
            <Card icon="🪙" label="Shares" value={shares} />
            <Card icon="💰" label="Total" value={fmtINR(totalAmount)} highlight />
            <Card icon="📈" label="Per Share" value={fmtINR(pricePerShare)} />
            <Card icon="🏦" label="Type" value="Equity" />
          </View>
        </View>

        {/* TRANSACTION */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>🧾 Transaction</Text>

          <View style={s.card}>
            <Row label="Reference ID" value={investmentRef} />
            <Row label="Date" value={fmtDate(createdAt)} />
            <Row label="Status" value={status} last />
          </View>
        </View>

        {/* OUTLET DETAILS */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>☕ Outlet Details</Text>

          <View style={s.card}>
            <Row label="Outlet Name" value={outletId?.outletName} />
            <Row label="Outlet Code" value={outletId?.outletCode} />
            <Row label="City" value={outletId?.city} />
            <Row label="State" value={outletId?.state} last />
          </View>
        </View>

        {/* CTA */}
        <View style={s.section}>
          <TouchableOpacity style={s.btn}>
            <Text style={s.btnText}>View Property</Text>
          </TouchableOpacity>
        </View>

      </Animated.ScrollView>
    </SafeAreaView>
  );
}

// ─── Components ───
function Card({ icon, label, value, highlight }) {
  return (
    <View style={[s.metric, highlight && { borderColor: C.primary }]}>
      <Text style={s.icon}>{icon}</Text>
      <Text style={s.value}>{value}</Text>
      <Text style={s.label}>{label}</Text>
    </View>
  );
}

function Row({ label, value, last }) {
  return (
    <View style={[s.row, !last && s.border]}>
      <Text style={s.rowLabel}>{label}</Text>
      <Text style={s.rowValue}>{value || "—"}</Text>
    </View>
  );
}

// ─── Styles ───
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },

  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
  },

  back: {
    fontSize: 22,
    color: C.brown,
    marginRight: 10,
  },

  title: {
    fontSize: 18,
    fontWeight: "700",
    color: C.brown,
  },

  hero: {
    alignItems: "center",
    padding: 20,
  },

  heroIcon: {
    fontSize: 50,
    marginBottom: 10,
  },

  outletName: {
    fontSize: 20,
    fontWeight: "700",
    color: C.brown,
  },

  location: {
    color: C.textMuted,
    marginTop: 4,
  },

  statusBadge: {
    marginTop: 10,
    backgroundColor: "#FFF4E8",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },

  statusText: {
    color: C.primary,
    fontWeight: "600",
  },

  section: {
    paddingHorizontal: 20,
    marginTop: 20,
  },

  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: C.brown,
    marginBottom: 10,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  metric: {
    width: (width - 50) / 2,
    backgroundColor: C.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 10,
    elevation: 2,
  },

  icon: {
    fontSize: 18,
    marginBottom: 6,
  },

  value: {
    fontSize: 16,
    fontWeight: "700",
    color: C.text,
  },

  label: {
    fontSize: 12,
    color: C.textMuted,
  },

  card: {
    backgroundColor: C.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
  },

  row: {
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  border: {
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },

  rowLabel: {
    color: C.textMuted,
  },

  rowValue: {
    color: C.text,
    fontWeight: "600",
  },

  btn: {
    backgroundColor: C.primary,
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
  },

  btnText: {
    color: "#fff",
    fontWeight: "700",
  },
});