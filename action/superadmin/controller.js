"use server";
import { revalidatePath } from "next/cache";
import { api } from "@/config/axios.config";

//ERROR CODE:100
//ROUTE: /inventory/stock/image
//FROM: /multi-level/inventory/stock/add-item
export async function createNewSku_Inventory(formData, session) {
    try {
        const payload = new FormData();
        for (const [key, value] of formData.entries()) {
          payload.append(key, value);
        }
        payload.append("route", "createNewSku");
        payload.append("session", JSON.stringify(session));
      
        console.log("Test response:", payload);
        const response = await api.post("/superadmin/controller/image", payload, {
          headers: { "Content-Type": "multipart/form-data" },
        });
    
    //   const response = await createNewSku_Inventory(formData,session);
      revalidatePath("/inventory/stock/add-item");
      return response.data;
    } catch (error) {
      console.error("Error creating new SKU:", error);
      return { status: "fail", success: false, message: error.message || error.response.data.message || error.response.data.error || "Something went wrong! CODE:100" };
    }
  }
