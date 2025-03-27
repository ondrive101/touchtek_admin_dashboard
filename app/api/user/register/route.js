import { NextResponse } from "next/server";
import { StatusCodes } from "http-status-codes";

import { serverapi } from "@/config/axios.config";
import dbConnect from "@/lib/mongoose";
import User from "@/lib/models/User";
import Series from "@/lib/models/Series";
import { hashPassword } from "@/lib/utils/password";

export async function POST(request, response) {
  try {
    //connect database
    await dbConnect();

    let reqBody = await request.json();
    const { name, email, password } = reqBody;

    // Validate required fields
    if (!name || !email || !password) {
      return NextResponse.json(
        {
          status: "fail",
          message: "Missing required fields",
        },
        { status: StatusCodes.BAD_REQUEST } // Use http-status-codes here
      );
    }
    //Check Email Already Register
    const isEmailExist = await User.findOne({ email });
    if (isEmailExist) {
      return NextResponse.json(
        {
          status: "fail",
          message: "Email already exist",
        },
        { status: StatusCodes.BAD_REQUEST }
      );
    }

    const hashedPassword = await hashPassword(password);
    if (!hashedPassword) {
      return NextResponse.json(
        {
          status: "fail",
          message: "Failed to hash password",
        },
        { status: StatusCodes.BAD_REQUEST }
      );
    }
    reqBody.password = hashedPassword;
    
    const isFirstAccount = (await User.countDocuments()) === 0;
    reqBody.role = isFirstAccount ? "superadmin" : "user";

    if(!isFirstAccount) {
      
      return NextResponse.json(
        {
          status: "fail",
          message: "External registration is disabled",
        },
        { status: StatusCodes.BAD_REQUEST }
      );

    }

    const series = await Series.findOne();
    reqBody.userID = isFirstAccount ? 1000000 : series.userSeries + 1;
    reqBody.status = "active";

    if (isFirstAccount) {
      await Series.create({ userSeries: reqBody.userID });
    } else {
      await Series.updateOne({}, { $set: { userSeries: reqBody.userID } });
    }
    
    const user = await User.create(reqBody);


    return NextResponse.json(
      {
        status: "success",
        message: "User registered successfully",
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
