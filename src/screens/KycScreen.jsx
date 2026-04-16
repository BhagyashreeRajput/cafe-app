import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Image,
  Alert,
  SafeAreaView,
  StatusBar,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import {
  getKycStatus,
  submitPan,
  submitAadhaar,
  submitBank,
  submitAddress,
  submitSelfie,
} from "../api/kycApi";

const C = {
  bg: "#FAF6F1",
  card: "#FFFFFF",
  cardBorder: "#E8DDD5",
  primary: "#E67E22",
  primaryLight: "#F0A050",
  accent: "#302222",
  danger: "#C0392B",
  warn: "#E67E22",
  text: "#302222",
  textSub: "#666666",
  textMuted: "#999999",
  inputBg: "#F5EFE8",
  inputBorder: "#DDD0C5",
  success: "#27AE60",
  btnDark: "#333333",
};

const STEPS = [
  { id: 1, label: "PAN", icon: "🪪" },
  { id: 2, label: "Aadhaar", icon: "📋" },
  { id: 3, label: "Bank", icon: "🏦" },
  { id: 4, label: "Address", icon: "📍" },
  { id: 5, label: "Selfie", icon: "🤳" },
];

const pickImage = async (useCamera = false) => {
  let result;
  if (useCamera) {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Camera access is required.");
      return null;
    }
    result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
  } else {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "Gallery access is required.");
      return null;
    }
    result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
  }
  if (!result.canceled && result.assets?.[0]) {
    const asset = result.assets[0];
    return {
      uri: asset.uri,
      name: asset.fileName || `image_${Date.now()}.jpg`,
      type: asset.mimeType || "image/jpeg",
    };
  }
  return null;
};

