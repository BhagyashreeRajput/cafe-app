import client from "./client";

export const getKycStatus = async () => {
  try {
    const res = await client.get("/kyc/status");
    return res.data.data;
  } catch (err) {
    handleError(err);
  }
};

// ════════════════════════════════════════════════════════════
//  2. SUBMIT PAN
//  @param panNumber {string}  — e.g. "ABCDE1234F"
//  @param panImage  {object}  — RN file object { uri, name, type }
// ════════════════════════════════════════════════════════════
export const submitPan = async (panNumber, panImage) => {
  try {
    const form = new FormData();
    form.append("panNumber", panNumber.toUpperCase());
    form.append("front", {
      uri: panImage.uri,
      name: panImage.name || "pan.jpg",
      type: panImage.type || "image/jpeg",
    });

    const res = await client.post("/kyc/pan", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  } catch (err) {
    handleError(err);
  }
};
export const submitAadhaar = async (aadhaarNumber, frontImage, backImage) => {
  try {
    const form = new FormData();
    form.append("aadhaarNumber", aadhaarNumber);
    form.append("front", {
      uri: frontImage.uri,
      name: frontImage.name || "aadhaar_front.jpg",
      type: frontImage.type || "image/jpeg",
    });
    form.append("back", {
      uri: backImage.uri,
      name: backImage.name || "aadhaar_back.jpg",
      type: backImage.type || "image/jpeg",
    });

    const res = await client.post("/kyc/aadhaar", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  } catch (err) {
    handleError(err);
  }
};


export const submitBank = async (bankData, proofImage) => {
  try {
    const form = new FormData();
    form.append("accountNumber", bankData.accountNumber);
    form.append("ifscCode", bankData.ifscCode.toUpperCase());
    form.append("bankName", bankData.bankName);
    form.append("accountHolderName", bankData.accountHolderName);
    form.append("proofs", {
      uri: proofImage.uri,
      name: proofImage.name || "bank_proof.jpg",
      type: proofImage.type || "image/jpeg",
    });

    const res = await client.post("/kyc/bank", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  } catch (err) {
    handleError(err);
  }
};


export const submitAddress = async (address) => {
  try {
    const res = await client.post("/kyc/address", {
      street: address.street,
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
    });
    return res.data;
  } catch (err) {
    handleError(err);
  }
};


export const submitSelfie = async (selfieImage) => {
  try {
    const form = new FormData();
    form.append("image", {
      uri: selfieImage.uri,
      name: selfieImage.name || "selfie.jpg",
      type: selfieImage.type || "image/jpeg",
    });

    const res = await client.post("/kyc/selfie", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  } catch (err) {
    handleError(err);
  }
};

