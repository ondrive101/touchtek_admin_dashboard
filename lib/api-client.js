// lib/api-helpers.js (NO "use server" needed)
import axios from "axios";
import { StatusCodes } from "http-status-codes";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const BACKEND_URL = process.env.BACKEND_API_URL;

const apiClient = axios.create({
  baseURL: BACKEND_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

const handleApiError = (error) => {
  if (error.response) {
    return NextResponse.json(
      error.response.data,
      { status: error.response.status }
    );
  }

  if (error.request) {
    return NextResponse.json(
      { message: "Backend service unavailable" },
      { status: StatusCodes.SERVICE_UNAVAILABLE }
    );
  }

  return NextResponse.json(
    { message: error.message || "Internal server error" },
    { status: StatusCodes.INTERNAL_SERVER_ERROR }
  );
};

export const apiBackendCall = async (
  method,
  endpoint,
  data = null,
  requiresAuth = false
) => {
  try {
    let headers = {};
    console.log('API Backend Call:', method, endpoint, 'Auth:', requiresAuth);

    if (requiresAuth) {
      console.log('Getting session...');
      const session = await getServerSession(authOptions);
      
      if (!session) {
        console.log('❌ No session found');
        return NextResponse.json(
          { message: "Unauthorized" },
          { status: StatusCodes.UNAUTHORIZED }
        );
      }

      console.log('✅ Session found:', session.user?.email);

      headers = {
        Authorization: `Bearer ${session.user.accessToken}`,
        "X-User-ID": session.user.id,
        "X-User-Role": session.user.role,
      };
    }

    const response = await apiClient({
      method,
      url: endpoint,
      data,
      headers,
    });

    return NextResponse.json(response.data, { status: response.status });
  } catch (error) {
    console.error('Backend call error:', error.message);
    return handleApiError(error);
  }
};

export const apiBackendGet = (endpoint, requiresAuth = false) =>
  apiBackendCall("GET", endpoint, null, requiresAuth);

export const apiBackendPost = (endpoint, data, requiresAuth = false) =>
  apiBackendCall("POST", endpoint, data, requiresAuth);

export const apiBackendPut = (endpoint, data, requiresAuth = false) =>
  apiBackendCall("PUT", endpoint, data, requiresAuth);

export const apiBackendDelete = (endpoint, requiresAuth = false) =>
  apiBackendCall("DELETE", endpoint, null, requiresAuth);
