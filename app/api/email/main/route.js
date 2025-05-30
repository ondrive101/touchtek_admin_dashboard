import { NextResponse, NextRequest } from "next/server";
import { StatusCodes } from "http-status-codes";
import dbConnect from "@/lib/mongoose";
import User from "@/lib/models/User";
import Product from "@/lib/models/Product";
import Supplier from "@/lib/models/Supplier";
import { hashPassword } from "@/lib/utils/password";
import { generatCode, decrypt, encrypt } from "@/lib/utils/required";
import Department from "@/lib/models/Department";
import Kanban from "@/lib/models/Kanban";
import Series from "@/lib/models/Series";
import mongoose from "mongoose";
import { mails } from "../data";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { nanoid } from "nanoid";
import streamifier from "streamifier";
import Sales from "@/lib/models/Sales";
import Customer from "@/lib/models/Customer";
import Employee from "@/lib/models/Employee";
import MailSetup from "@/lib/models/MailSetup";
import crypto from "crypto";
import { revalidatePath } from "next/cache";

// Session validation function
const validateSession = async (session) => {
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
      matchedTeam = team;
      break;
    }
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

  const sessionValidation = await validateSession(reqBody.session);

  // Check session validation
  if (!sessionValidation.valid) {
    return NextResponse.json(
      { status: "fail", message: sessionValidation.message },
      { status: StatusCodes.UNAUTHORIZED }
    );
  }
  const user = sessionValidation.user;

  // --get mails
  if (reqBody.route === "getMails") {
    try {
      return NextResponse.json({
        status: "success",
        message: "return successfully",
        data: mails,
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

  // --get mail setup
  if (reqBody.route === "getMailSetup") {
    try {
      const mailSetup = await MailSetup.findOne({
        employeeCode: user.employeeCode,
      }).select("status");

      return NextResponse.json({
        status: "success",
        message: "return successfully",
        data: {
          isMailSetup: mailSetup ? true : false,
          status: mailSetup?.status || "not setup",
        },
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

  // --save mail setup
  if (reqBody.route === "createMailSetup") {
    try {
      const { email, password } = reqBody.data;
      // step 1 validate fields
      if (!email || !password) {
        return NextResponse.json(
          {
            status: "fail",
            message: "All fields are required",
          },
          { status: StatusCodes.BAD_REQUEST }
        );
      }
      const encryptedPassword = encrypt(password);

      const mailSetup = await MailSetup.findOne({
        employeeCode: user.employeeCode,
      });

      if (mailSetup) {
        return NextResponse.json(
          {
            status: "fail",
            message: "Mail setup already exists",
          },
          { status: StatusCodes.BAD_REQUEST }
        );
      }

      const response = await MailSetup.create({
        name: user.name,
        employeeCode: user.employeeCode,
        username: email,
        password: encryptedPassword,
        status: "active",
      });

      return NextResponse.json({
        status: "success",
        message: "return successfully",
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
