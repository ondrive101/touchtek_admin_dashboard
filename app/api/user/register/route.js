import { NextResponse } from "next/server";
import { StatusCodes } from "http-status-codes";

import {apiBackendPost } from "@/lib/api-client";

export async function POST(request) {
  const reqBody = await request.json();
  const { name, email, password } = reqBody;

  // Validate fields
  if (!name || !email || !password) {
    return NextResponse.json(
      { message: "Missing required fields" },
      { status: StatusCodes.BAD_REQUEST }
    );
  }

  // Call backend with centralized error handling
  return apiBackendPost("/auth/register", reqBody);
}
