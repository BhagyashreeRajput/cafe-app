
import client from "./client";

/** Fetch the current user's investment list */
export const getMyInvestments = async () => {
  const response = await client.get("/investment/");
  const items =
    response.data?.data?.items || response.data?.data || [];
        console.log("call" ,items )

  return Array.isArray(items) ? items : [];
};

/** Fetch a single investment by ID */
export const getInvestmentById = async (id) => {
  const response = await client.get(`/investment/${id}`);
  return response.data?.data;
};

/** Submit a new investment (multipart – shares, UTR, proof) */
export const createInvestment = async ({ outletId, shares, utr, paidAt, paymentProof }) => {
  const form = new FormData();
  form.append("outletId", outletId);
  form.append("shares", shares);
  form.append("utr", utr);
  form.append("paidAt", new Date(paidAt).toISOString());
  form.append("paymentProof", paymentProof);

  const response = await client.post("/investment", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};