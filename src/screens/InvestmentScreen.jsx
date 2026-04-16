
import React, { useState, useEffect, useRef } from "react";
import {
  View, Text, FlatList, TextInput, TouchableOpacity,
  ActivityIndicator, Animated, StatusBar, SafeAreaView,
  RefreshControl, StyleSheet, Dimensions, Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { getMyInvestments } from "../api/investApi";

const { width } = Dimensions.get("window");

const C = {
  bg:           "#F4F4F8",       // very light grey-white
  surface:      "#FFFFFF",       // pure white cards
  surfaceHigh:  "#F0F0F8",       // slightly tinted
  border:       "#E8E8F0",
  borderLight:  "#EDEDF5",
  primary:      "#6C63FF",       // indigo violet — matches KYC
  primaryLight: "#8B85FF",
  primaryGlow:  "#6C63FF18",
  accent:       "#00C48C",       // emerald green
  accentGlow:   "#00C48C12",
  danger:       "#FF4D6D",
  dangerGlow:   "#FF4D6D12",
  warn:         "#F59E0B",
  warnGlow:     "#F59E0B12",
  text:         "#0F0F1A",       // near-black
  textSub:      "#6B6B88",
  textMuted:    "#A0A0BC",
  white:        "#FFFFFF",
  shadow:       "#F59E0B",
};

const FILTERS = ["All", "Approved", "Pending", "Rejected"];

// ── STATUS helpers ──────────────────────────────────────────
const resolveStatus = (inv) =>
  inv?.status || inv?.payment?.status || "PENDING";

const STATUS_CFG = {
  ADMIN_APPROVED:   { label: "Approved",  color: C.accent,  bg: C.accentGlow, dot: C.accent,  emoji: "✅" },
  PAYMENT_VERIFIED: { label: "Verified",  color: C.accent,  bg: C.accentGlow, dot: C.accent,  emoji: "✅" },
  PENDING:          { label: "Pending",   color: C.warn,    bg: C.warnGlow,   dot: C.warn,    emoji: "⏳" },
  ADMIN_REJECTED:   { label: "Rejected",  color: C.danger,  bg: C.dangerGlow, dot: C.danger,  emoji: "❌" },
  REJECTED:         { label: "Rejected",  color: C.danger,  bg: C.dangerGlow, dot: C.danger,  emoji: "❌" },
};

const getStatusCfg = (raw) =>
  STATUS_CFG[raw] || {
    label: raw?.replace(/_/g, " ") || "Pending",
    color: C.warn, bg: C.warnGlow, dot: C.warn, emoji: "⏳",
  };

// ── Formatters ──────────────────────────────────────────────
const fmtINR = (n) =>
  "₹" + Number(n || 0).toLocaleString("en-IN");

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-GB", {
    day: "2-digit", month: "short", year: "numeric",
  }) : "—";

