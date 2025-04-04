"use server";
import { revalidatePath } from "next/cache";
import { api } from "@/config/axios.config";

//ERROR CODE:100
//ROUTE: /superadmin/controller/image
//FROM: /multi-level/inventory/stock/add-item
export async function createNewSku_Inventory(formData, session) {
    try {
        const payload = new FormData();
        for (const [key, value] of formData.entries()) {
          payload.append(key, value);
        }
        payload.append("route", "createNewSku");
        payload.append("folder", "inventory");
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

//ERROR CODE:101
//ROUTE: /superadmin/controller/main
//FROM: /multi-level/inventory/stock
export async function getProductList_Inventory(session) {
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
      const response = await api.post("/superadmin/controller/main", payload);
      revalidatePath("/inventory/stock");
    return response.data;
  } catch (error) {
    console.error("Error creating new SKU:", error);
    return { status: "fail", success: false, message: error.message || error.response.data.message || error.response.data.error || "Something went wrong! CODE:101" };
  }
}

//ERROR CODE:102
//ROUTE: /superadmin/controller/main
//FROM: /multi-level/inventory/stock
export async function deleteProduct_Inventory(id,session) {
  try {
    //remove image field from session
    const sessionNew = {
      user: (({ image, ...rest }) => rest)(session.user)
    };
    
    const payload = {
      route: "deleteProduct",
      id,
      session: sessionNew
    };
    
      console.log("Payload action:", payload);
      const response = await api.post("/superadmin/controller/main", payload);
      revalidatePath("/inventory/stock");
    return response.data;
  } catch (error) {
    console.error("Error deleting product:", error);
    return { status: "fail", success: false, message: error.message || error.response.data.message || error.response.data.error || "Something went wrong! CODE:102" };
  }
}

//ERROR CODE:103
//ROUTE: /superadmin/controller/main
//FROM: /employee
export async function createEmployee(formData,session) {
  try {
    const payload = new FormData();
    for (const [key, value] of formData.entries()) {
      payload.append(key, value);
    }
    payload.append("route", "createEmployee");
    payload.append("folder", "employee");
    payload.append("session", JSON.stringify(session));
  
    console.log("Payload action", payload);
    const response = await api.post("/superadmin/controller/image", payload, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    
    return response.data;
  } catch (error) {
    console.error("Error creating employee:", error);
    return { status: "fail", success: false, message: error.response.data.message || error.message || error.response.data.error || "Something went wrong! CODE:103" };
  }
}


//ERROR CODE:104
//ROUTE: /superadmin/controller/main
//FROM: /employee
export async function getEmployeeList(session) {
  try {
    //remove image field from session
    const sessionNew = {
      user: (({ image, ...rest }) => rest)(session.user)
    };
    
    const payload = {
      route: "getEmployeeList",
      session: sessionNew
    };
    
      console.log("Payload action:", payload);
      const response = await api.post("/superadmin/controller/main", payload);
      revalidatePath("/employee");
    return response.data;
  } catch (error) {
    console.error("Error getting employee list:", error);
    return { status: "fail", success: false, message: error.response.data.message || error.message || error.response.data.error || "Something went wrong! CODE:104" };
  }
}


//ERROR CODE:102
//ROUTE: /superadmin/controller/main
//FROM: /multi-level/inventory/stock
export async function deleteEmployee(id,session) {
  try {
    //remove image field from session
    const sessionNew = {
      user: (({ image, ...rest }) => rest)(session.user)
    };
    
    const payload = {
      route: "deleteEmployee",
      id,
      session: sessionNew
    };
    
      console.log("Payload action:", payload);
      const response = await api.post("/superadmin/controller/main", payload);
      revalidatePath("/employee");
    return response.data;
  } catch (error) {
    console.error("Error deleting employee:", error);
    return { status: "fail", success: false, message: error.message || error.response.data.message || error.response.data.error || "Something went wrong! CODE:102" };
  }
}

//ERROR CODE:105
//ROUTE: /superadmin/controller/main
//FROM: /employee
export async function addBulkEmployee(data,session) {
  try {
    //remove image field from session
    const sessionNew = {
      user: (({ image, ...rest }) => rest)(session.user)
    };
    
    const payload = {
      route: "addBulkEmployee",
      data,
      deletePrevious: true,
      session: sessionNew
    };
    
      console.log("Payload action:", payload);
      const response = await api.post("/superadmin/controller/main", payload);
      revalidatePath("/employee");
    return response.data;
  } catch (error) {
    console.error("Error adding bulk employee:", error);
    return { status: "fail", success: false, message: error.response.data.message || error.message || error.response.data.error || "Something went wrong! CODE:105" };
  }
}
