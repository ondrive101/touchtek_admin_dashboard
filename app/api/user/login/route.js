import { NextResponse } from "next/server";
import { StatusCodes } from "http-status-codes";
import dbConnect from "@/lib/mongoose";
import User from "@/lib/models/User";
import avatar3 from "@/public/images/avatar/avatar-6.jpg";
import { comparePassword } from "@/lib/utils/password";

export async function POST(request, response) {
  try {
    //connect database
    await dbConnect();

    let reqBody = await request.json();
    const { email, password } = reqBody;

    // Validate required fields
    if (!email || !password) {
      return NextResponse.json(
        { message: "Missing required fields" },
        { status: StatusCodes.BAD_REQUEST } // Use http-status-codes here
      );
    }

    const user = await User.findOne({ email });
    const isValidUser =
      user && (await comparePassword(password, user.password));

    //check user validity
    if (!isValidUser) {
      return NextResponse.json(
        { message: "Invalid credentials" },
        { status: StatusCodes.BAD_REQUEST }
      );
    }

    //check user status
    if (user.status === "inactive") {
      return NextResponse.json(
        { message: "Your account is inactive" },
        { status: StatusCodes.BAD_REQUEST }
      );
    }

    return NextResponse.json(
      {
        message: "okay",
       user: {
          id: user.userID,
          name: user.name,
          email: user.email,
          image:avatar3,
          role: user.role,
        },
      },
      { status: StatusCodes.OK } // Use http-status-codes here
    );
  } catch (e) {
    return NextResponse.json(
      { message: "Internal server error" },
      { status: StatusCodes.INTERNAL_SERVER_ERROR } // Use http-status-codes here
    );
  }
}
