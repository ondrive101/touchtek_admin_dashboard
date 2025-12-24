import { NextResponse } from "next/server";
import { StatusCodes } from "http-status-codes";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { apiBackendGet } from "@/lib/api-client";
export async function GET(request, response) {
  const { type, id } = response.params;

  console.log("type and id", type, id);

   // DEBUG: Check session directly in API route
  const session = await getServerSession(authOptions);
  console.log("Session in API route:", session);
  console.log("User:", session?.user);

  if (type === "get-department-employees") {
    return apiBackendGet("/tasks/department-employees", true);
  }
   return NextResponse.json(
    { message: "Invalid type" },
    { status: StatusCodes.BAD_REQUEST }
  );
}