// ════════════════════════════════════════════════════════════
//  MAIN SCREEN
// ════════════════════════════════════════════════════════════
export default function InvestmentScreen() {
  const router = useRouter();

  const [all,          setAll]          = useState([]);
  const [filtered,     setFiltered]     = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [refreshing,   setRefreshing]   = useState(false);
  const [error,        setError]        = useState(null);
  const [search,       setSearch]       = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  const headerAnim = useRef(new Animated.Value(0)).current;
  const listAnim   = useRef(new Animated.Value(30)).current;

  // ── Fetch ──────────────────────────────────────────────
  const fetchData = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);

      const data = await getMyInvestments();
      setAll(data);
      setFiltered(data);
    } catch (e) {
      console.error("Investment fetch error:", e);
      setError(e?.response?.data?.message || "Failed to load investments.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(listAnim,   { toValue: 0, tension: 65, friction: 11, useNativeDriver: true }),
    ]).start();
  }, []);

  // ── Filters ─────────────────────────────────────────────
  const applyFilters = (data, q, filter) => {
    let result = data;

    if (q.trim()) {
      const lower = q.toLowerCase();
      result = result.filter((inv) =>
        (inv.outlet?.outletName || inv.outlet?.name || "")
          .toLowerCase().includes(lower) ||
        (inv.investmentRef || "").toLowerCase().includes(lower)
      );
    }

    if (filter !== "All") {
      result = result.filter((inv) => {
        const st = resolveStatus(inv);
        if (filter === "Approved") return st === "ADMIN_APPROVED" || st === "PAYMENT_VERIFIED";
        if (filter === "Pending")  return st === "PENDING";
        if (filter === "Rejected") return st === "ADMIN_REJECTED" || st === "REJECTED";
        return true;
      });
    }

    setFiltered(result);
  };

  const handleSearch = (q) => { setSearch(q); applyFilters(all, q, activeFilter); };
  const handleFilter = (f) => { setActiveFilter(f); applyFilters(all, search, f); };

  // ── Totals ──────────────────────────────────────────────
  const totalValue  = all.reduce((s, i) => s + (i.totalAmount || 0), 0);
  const totalShares = all.reduce((s, i) => s + (i.shares || 0), 0);
  const approvedCount = all.filter(i => {
    const st = resolveStatus(i);
    return st === "ADMIN_APPROVED" || st === "PAYMENT_VERIFIED";
  }).length;

  if (loading) return <LoadingScreen />;

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />

      <FlatList
        data={filtered}
        keyExtractor={(item, i) => item._id || item.id || String(i)}
        renderItem={({ item, index }) => (
         <InvestmentCard
  inv={item}
  index={index}
  onPress={() =>
    router.push({
      pathname: "/invest-detail",
      params: {
        investment: JSON.stringify(item),
      },
    })
  }
/>
        )}
        contentContainerStyle={s.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchData(true)}
            tintColor={C.primary}
            colors={[C.primary]}
          />
        }
        ListHeaderComponent={() => (
          <Animated.View style={{ opacity: headerAnim, transform: [{ translateY: listAnim }] }}>

            {/* ── Hero Header ── */}
            <View style={s.heroWrap}>
              <View style={s.heroBadge}>
                <Text style={s.heroBadgeText}>MY PORTFOLIO</Text>
              </View>
              <Text style={s.heroTitle}>
                My <Text style={{ color: C.primary }}>Equity</Text>
              </Text>
              <Text style={s.heroSub}>Track your cafe investments</Text>
            </View>

            {/* ── Stats Cards ── */}
            <View style={s.statsRow}>
              <StatCard
                label="Net Investment"
                value={fmtINR(totalValue)}
                icon="💰"
                accent
              />
              <StatCard
                label="Total Shares"
                value={`${totalShares}`}
                sub="units held"
                icon="📊"
              />
              <StatCard
                label="Approved"
                value={`${approvedCount}`}
                sub="of ${all.length}"
                icon="✅"
                green
              />
            </View>

            {/* ── Error ── */}
            {error && (
              <View style={s.errorBanner}>
                <Text style={s.errorText}>⚠  {error}</Text>
              </View>
            )}

            {/* ── Search ── */}
            <View style={s.searchRow}>
              <View style={s.searchWrap}>
                <Text style={s.searchIcon}>🔍</Text>
                <TextInput
                  style={s.searchInput}
                  placeholder="Search outlet or ref number…"
                  placeholderTextColor={C.textMuted}
                  value={search}
                  onChangeText={handleSearch}
                />
                {search.length > 0 && (
                  <TouchableOpacity onPress={() => handleSearch("")} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                    <Text style={{ color: C.textMuted, fontSize: 16 }}>✕</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* ── Filter Pills ── */}
            <View style={s.filterRow}>
              {FILTERS.map((f) => (
                <TouchableOpacity
                  key={f}
                  style={[s.filterPill, activeFilter === f && s.filterPillActive]}
                  onPress={() => handleFilter(f)}
                  activeOpacity={0.75}
                >
                  <Text style={[s.filterPillText, activeFilter === f && s.filterPillTextActive]}>
                    {f}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* ── Count ── */}
            <View style={s.countRow}>
              <Text style={s.countLabel}>
                {filtered.length} INVESTMENT{filtered.length !== 1 ? "S" : ""}
              </Text>
              <View style={s.countLine} />
            </View>

          </Animated.View>
        )}
        ListEmptyComponent={() => (
          <View style={s.emptyWrap}>
            <View style={s.emptyIconWrap}>
              <Text style={{ fontSize: 40 }}>📭</Text>
            </View>
            <Text style={s.emptyTitle}>No Investments Found</Text>
            <Text style={s.emptySub}>
              {search || activeFilter !== "All"
                ? "Try a different filter or search term"
                : "Your equity portfolio is empty"}
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

// ════════════════════════════════════════════════════════════
//  INVESTMENT CARD
// ════════════════════════════════════════════════════════════
function InvestmentCard({ inv, index, onPress }) {
  const scale   = useRef(new Animated.Value(0.95)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  const statusRaw = resolveStatus(inv);
  const cfg       = getStatusCfg(statusRaw);
  const name      = inv.outlet?.outletName || inv.outlet?.name || "Premium Outlet";
  const city      = inv.outlet?.city || "";
  const pricePerShare = inv.shares ? inv.totalAmount / inv.shares : 0;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1, duration: 350,
        delay: Math.min(index * 70, 420),
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1, tension: 90, friction: 13,
        delay: Math.min(index * 70, 420),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const pressIn  = () => Animated.spring(scale, { toValue: 0.975, useNativeDriver: true }).start();
  const pressOut = () => Animated.spring(scale, { toValue: 1,     useNativeDriver: true }).start();

  return (
    <Animated.View style={{ opacity, transform: [{ scale }] }}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={pressIn}
        onPressOut={pressOut}
        activeOpacity={1}
      >
        <View style={s.card}>
          {/* Left accent strip */}
          <View style={[s.cardStrip, { backgroundColor: cfg.dot }]} />

          <View style={s.cardBody}>
            {/* ── Top Row ── */}
            <View style={s.cardTopRow}>
              <View style={s.cardIconBox}>
                <Text style={{ fontSize: 20 }}>☕</Text>
              </View>

              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={s.cardName} numberOfLines={1}>{name}</Text>
                {city ? (
                  <Text style={s.cardCity}>📍 {city}</Text>
                ) : null}
                <Text style={s.cardDate}>📅 {fmtDate(inv.createdAt)}</Text>
              </View>

              {/* Status Badge */}
              <View style={[s.badge, { backgroundColor: cfg.bg }]}>
                <View style={[s.badgeDot, { backgroundColor: cfg.dot }]} />
                <Text style={[s.badgeText, { color: cfg.color }]}>{cfg.label}</Text>
              </View>
            </View>

            {/* ── Divider ── */}
            <View style={s.divider} />

            {/* ── Stats Row ── */}
            <View style={s.statsGrid}>
              <MiniStat label="Shares" value={`${inv.shares || 0}`} sub="units" />
              <View style={s.statDivider} />
              <MiniStat label="Per Share" value={fmtINR(pricePerShare)} />
              <View style={s.statDivider} />
              <MiniStat label="Total Value" value={fmtINR(inv.totalAmount)} highlight />
            </View>

            {/* ── Bottom Row ── */}
            <View style={s.cardBottomRow}>
              <View style={s.refPill}>
                <Text style={s.refText} numberOfLines={1}>
                  {inv.investmentRef || "—"}
                </Text>
              </View>
              <View style={s.arrowBtn}>
                <Text style={s.arrowText}>→</Text>
              </View>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ── Sub-Components ──────────────────────────────────────────
function MiniStat({ label, value, sub, highlight }) {
  return (
    <View style={s.miniStat}>
      <Text style={s.miniLabel}>{label}</Text>
      <Text style={[s.miniValue, highlight && { color: C.primary }]}>{value}</Text>
      {sub ? <Text style={s.miniSub}>{sub}</Text> : null}
    </View>
  );
}

function StatCard({ label, value, sub, icon, accent, green }) {
  return (
    <View style={[
      s.statCard,
      accent && s.statCardAccent,
      green  && s.statCardGreen,
    ]}>
      <Text style={{ fontSize: 22, marginBottom: 6 }}>{icon}</Text>
      <Text style={[
        s.statCardLabel,
        accent && { color: C.primary + "99" },
        green  && { color: C.accent  + "99" },
      ]}>{label}</Text>
      <Text style={[
        s.statCardValue,
        accent && { color: C.primary },
        green  && { color: C.accent  },
      ]}>{value}</Text>
      {sub ? <Text style={s.statCardSub}>{sub}</Text> : null}
    </View>
  );
}

function LoadingScreen() {
  return (
    <SafeAreaView style={[s.safe, { alignItems: "center", justifyContent: "center" }]}>
      <ActivityIndicator size="large" color={C.primary} />
      <Text style={{ color: C.textMuted, marginTop: 14, fontSize: 10, fontWeight: "800", letterSpacing: 3 }}>
        LOADING PORTFOLIO
      </Text>
    </SafeAreaView>
  );
}

// ════════════════════════════════════════════════════════════
//  STYLES
// ════════════════════════════════════════════════════════════
const s = StyleSheet.create({
  safe:        { flex: 1, backgroundColor: C.bg },
  listContent: { paddingBottom: 48 },

  // ── Hero
  heroWrap: {
    paddingHorizontal: 24,
    paddingTop: Platform.OS === "android" ? 50 : 14,
    paddingBottom: 20,
  },
  heroBadge: {
    backgroundColor: C.primaryGlow,
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: C.primary + "30",
  },
  heroBadgeText: {
    color: C.primary,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 3,
  },
  heroTitle: {
    fontSize: 36,
    fontWeight: "900",
    color: C.text,
    letterSpacing: -1.2,
    marginBottom: 4,
  },
  heroSub: {
    fontSize: 13,
    color: C.textSub,
    fontWeight: "600",
  },

  // ── Stats Row
  statsRow: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: C.surface,
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: C.border,
    ...Platform.select({
      ios:     { shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 8 },
    //   android: { elevation: 2 },
    }),
  },
  statCardAccent: {
    backgroundColor: C.primaryGlow,
    borderColor: C.primary + "30",
  },
  statCardGreen: {
    backgroundColor: C.accentGlow,
    borderColor: C.accent + "30",
  },
  statCardLabel: {
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1.5,
    color: C.textMuted,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  statCardValue: {
    fontSize: 16,
    fontWeight: "900",
    color: C.text,
    letterSpacing: -0.4,
  },
  statCardSub: { fontSize: 9, color: C.textMuted, marginTop: 1 },

  // ── Error
  errorBanner: {
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 14,
    backgroundColor: C.dangerGlow,
    borderRadius: 14,
    borderLeftWidth: 3,
    borderLeftColor: C.danger,
  },
  errorText: { color: C.danger, fontSize: 12, fontWeight: "800" },

  // ── Search
  searchRow: { paddingHorizontal: 20, marginBottom: 12 },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 16,
    paddingVertical: 13,
    gap: 10,
    ...Platform.select({
      ios:     { shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6 },
      android: { elevation: 2 },
    }),
  },
  searchIcon:  { fontSize: 15 },
  searchInput: { flex: 1, color: C.text, fontSize: 13, fontWeight: "600", padding: 0 },

  // ── Filter Pills
  filterRow: { flexDirection: "row", paddingHorizontal: 20, gap: 8, marginBottom: 16 },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 100,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
  },
  filterPillActive:     { backgroundColor: C.primary, borderColor: C.primary },
  filterPillText:       { fontSize: 11, fontWeight: "800", color: C.textSub },
  filterPillTextActive: { color: C.white },

  // ── Count
  countRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 12,
    gap: 12,
  },
  countLabel: { fontSize: 9, fontWeight: "900", letterSpacing: 3, color: C.textMuted },
  countLine:  { flex: 1, height: 1, backgroundColor: C.border },

  // ── Card
  card: {
    marginHorizontal: 20,
    marginBottom: 14,
    backgroundColor: C.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: C.border,
    flexDirection: "row",
    overflow: "hidden",
    ...Platform.select({
      ios:     { shadowColor: C.shadow, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12 },
      android: { elevation: 4 },
    }),
  },
  cardStrip: { width: 4, borderTopLeftRadius: 24, borderBottomLeftRadius: 24 },
  cardBody:  { flex: 1, padding: 16 },

  cardTopRow: { flexDirection: "row", alignItems: "flex-start" },
  cardIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: C.surfaceHigh,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: C.border,
  },
  cardName: { fontSize: 14, fontWeight: "900", color: C.text, letterSpacing: -0.2 },
  cardCity: { fontSize: 10, color: C.primary, fontWeight: "700", marginTop: 1 },
  cardDate: { fontSize: 10, color: C.textMuted, fontWeight: "700", marginTop: 2 },

  badge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 100,
    gap: 5,
    alignSelf: "flex-start",
  },
  badgeDot:  { width: 5, height: 5, borderRadius: 3 },
  badgeText: { fontSize: 9, fontWeight: "900", letterSpacing: 0.5, textTransform: "uppercase" },

  divider: { height: 1, backgroundColor: C.border, marginVertical: 12 },

  // Stats grid inside card
  statsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  miniStat:    { flex: 1, alignItems: "center" },
  miniLabel:   { fontSize: 8, fontWeight: "800", color: C.textMuted, letterSpacing: 1, textTransform: "uppercase", marginBottom: 3 },
  miniValue:   { fontSize: 13, fontWeight: "900", color: C.text },
  miniSub:     { fontSize: 9, color: C.textMuted, marginTop: 1 },
  statDivider: { width: 1, height: 30, backgroundColor: C.border },

  // Bottom row
  cardBottomRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  refPill: {
    backgroundColor: C.surfaceHigh,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    flex: 1,
    marginRight: 10,
    borderWidth: 1,
    borderColor: C.border,
  },
  refText: { fontSize: 9, color: C.textMuted, fontWeight: "700", letterSpacing: 0.5 },
  arrowBtn: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: C.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  arrowText: { color: C.white, fontSize: 15, fontWeight: "900" },

  // ── Empty
  emptyWrap: { alignItems: "center", paddingVertical: 60, paddingHorizontal: 40 },
  emptyIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  emptyTitle: { fontSize: 17, fontWeight: "900", color: C.textSub, letterSpacing: -0.3 },
  emptySub:   { fontSize: 12, color: C.textMuted, textAlign: "center", marginTop: 6, lineHeight: 18 },
});