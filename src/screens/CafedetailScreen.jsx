import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";

const S3_BASE = "https://myevgo.s3.ap-south-1.amazonaws.com";

export default function CafeDetailScreen() {
  const { cafe } = useLocalSearchParams();
  const router = useRouter();
  const { item: cafeParam } = useLocalSearchParams();
const item = JSON.parse(cafeParam);  // ✅

//   const item = JSON.parse(cafe); // ✅ convert back to object

  // ✅ IMAGE FUNCTION
  const getImage = () => {
    if (item?.coverImage?.key) {
      return `${S3_BASE}/${item.coverImage.key}`;
    }
    if (item?.images?.[0]?.key) {
      return `${S3_BASE}/${item.images[0].key}`;
    }
    return "https://via.placeholder.com/400";
  };

  // ✅ FORMAT PRICE (Cr/L/K)
  const formatAmount = (num) => {
    if (!num) return "₹0";
    if (num >= 10000000) return `₹${(num / 10000000).toFixed(1)}Cr`;
    if (num >= 100000) return `₹${(num / 100000).toFixed(1)}L`;
    if (num >= 1000) return `₹${(num / 1000).toFixed(1)}K`;
    return `₹${num}`;
  };

  const progress =
    ((item.soldShares || 0) / item.totalShares) * 100;

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        
        {/* 🔥 HERO IMAGE */}
        <View style={styles.imageWrapper}>
          <Image source={{ uri: getImage() }} style={styles.image} />

          {/* 🔙 BACK BUTTON */}
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={20} color="#fff" />
          </TouchableOpacity>

          {/* OVERLAY */}
          <View style={styles.overlay}>
            <Text style={styles.title}>{item.outletName}</Text>

            <View style={styles.locationRow}>
              <Ionicons name="location" size={14} color="#fff" />
              <Text style={styles.location}>
                {item.city}, {item.state}
              </Text>
            </View>
          </View>
        </View>

        {/* 🔥 MAIN CARD */}
        <View style={styles.card}>
          
          {/* ROI + AREA */}
          <View style={styles.row}>
            <View style={styles.badge}>
              <Text style={styles.badgeLabel}>ROI</Text>
              <Text style={styles.badgeValue}>{item.projectedROI}%</Text>
            </View>

            <View style={styles.badge}>
              <Text style={styles.badgeLabel}>Area</Text>
              <Text style={styles.badgeValue}>
                {item.carpetAreaSqFt} sqft
              </Text>
            </View>
          </View>

          {/* 💰 PRICE */}
          <View style={styles.infoBlock}>
            <Text style={styles.label}>Price Per Share</Text>
            <Text style={styles.value}>
              {formatAmount(item.pricePerShare)}
            </Text>
          </View>

          <View style={styles.infoBlock}>
            <Text style={styles.label}>Total Cost</Text>
            <Text style={styles.value}>
              {formatAmount(item.totalSetupCost)}
            </Text>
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
          </View>

          {/* 📌 STATS */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Ionicons name="people" size={18} color="#302222" />
              <Text style={styles.statText}>
                {item.seatingCapacity} seats
              </Text>
            </View>

            <View style={styles.statItem}>
              <Ionicons name="car" size={18} color="#302222" />
              <Text style={styles.statText}>
                {item.parkingAvailability ? "Parking" : "No Parking"}
              </Text>
            </View>
          </View>
        </View>

        {/* 🧾 ABOUT */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.desc}>{item.description}</Text>

          {/* Highlights */}
          <View style={styles.highlightWrap}>
            {item.highlights?.map((h, i) => (
              <View key={i} style={styles.chip}>
                <Ionicons name="checkmark-circle" size={14} color="#E67E22" />
                <Text style={styles.chipText}>{h}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* 🍽 MENU */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Menu</Text>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {item.menuImages?.map((img, i) => (
              <Image
                key={i}
                source={{ uri: `${S3_BASE}/${img.key}` }}
                style={styles.menuImg}
              />
            ))}
          </ScrollView>
        </View>
      </ScrollView>

      {/* 🔥 CTA */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.btn}>
          <Text style={styles.btnText}>Invest Now</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAF9F7",
  },

  imageWrapper: {
    height: 260,
  },

  image: {
    width: "100%",
    height: "100%",
  },

  overlay: {
    position: "absolute",
    bottom: 20,
    left: 16,
  },

  title: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "900",
  },

  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },

  location: {
    color: "#eee",
    marginLeft: 5,
    fontSize: 12,
  },

  card: {
    backgroundColor: "#fff",
    margin: 16,
    borderRadius: 20,
    padding: 16,
    elevation: 6,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  badge: {
    backgroundColor: "#F5F5F5",
    padding: 12,
    borderRadius: 14,
    width: "48%",
  },

  badgeLabel: {
    fontSize: 10,
    color: "#999",
  },

  badgeValue: {
    fontSize: 16,
    fontWeight: "900",
    color: "#302222",
  },

  infoBlock: {
    marginTop: 12,
  },

  label: {
    fontSize: 12,
    color: "#999",
  },

  value: {
    fontSize: 18,
    fontWeight: "900",
    color: "#302222",
  },

  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
  },

  statItem: {
    flexDirection: "row",
    alignItems: "center",
  },

  statText: {
    marginLeft: 6,
    fontWeight: "600",
  },

  section: {
    marginHorizontal: 16,
    marginTop: 20,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: "#302222",
    marginBottom: 8,
  },

  desc: {
    color: "#555",
    fontSize: 13,
  },

  highlightWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 10,
  },

  chip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#eee",
    padding: 8,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
  },

  chipText: {
    marginLeft: 4,
    fontSize: 11,
    fontWeight: "600",
  },

  menuImg: {
    width: 120,
    height: 120,
    borderRadius: 16,
    marginRight: 20,
    marginBottom:50
  },

  bottomBar: {
    padding: 16,
    backgroundColor: "#fff",
    marginBottom:50
  },

  btn: {
    backgroundColor: "#E67E22",
    padding: 16,
    borderRadius: 20,
    alignItems: "center",
  },

  btnText: {
    color: "#fff",
    fontWeight: "900",
    fontSize: 16,
  },
});