"use server";
import { revalidatePath } from "next/cache";
import { api } from "@/config/axios.config";


//ERROR CODE:102
//ROUTE: /purchase/controller/main
//FROM: /orders
export async function getCustomerList(session) {
  try {
    //remove image field from session
    const sessionNew = {
      user: (({ image, ...rest }) => rest)(session.user)
    };
    
    const payload = {
      route: "getCustomerList",
      session: sessionNew
    };
    
      console.log("Payload action:", payload);
      const response = await api.post("/purchase/controller/main", payload);
      revalidatePath("/orders");
    return response.data;
  } catch (error) {
    console.error("Error fetching list:", error);
    return { status: "fail", success: false, message: error.response.data.message || error.message || error.response.data.error || "Something went wrong! CODE:102" };
  }
}

//ERROR CODE:103
//ROUTE: /purchase/controller/main
//FROM: /orders
export async function getProductList(session) {
  try {
    //remove image field from session
    const sessionNew = {
      user: (({ image, ...rest }) => rest)(session.user)
    };
      
      const payload = {
        route: "getProductList",
        session: sessionNew
      };
      
        console.log("Payload action:", payload);
        const response = await api.post("/purchase/controller/main", payload);
        revalidatePath("/orders");
      return response.data;
    } catch (error) {
      console.error("Error fetching list:", error);
      return { status: "fail", success: false, message: error.response.data.message || error.message || error.response.data.error || "Something went wrong! CODE:103" };
    }
  }










