import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Image,
  RefreshControl,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { DrawerActions } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { getCafes } from "../api/homeApi";
import { useRouter } from "expo-router";

const S3_BASE = "https://myevgo.s3.ap-south-1.amazonaws.com";

export default function HomeScreen() {
  const navigation = useNavigation();
const router = useRouter();
  const [cafes, setCafes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // ✅ IMAGE URL FUNCTION (FIXED)
  const getImageUrl = (item) => {
    if (item?.coverImage?.key) {
      return `${S3_BASE}/${item.coverImage.key}`;
    }
    if (item?.images?.[0]?.key) {
      return `${S3_BASE}/${item.images[0].key}`;
    }
    return "https://via.placeholder.com/400x250";
  };

  // ✅ FETCH DATA
  const fetchCafesData = async (isRefresh = false) => {
    try {
      isRefresh ? setRefreshing(true) : setLoading(true);
      setError("");

      const data = await getCafes();

      if (!data || data.length === 0) {
        setError("No cafes available");
      }

      setCafes(data);
    } catch (err) {
      console.log("❌ API Error:", err);
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCafesData();
  }, []);

  const onRefresh = useCallback(() => {
    fetchCafesData(true);
  }, []);


  const formatAmount = (num) => {
  if (!num) return "₹0";

  if (num >= 10000000) return `₹${(num / 10000000).toFixed(1)}Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(1)}L`;
  if (num >= 1000) return `₹${(num / 1000).toFixed(1)}K`;

  return `₹${num}`;
};

  // ✅ CARD UI
 const renderItem = ({ item }) => {
  const progress =
    ((item.soldShares || 0) / item.totalShares) * 100;

  const imageUrl = getImageUrl(item);

  return (
    <View style={styles.card}>
      
      {/* 🔥 IMAGE + BADGE */}
      <View style={{ position: "relative" }}>
        <Image source={{ uri: imageUrl }} style={styles.image} />

        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {item.status || "LIVE"}
          </Text>
        </View>
      </View>

      {/* 🔥 TITLE */}
      <Text style={styles.cardTitle}>{item.outletName}</Text>

      {/* 📍 LOCATION */}
      <View style={styles.rowCenter}>
        <Ionicons name="location-outline" size={14} color="#999" />
        <Text style={styles.location}>
          {item.city}, {item.state}
        </Text>
      </View>

      {/* 💰 PRICE SECTION */}
      <View style={styles.priceRow}>
        <View style={styles.priceBox}>
          <Text style={styles.label}>Price/Share</Text>
          <Text style={styles.price}>
            {formatAmount(item.pricePerShare)}
          </Text>
        </View>

        <View style={styles.priceBox}>
          <Text style={styles.label}>Total Cost</Text>
          <Text style={styles.price}>
            {formatAmount(item.totalSetupCost)}
          </Text>
        </View>
      </View>

      {/* 📊 PROGRESS */}
      <View style={{ marginTop: 12 }}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>Funding</Text>
          <Text style={styles.progressPercent}>
            {Math.round(progress)}%
          </Text>
        </View>

        <View style={styles.progressBar}>
          <View
            style={[styles.progressFill, { width: `${progress}%` }]}
          />
        </View>

        <View style={styles.progressFooter}>
          <Text style={styles.smallText}>
            {item.soldShares}/{item.totalShares}
          </Text>
          <Text style={styles.available}>
            {item.remainingShares} left
          </Text>
        </View>
      </View>

      {/* 📌 EXTRA INFO */}
      <View style={styles.infoRow}>
        <View style={styles.infoItem}>
          <Ionicons name="business-outline" size={16} color="#302222" />
          <Text style={styles.infoText}>{item.areaType}</Text>
        </View>

        <View style={styles.infoItem}>
          <Ionicons name="calendar-outline" size={16} color="#302222" />
          <Text style={styles.infoText}>
            {new Date(item.estimatedLaunchDate).getFullYear()}
          </Text>
        </View>
      </View>

      {/* 🔘 BUTTON */}
    <TouchableOpacity
  style={styles.button}
onPress={() =>
  router.push({
    pathname: "/cafedetail",
    params: { item: JSON.stringify(item) },
  })
}  

  
>
  <Text style={styles.btnText}>View Details</Text>
</TouchableOpacity>
    </View>
  );
};
  // 🔄 LOADER
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#E67E22" />
        <Text>Loading cafes...</Text>
      </View>
    );
  }

  // ❌ ERROR
  if (error) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "red" }}>{error}</Text>

        <TouchableOpacity
          style={styles.retryBtn}
          onPress={fetchCafesData}
        >
          <Text style={{ color: "#fff" }}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* HEADER */}
    <View style={styles.header}>
  
  {/* LEFT SIDE */}
  <View style={styles.headerLeft}>
    
    {/* 👤 ICON AVATAR */}
    <View style={styles.avatarIcon}>
      <Ionicons name="person" size={18} color="#fff" />
    </View>

    <Text style={styles.headerTitle}>Dashboard</Text>
  </View>

  {/* RIGHT SIDE */}
  <View style={styles.headerRight}>
   <TouchableOpacity
  onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
