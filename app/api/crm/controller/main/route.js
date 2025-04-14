import { NextResponse, NextRequest } from "next/server";
import { StatusCodes } from "http-status-codes";
import dbConnect from "@/lib/mongoose";
import User from "@/lib/models/User";
import Product from "@/lib/models/Product";
import { hashPassword } from "@/lib/utils/password";
import { generatCode } from "@/lib/utils/required";
import Department from "@/lib/models/Department";
import Series from "@/lib/models/Series";
import PurchaseOrders from "@/lib/models/PurchaseOrders";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { nanoid } from "nanoid";
import streamifier from "streamifier";
import Sales from "@/lib/models/Sales";
import Customer from "@/lib/models/Customer";
import Employee from "@/lib/models/Employee";
import {
  processPurchaseOrders,
  processSalesOrders,
  processReturnOrders,
} from "@/app/utils/stockUtils";
import { revalidatePath } from "next/cache";

// Session validation function
const validateSession = async (session, role) => {
  console.log("Validating session...");
  if (!session || !session.user || !session.user.id) {
    console.log("Invalid session");
    return {
      valid: false,
      stage: "sv1",
      message: "Unauthorized, please login",
    };
  }

  // Step 2: Find user inside department designations
  const department = await Department.findOne({
    "teams.attachedEmployees.email": session.user.email,
  });
  if (!department) {
    return {
      valid: false,
      stage: "sv1",
      message: "Unauthorized, please login",
    };
  }

  // Step 3: Extract the matching employee
  let matchedEmployee = null;
  let matchedTeam = null;

  for (const team of department.teams) {
    const employee = team.attachedEmployees.find(
      (emp) => emp.email === session.user.email
    );
    if (employee) {
      matchedEmployee = employee;
      matchedTeam = team.title;
      break;
    }
  }

  if (department.name !== role) {
    console.log("Role mismatch");
    return {
      valid: false,
      stage: "sv3",
      message: "Unauthorized, please login",
    };
  }

  console.log("Session validated successfully");
  return {
    valid: true,
    user: {
      ...matchedEmployee,
      team: matchedTeam,
      department: { name: department.name, code: department.code },
    },
  };
};

export async function POST(request) {
  await dbConnect();

  let reqBody = await request.json();

  if (!reqBody.session) {
    return NextResponse.json(
      {
        status: "fail",
        message: "Unauthorized, please login",
      },
      { status: StatusCodes.UNAUTHORIZED }
    );
  }

  const sessionValidation = await validateSession(reqBody.session, "crm");

  // Check session validation
  if (!sessionValidation.valid) {
    console.log("Invalid session", sessionValidation);
    return NextResponse.json(
      { status: "fail", message: sessionValidation.message },
      { status: StatusCodes.UNAUTHORIZED }
    );
  }
  const user = sessionValidation.user;

  // --multi-level--inventory--stock
  if (reqBody.route === "getProductList") {
    console.log("Fetching product list...");
    try {
      const List = await Product.find({}).sort({
        createdAt: -1,
      });

      console.log("Product list fetched successfully:", List.length);

      // Use Promise.all to await all asynchronous operations inside map
      const list = await Promise.all(
        List.map(async (product) => {
          // Initialize main and returns objects to track stock and return data
          const main = {
            quantity: 0,
            amount: 0,
            rate: 0,
            orders: [],
          };

          const returns = {
            quantity: 0,
            amount: 0,
            rate: 0,
            orders: [],
          };

          // Query Purchase Orders
          const purchaseOrders = await PurchaseOrders.find({
            "items.itemCode": product.productCode,
            status: "received",
          });

          // Query Sales Orders
          const salesOrders = await Sales.find({
            "initial.data.items.productCode": product.productCode,
          });

          // Use utils to process orders
          processPurchaseOrders(purchaseOrders, product, main);
          processSalesOrders(salesOrders, product, main);
          processReturnOrders(salesOrders, product, main, returns);

          // Return the final structured object for the product
          return {
            ...product._doc,
            main, // Include main stock details
            returns, // Include return details
          };
        })
      );

      console.log("Product list processed successfully:", list.length);

      return NextResponse.json({
        status: "success",
        message: "return successfully",
        data: list,
      });
    } catch (e) {
      return NextResponse.json(
        {
          status: "fail",
          message: e.message || "An error occurred...",
        },
        { status: StatusCodes.BAD_REQUEST }
      );
    }
  }
 
  // --multi-level--customer
  if (reqBody.route === "getCustomerList") {
    console.log("Fetching customers list...");
    try {
      const List = await Customer.find({}).sort({
        createdAt: -1,
      });

      console.log("Customers list fetched successfully:", List.length);

      // Use Promise.all to await all asynchronous operations inside map
      const list = await Promise.all(
        List.map(async (customer) => {
          // Return the final structured object for the product
          return {
            ...customer._doc,
          };
        })
      );

      console.log("Customer list processed successfully:", list.length);

      return NextResponse.json({
        status: "success",
        message: "return successfully",
        data: list,
      });
    } catch (e) {
      return NextResponse.json(
        {
          status: "fail",
          message: e.message || "An error occurred...",
        },
        { status: StatusCodes.BAD_REQUEST }
      );
    }
  }
 

  // If no route is matched
  return NextResponse.json(
    {
      status: "fail",
      message: "Invalid route",
    },
    { status: StatusCodes.INTERNAL_SERVER_ERROR }
  );
}
