import { NextResponse } from "next/server";
import { StatusCodes } from "http-status-codes";


import {apiBackendPost} from "@/lib/api-client";

export async function POST(request, response) {
 const reqBody = await request.json();
    const { email, password } = reqBody;

    // Step 1: Validate input
    if (!email || !password) {
      return NextResponse.json(
        { status: "fail", message: "Missing email or password" },
        { status: StatusCodes.BAD_REQUEST }
      );
    }

    // Call backend with centralized error handling
      return apiBackendPost("/auth/login", reqBody);
}