export default function KycScreen({ navigation }) {
  const [view, setView] = useState("loading");
  const [kycData, setKycData] = useState(null);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [files, setFiles] = useState({
    pan: null,
    aadhaarFront: null,
    aadhaarBack: null,
    bankProof: null,
    selfie: null,
  });

  const [form, setForm] = useState({
    panNumber: "",
    aadhaarNumber: "",
    accountNumber: "",
    reAccountNumber: "",
    ifscCode: "",
    bankName: "",
    accountHolderName: "",
    street: "",
    city: "",
    state: "",
    postalCode: "",
  });

  useEffect(() => {
    fetchStatus();
  }, []);

  const fetchStatus = async () => {
    try {
      const data = await getKycStatus();
      setKycData(data);
    } catch (_) {
      setKycData(null);
    }
    setView("status");
  };

  const nextStep = (n) => {
    setError("");
    setStep(n);
  };

  // Fixed: reads status from both axios-style (err.response.status) and plain errors (err.status)
  const handleError = (err, fallbackStep) => {
    const msg =
      err?.response?.data?.message ||
      err?.response?.data?.error ||
      err?.message ||
      "Something went wrong.";
    const status = err?.response?.status ?? err?.status ?? 0;

    if (status === 0 || status === 500 || msg.toLowerCase().includes("already")) {
      nextStep(fallbackStep);
    } else {
      setError(msg);
    }
  };

  // ── SUBMIT HANDLERS ──
  const handlePan = async () => {
    if (!form.panNumber || form.panNumber.length < 10)
      return setError("Valid PAN number required");
    if (!files.pan) return setError("Please upload PAN photo");
    setLoading(true);
    try {
      await submitPan(form.panNumber, files.pan);
      nextStep(2);
    } catch (err) {
      handleError(err, 2);
    } finally {
      setLoading(false);
    }
  };

  const handleAadhaar = async () => {
    if (!form.aadhaarNumber || form.aadhaarNumber.length < 12)
      return setError("Valid 12-digit Aadhaar required");
    if (!files.aadhaarFront || !files.aadhaarBack)
      return setError("Upload both sides of Aadhaar");
    setLoading(true);
    try {
      await submitAadhaar(form.aadhaarNumber, files.aadhaarFront, files.aadhaarBack);
      nextStep(3);
    } catch (err) {
      handleError(err, 3);
    } finally {
      setLoading(false);
    }
  };

  const handleBank = async () => {
    if (form.accountNumber !== form.reAccountNumber)
      return setError("Account numbers do not match");
    if (!form.accountNumber || !form.ifscCode || !form.bankName || !form.accountHolderName)
      return setError("Fill all bank details");
    if (!files.bankProof) return setError("Upload bank proof (passbook/cheque)");
    setLoading(true);
    try {
      await submitBank(form, files.bankProof);
      nextStep(4);
    } catch (err) {
      handleError(err, 4);
    } finally {
      setLoading(false);
    }
  };

  const handleAddress = async () => {
    if (!form.street || !form.city || !form.state || !form.postalCode)
      return setError("Fill all address fields");
    setLoading(true);
    try {
      await submitAddress(form);
      nextStep(5);
    } catch (err) {
      handleError(err, 5);
    } finally {
      setLoading(false);
    }
  };

  const handleSelfie = async () => {
    if (!files.selfie) return setError("Please capture your selfie");
    setLoading(true);
    try {
      await submitSelfie(files.selfie);
      await fetchStatus();
      setView("status");
    } catch (err) {
      const status = err?.response?.status ?? err?.status ?? 0;
      if (!status || status === 500) {
        await fetchStatus();
        setView("status");
      } else {
        setError(err?.response?.data?.message || err?.message || "Selfie upload failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  const pickFile = async (key, useCamera = false) => {
    const img = await pickImage(useCamera);
    if (img) setFiles((prev) => ({ ...prev, [key]: img }));
  };

  if (view === "loading") return <LoadingView />;
  if (view === "status")
    return (
      <KycStatusView
        kyc={kycData}
        onApply={() => { setView("form"); setStep(1); setError(""); }}
        onBack={() => navigation?.goBack()}
      />
    );

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity onPress={() => setView("status")} style={s.backBtn}>
            <Text style={s.backBtnText}>←</Text>
          </TouchableOpacity>
          <Text style={s.headerTitle}>KYC Verification</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Stepper */}
        <View style={s.stepperWrap}>
          {STEPS.map((st, idx) => {
            const done = step > st.id;
            const active = step === st.id;
            return (
              <React.Fragment key={st.id}>
                <View style={s.stepItem}>
                  <View style={[s.stepCircle, done && s.stepDone, active && s.stepActive]}>
                    <Text style={[s.stepIcon, (done || active) && { fontSize: 14 }]}>
                      {done ? "✓" : st.icon}
                    </Text>
                  </View>
                  <Text style={[s.stepLabel, active && { color: C.primary }, done && { color: C.success }]}>
                    {st.label}
                  </Text>
                </View>
                {idx < STEPS.length - 1 && (
                  <View style={[s.stepLine, done && s.stepLineDone]} />
                )}
              </React.Fragment>
            );
          })}
        </View>

        {/* Step Card */}
        <View style={s.card}>
          <View style={s.stepHeader}>
            <View style={s.stepNumBadge}>
              <Text style={s.stepNumText}>Step {step}/5</Text>
            </View>
            <Text style={s.stepTitle}>{getStepTitle(step)}</Text>
          </View>

          {error ? (
            <View style={s.errorBox}>
              <Text style={s.errorText}>⚠ {error}</Text>
            </View>
          ) : null}

          {/* STEP 1: PAN */}
          {step === 1 && (
            <View style={s.formWrap}>
              <StyledInput
                placeholder="PAN Number (e.g. ABCDE1234F)"
                value={form.panNumber}
                onChangeText={(t) => setForm({ ...form, panNumber: t.toUpperCase() })}
                maxLength={10}
                autoCapitalize="characters"
              />
              <ImageUploadBox
                label="PAN Card Photo"
                file={files.pan}
                onGallery={() => pickFile("pan")}
                onCamera={() => pickFile("pan", true)}
              />
              <PrimaryBtn title="Continue" onPress={handlePan} loading={loading} />
            </View>
          )}

          {/* STEP 2: AADHAAR */}
          {step === 2 && (
            <View style={s.formWrap}>
              <StyledInput
                placeholder="Aadhaar Number (12 digits)"
                value={form.aadhaarNumber}
                onChangeText={(t) => setForm({ ...form, aadhaarNumber: t })}
                keyboardType="numeric"
                maxLength={12}
              />
              <View style={s.row}>
                <ImageUploadBox
                  label="Front Side"
                  file={files.aadhaarFront}
                  onGallery={() => pickFile("aadhaarFront")}
                  onCamera={() => pickFile("aadhaarFront", true)}
                  compact
                />
                <View style={{ width: 12 }} />
                <ImageUploadBox
                  label="Back Side"
                  file={files.aadhaarBack}
                  onGallery={() => pickFile("aadhaarBack")}
                  onCamera={() => pickFile("aadhaarBack", true)}
                  compact
                />
              </View>
              <PrimaryBtn title="Continue" onPress={handleAadhaar} loading={loading} />
            </View>
          )}

          {/* STEP 3: BANK */}
          {step === 3 && (
            <View style={s.formWrap}>
              <StyledInput
                placeholder="Account Holder Name"
                value={form.accountHolderName}
                onChangeText={(t) => setForm({ ...form, accountHolderName: t })}
              />
              <StyledInput
                placeholder="Bank Name"
                value={form.bankName}
                onChangeText={(t) => setForm({ ...form, bankName: t })}
              />
              <StyledInput
                placeholder="Account Number"
                value={form.accountNumber}
                onChangeText={(t) => setForm({ ...form, accountNumber: t })}
                secureTextEntry
                keyboardType="numeric"
              />
              <StyledInput
                placeholder="Re-enter Account Number"
                value={form.reAccountNumber}
                onChangeText={(t) => setForm({ ...form, reAccountNumber: t })}
                keyboardType="numeric"
              />
              <StyledInput
                placeholder="IFSC Code"
                value={form.ifscCode}
                onChangeText={(t) => setForm({ ...form, ifscCode: t.toUpperCase() })}
                autoCapitalize="characters"
              />
              <ImageUploadBox
                label="Passbook / Cheque"
                file={files.bankProof}
                onGallery={() => pickFile("bankProof")}
                onCamera={() => pickFile("bankProof", true)}
              />
              <PrimaryBtn title="Continue" onPress={handleBank} loading={loading} />
            </View>
          )}

          {/* STEP 4: ADDRESS */}
          {step === 4 && (
            <View style={s.formWrap}>
              <StyledInput
                placeholder="Street / Area"
                value={form.street}
                onChangeText={(t) => setForm({ ...form, street: t })}
              />
              <View style={s.row}>
                <View style={{ flex: 1 }}>
                  <StyledInput
                    placeholder="City"
                    value={form.city}
                    onChangeText={(t) => setForm({ ...form, city: t })}
                  />
                </View>
                <View style={{ width: 12 }} />
                <View style={{ flex: 1 }}>
                  <StyledInput
                    placeholder="Pincode"
                    value={form.postalCode}
                    onChangeText={(t) => setForm({ ...form, postalCode: t })}
                    keyboardType="numeric"
                    maxLength={6}
                  />
                </View>
              </View>
              <StyledInput
                placeholder="State"
                value={form.state}
                onChangeText={(t) => setForm({ ...form, state: t })}
              />
              <PrimaryBtn title="Continue" onPress={handleAddress} loading={loading} />
            </View>
          )}

          {/* STEP 5: SELFIE */}
          {step === 5 && (
            <View style={s.formWrap}>
              <View style={s.selfieWrap}>
                {files.selfie ? (
                  <Image source={{ uri: files.selfie.uri }} style={s.selfiePreview} />
                ) : (
                  <View style={s.selfiePlaceholder}>
                    <Text style={{ fontSize: 48 }}>🤳</Text>
                    <Text style={s.selfieHint}>Take a clear selfie</Text>
                  </View>
                )}
              </View>
              <View style={s.row}>
                <TouchableOpacity style={[s.imgBtn, { flex: 1 }]} onPress={() => pickFile("selfie")}>
                  <Text style={s.imgBtnText}>📁 Gallery</Text>
                </TouchableOpacity>
                <View style={{ width: 12 }} />
                <TouchableOpacity
                  style={[s.imgBtn, s.imgBtnAccent, { flex: 1 }]}
                  onPress={() => pickFile("selfie", true)}
                >
                  <Text style={[s.imgBtnText, { color: C.card }]}>📷 Camera</Text>
                </TouchableOpacity>
              </View>
              <PrimaryBtn title="Submit KYC" onPress={handleSelfie} loading={loading} accent />
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ════════════════════════════════════════════════════════════
//  KYC STATUS VIEW
// ════════════════════════════════════════════════════════════
function KycStatusView({ kyc, onApply, onBack }) {
  const STATUS_MAP = {
    Verified: { emoji: "✅", label: "Verified", color: C.success, bg: "#27AE6015" },
    Pending:  { emoji: "⏳", label: "Pending Review", color: C.warn, bg: "#E67E2215" },
    Rejected: { emoji: "❌", label: "Rejected", color: C.danger, bg: "#C0392B15" },
  };

  const cfg = STATUS_MAP[kyc?.status] || STATUS_MAP.Pending;

  const steps = [
    { key: "pan",     label: "PAN Card" },
    { key: "aadhaar", label: "Aadhaar" },
    { key: "bank",    label: "Bank Account" },
    { key: "selfie",  label: "Selfie" },
  ];

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={s.header}>
          <TouchableOpacity onPress={onBack} style={s.backBtn}>
            <Text style={s.backBtnText}>←</Text>
          </TouchableOpacity>
          <Text style={s.headerTitle}>KYC Status</Text>
          <View style={{ width: 40 }} />
        </View>

        {kyc ? (
          <>
            <View style={[s.statusHero, { backgroundColor: cfg.bg }]}>
              <Text style={{ fontSize: 56 }}>{cfg.emoji}</Text>
              <Text style={[s.statusLabel, { color: cfg.color }]}>{cfg.label}</Text>
              {kyc.remarks ? (
                <Text style={s.statusRemark}>Reason: {kyc.remarks}</Text>
              ) : null}
            </View>

            <View style={s.card}>
              <Text style={s.sectionTitle}>Verification Steps</Text>
              {steps.map((st) => {
                const done = kyc.steps?.[st.key]?.status === "Verified";
                return (
                  <View
                    key={st.key}
                    style={[s.statusStepRow, done ? s.statusStepDone : s.statusStepPending]}
                  >
                    <Text style={{ fontSize: 18 }}>{done ? "✅" : "⏳"}</Text>
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={s.statusStepLabel}>{st.label}</Text>
                      <Text style={[s.statusStepSub, { color: done ? C.success : C.warn }]}>
                        {kyc.steps?.[st.key]?.status || "Not Submitted"}
                      </Text>
                    </View>
                    {!done && (
                      <TouchableOpacity onPress={onApply} style={s.miniBtn}>
                        <Text style={s.miniBtnText}>Verify</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                );
              })}
            </View>

            {kyc.status !== "Verified" && (
              <TouchableOpacity style={[s.primaryBtn, { margin: 20 }]} onPress={onApply}>
                <Text style={s.primaryBtnText}>Update Documents</Text>
              </TouchableOpacity>
            )}
          </>
        ) : (
          <View style={s.emptyState}>
            <Text style={{ fontSize: 64, marginBottom: 16 }}>🔐</Text>
            <Text style={s.emptyTitle}>KYC Not Started</Text>
            <Text style={s.emptyText}>Complete KYC to unlock all features</Text>
            <TouchableOpacity style={[s.primaryBtn, { marginTop: 24, width: "100%" }]} onPress={onApply}>
              <Text style={s.primaryBtnText}>Start KYC</Text>
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity style={[s.ghostBtn, { margin: 20, marginTop: 0 }]} onPress={onBack}>
          <Text style={s.ghostBtnText}>← Back to Dashboard</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

// ════════════════════════════════════════════════════════════
//  REUSABLE COMPONENTS
// ════════════════════════════════════════════════════════════
function LoadingView() {
  return (
    <SafeAreaView style={[s.safe, s.center]}>
      <ActivityIndicator size="large" color={C.primary} />
      <Text style={[s.textSub, { marginTop: 12 }]}>Fetching KYC Status...</Text>
    </SafeAreaView>
  );
}

function StyledInput({ placeholder, value, onChangeText, ...props }) {
  return (
    <TextInput
      style={s.input}
      placeholder={placeholder}
      placeholderTextColor={C.textMuted}
      value={value}
      onChangeText={onChangeText}
      {...props}
    />
  );
}

function ImageUploadBox({ label, file, onGallery, onCamera, compact }) {
  return (
    <View style={[s.uploadBox, compact && s.uploadBoxCompact]}>
      {file ? (
        <Image source={{ uri: file.uri }} style={s.uploadPreview} />
      ) : (
        <Text style={s.uploadIcon}>📄</Text>
      )}
      <Text style={s.uploadLabel}>{file ? "✅ " + file.name?.substring(0, 16) : label}</Text>
      <View style={s.uploadBtns}>
        <TouchableOpacity style={s.uploadBtn} onPress={onGallery}>
          <Text style={s.uploadBtnText}>Gallery</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[s.uploadBtn, s.uploadBtnCam]} onPress={onCamera}>
          <Text style={s.uploadBtnText}>Camera</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function PrimaryBtn({ title, onPress, loading, accent }) {
  return (
    <TouchableOpacity
      style={[s.primaryBtn, accent && s.accentBtn]}
      onPress={onPress}
      disabled={loading}
      activeOpacity={0.85}
    >
      {loading ? (
        <ActivityIndicator color={C.card} />
      ) : (
        <Text style={s.primaryBtnText}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const getStepTitle = (step) => ({
  1: "PAN Verification",
  2: "Aadhaar Verification",
  3: "Bank Account Link",
  4: "Address Details",
  5: "Selfie Verification",
}[step]);

// ════════════════════════════════════════════════════════════
//  STYLES
// ════════════════════════════════════════════════════════════
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 40 },
  center: { alignItems: "center", justifyContent: "center" },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: Platform.OS === "android" ? 46 : 8,
    paddingBottom: 16,
  },
  headerTitle: {
    color: C.text,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: C.card,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  backBtnText: { color: C.text, fontSize: 18 },

  stepperWrap: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  stepItem: { alignItems: "center", gap: 4 },
  stepCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: C.card,
    borderWidth: 1.5,
    borderColor: C.cardBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  stepActive: { borderColor: C.primary, backgroundColor: "#E67E2220" },
  stepDone: { borderColor: C.success, backgroundColor: C.success },
  stepIcon: { fontSize: 16 },
  stepLabel: {
    color: C.textMuted,
    fontSize: 9,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  stepLine: { flex: 1, height: 2, backgroundColor: C.cardBorder, marginBottom: 14 },
  stepLineDone: { backgroundColor: C.success },

  card: {
    backgroundColor: C.card,
    borderRadius: 28,
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: C.cardBorder,
    shadowColor: "#302222",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  stepHeader: { marginBottom: 20 },
  stepNumBadge: {
    backgroundColor: "#E67E2220",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  stepNumText: { color: C.primary, fontSize: 11, fontWeight: "800" },
  stepTitle: { color: C.text, fontSize: 22, fontWeight: "900", letterSpacing: -0.5 },

  formWrap: { gap: 12 },
  input: {
    backgroundColor: C.inputBg,
    borderWidth: 1,
    borderColor: C.inputBorder,
    borderRadius: 14,
    padding: 16,
    color: C.text,
    fontSize: 15,
    fontWeight: "600",
  },
  row: { flexDirection: "row", alignItems: "flex-start" },

  uploadBox: {
    backgroundColor: C.inputBg,
    borderWidth: 1.5,
    borderColor: C.inputBorder,
    borderStyle: "dashed",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  uploadBoxCompact: { minHeight: 120 },
  uploadPreview: { width: 60, height: 60, borderRadius: 10, marginBottom: 4 },
  uploadIcon: { fontSize: 32 },
  uploadLabel: { color: C.textSub, fontSize: 11, fontWeight: "700", textAlign: "center" },
  uploadBtns: { flexDirection: "row", gap: 8, marginTop: 4 },
  uploadBtn: {
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.inputBorder,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  uploadBtnCam: { borderColor: C.primary },
  uploadBtnText: { color: C.text, fontSize: 10, fontWeight: "700" },

  primaryBtn: {
    backgroundColor: C.primary,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 4,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  primaryBtnText: { color: C.card, fontSize: 15, fontWeight: "900", letterSpacing: 0.5 },
  accentBtn: { backgroundColor: C.btnDark },
  ghostBtn: {
    borderWidth: 1,
    borderColor: C.cardBorder,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center",
  },
  ghostBtnText: { color: C.textSub, fontSize: 14, fontWeight: "700" },

  errorBox: {
    backgroundColor: "#C0392B15",
    borderWidth: 1,
    borderColor: "#C0392B40",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  errorText: { color: C.danger, fontSize: 13, fontWeight: "700" },

  selfieWrap: { alignItems: "center", marginBottom: 12 },
  selfiePreview: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 3,
    borderColor: C.primary,
  },
  selfiePlaceholder: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: C.inputBg,
    borderWidth: 2,
    borderColor: C.inputBorder,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  selfieHint: { color: C.textMuted, fontSize: 11, fontWeight: "700" },
  imgBtn: {
    backgroundColor: C.inputBg,
    borderWidth: 1,
    borderColor: C.inputBorder,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
  imgBtnAccent: { backgroundColor: C.btnDark, borderColor: C.btnDark },
  imgBtnText: { color: C.text, fontSize: 13, fontWeight: "800" },

  statusHero: {
    margin: 16,
    borderRadius: 24,
    padding: 28,
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  statusLabel: { fontSize: 24, fontWeight: "900", letterSpacing: -0.5 },
  statusRemark: { color: C.textSub, fontSize: 12, textAlign: "center", marginTop: 4 },
  sectionTitle: { color: C.text, fontSize: 16, fontWeight: "800", marginBottom: 16 },
  statusStepRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
    marginBottom: 10,
    borderWidth: 1,
  },
  statusStepDone: { backgroundColor: "#27AE6010", borderColor: "#27AE6030" },
  statusStepPending: { backgroundColor: "#E67E2210", borderColor: "#E67E2230" },
  statusStepLabel: { color: C.text, fontSize: 14, fontWeight: "700" },
  statusStepSub: { fontSize: 11, fontWeight: "600", marginTop: 2 },
  miniBtn: {
    backgroundColor: C.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  miniBtnText: { color: C.card, fontSize: 11, fontWeight: "800" },

  emptyState: {
    margin: 20,
    padding: 32,
    backgroundColor: C.card,
    borderRadius: 28,
    alignItems: "center",
    borderWidth: 1,
    borderColor: C.cardBorder,
  },
  emptyTitle: { color: C.text, fontSize: 22, fontWeight: "900", marginBottom: 8 },
  emptyText: { color: C.textSub, fontSize: 14, textAlign: "center" },
  textSub: { color: C.textSub, fontSize: 14 },
});