>
  <Ionicons name="menu" size={24} color="#302222" />
</TouchableOpacity>
  </View>

</View>
      {/* SUMMARY */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Active Investment</Text>
        <Text style={styles.summaryAmount}>₹50,200</Text>
      </View>

      {/* LIST */}
      <FlatList
        data={cafes}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#E67E22"]}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAF9F7",
    padding: 16,
  },

 header: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  marginTop: 40,
  marginBottom: 20,
},

headerLeft: {
  flexDirection: "row",
  alignItems: "center",
},

headerRight: {
  flexDirection: "row",
  alignItems: "center",
  gap: 10,
},

headerTitle: {
  fontSize: 24,
  fontWeight: "bold",
  color: "#302222",
},

iconBtn: {
  backgroundColor: "#F5F5F5",
  padding: 8,
  borderRadius: 50,
},

headerLeft: {
  flexDirection: "row",
  alignItems: "center",
  gap: 10,
},

avatarIcon: {
  width: 36,
  height: 36,
  borderRadius: 50,
  backgroundColor: "#E67E22", // 🔥 premium orange
  justifyContent: "center",
  alignItems: "center",

  // shadow for premium feel
  elevation: 4,
},
  summaryCard: {
    backgroundColor: "#302222",
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
  },

  summaryTitle: {
    color: "#ccc",
    fontSize: 12,
  },

  summaryAmount: {
    color: "#E67E22",
    fontSize: 26,
    fontWeight: "bold",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  retryBtn: {
    backgroundColor: "#302222",
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
  },

 card: {
  backgroundColor: "#fff",
  borderRadius: 24,
  padding: 16,
  marginBottom: 18,
  elevation: 6,
},

image: {
  width: "100%",
  height: 170,
  borderRadius: 18,
},

badge: {
  position: "absolute",
  top: 10,
  left: 10,
  backgroundColor: "#fff",
  paddingHorizontal: 10,
  paddingVertical: 4,
  borderRadius: 20,
},

badgeText: {
  fontSize: 10,
  fontWeight: "bold",
  color: "#302222",
},

cardTitle: {
  fontSize: 18,
  fontWeight: "900",
  color: "#302222",
  marginTop: 10,
},

rowCenter: {
  flexDirection: "row",
  alignItems: "center",
  marginTop: 4,
},

location: {
  marginLeft: 4,
  fontSize: 12,
  color: "#666",
},

priceRow: {
  flexDirection: "row",
  justifyContent: "space-between",
  marginTop: 12,
},

priceBox: {
  backgroundColor: "#F9FAFB",
  padding: 12,
  borderRadius: 16,
  width: "48%",
},

label: {
  fontSize: 10,
  color: "#999",
},

price: {
  fontSize: 16,
  fontWeight: "900",
  color: "#302222",
},

progressHeader: {
  flexDirection: "row",
  justifyContent: "space-between",
},

progressLabel: {
  fontSize: 11,
  color: "#999",
},

progressPercent: {
  fontSize: 12,
  fontWeight: "bold",
  color: "#302222",
},

progressBar: {
  height: 8,
  backgroundColor: "#eee",
  borderRadius: 10,
  marginTop: 5,
  overflow: "hidden",
},

progressFill: {
  height: "100%",
  backgroundColor: "#E67E22",
},

progressFooter: {
  flexDirection: "row",
  justifyContent: "space-between",
  marginTop: 4,
},

smallText: {
  fontSize: 11,
  color: "#999",
},

available: {
  fontSize: 11,
  color: "#27AE60",
  fontWeight: "bold",
},

infoRow: {
  flexDirection: "row",
  justifyContent: "space-between",
  marginTop: 12,
},

infoItem: {
  flexDirection: "row",
  alignItems: "center",
},

infoText: {
  marginLeft: 5,
  fontSize: 13,
  fontWeight: "600",
  color: "#302222",
},

button: {
  backgroundColor: "#302222",
  padding: 14,
  borderRadius: 16,
  marginTop: 14,
  alignItems: "center",
},

btnText: {
  color: "#fff",
  fontWeight: "700",
},
});