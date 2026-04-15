import client from "./client";

export const getCafes = async () => {
  try {
    const res = await client.get("/cafe");

    console.log("📦 Cafe API Response:", res.data);

    return res?.data?.data?.items || [];
  } catch (error) {
    console.log("❌ Cafe API Error:", error?.response?.data || error.message);
    throw error;
  }
};


export const getCafeById = async (id) => {
  try {
    const res = await client.get(`/cafe/${id}`);
    return res?.data?.data;
  } catch (error) {
    console.log("❌ Cafe Detail Error:", error);
    throw error;
  }
};