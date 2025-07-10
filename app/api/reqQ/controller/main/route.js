import { NextResponse, NextRequest } from "next/server";
import { StatusCodes } from "http-status-codes";
import dbConnect from "@/lib/mongoose";
import dayjs from "dayjs";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
dayjs.extend(isSameOrBefore);
import User from "@/lib/models/User";
import Product from "@/lib/models/Product";
import Supplier from "@/lib/models/Supplier";
import { hashPassword } from "@/lib/utils/password";
import { generatCode } from "@/lib/utils/required";
import Department from "@/lib/models/Department";
import Series from "@/lib/models/Series";
import Purchase from "@/lib/models/Purchase";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { nanoid } from "nanoid";
import streamifier from "streamifier";
import Sales from "@/lib/models/Sales";
import Customer from "@/lib/models/Customer";
import Employee from "@/lib/models/Employee";
import Task from "@/lib/models/Task";
import {
  processPurchaseOrders,
  processSalesOrders,
  processReturnOrders,
} from "@/app/utils/stockUtils";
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
    console.log("Invalid session", sessionValidation);
    return NextResponse.json(
      { status: "fail", message: sessionValidation.message },
      { status: StatusCodes.UNAUTHORIZED }
    );
  }
  const user = sessionValidation.user;

  if (reqBody.route === "getEmployeeList") {
    try {
      const List = await Employee.find({}).sort({
        // createdAt: -1,
      });

      return NextResponse.json({
        status: "success",
        message: "return successfully",
        data: List,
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

  if (reqBody.route === "getNotificationMessages") {
    try {
      const employeeList = await Employee.find({}).sort({});

      const today = dayjs().startOf("day");

      // calculation birthday notifications
      const BirthdayEmployee = (daysAhead = 5) => {
        const today = dayjs().startOf("day");
        const endDate = today.add(daysAhead, "day");

        return (
          employeeList?.filter((employee) => {
            const dob = dayjs(employee.dateOfBirth);
            let birthdayThisYear = dayjs(
              `${today.year()}-${dob.format("MM-DD")}`
            );
            if (dob.format("MM-DD") === "02-29" && !dayjs().isLeapYear()) {
              birthdayThisYear = dayjs(`${today.year()}-03-01`);
            }

            return (
              birthdayThisYear.isSame(today, "day") ||
              (birthdayThisYear.isAfter(today, "day") &&
                birthdayThisYear.isSameOrBefore(endDate, "day"))
            );
          }) || []
        );
      };
      const birthdayWishes = BirthdayEmployee(30).map((emp) => {
        const dob = dayjs(emp.dateOfBirth);
        let birthdayThisYear = dayjs(`${today.year()}-${dob.format("MM-DD")}`);
        if (
          dob.format("MM-DD") === "02-29" &&
          !dayjs(`${today.year()}-02-29`).isValid()
        ) {
          birthdayThisYear = dayjs(`${today.year()}-03-01`);
        }

        const daysLeft = birthdayThisYear.diff(today, "day");

        return {
          channel: "birthdays",
          avatar:
            "https://storage.googleapis.com/a1aa/image/f3c9338b-28a9-4910-f132-57b0bcbd2caa.jpg",
          username: emp.name,
          level: 21,
          time: dayjs().format("YYYY-MM-DD HH:mm:ss"),
          message: `🎉 Upcoming Birthday for @${emp.name} in ${daysLeft} day(s)! 🎂`,
        };
      });

      
      // Only include projects where user is creator or member
      let tasks = await Task.find({}).lean();
      const userId = sessionValidation.user.employeeCode;

      const filteredTasks = tasks.filter((task) => {
        const isCreator = task.createdByDepartment?.employeeId === userId;
        const isAssignTo = task.assignedTo?.includes(userId);
      
        if (isCreator || isAssignTo) return true;
      
        // Check if user is tagged in any comment
        return task.data?.comments?.some((comment) =>
          (comment.tag || []).some((member) => member?.employeeCode === userId)
        );
      });
      
      const taskList = filteredTasks.map((task) => {
        const isCreator = task.createdByDepartment?.employeeId === userId;
        const isAssignTo = task.assignedTo?.includes(userId);
        const isTagged = task.data?.comments?.some((comment) =>
          (comment.tag || []).some((member) => member?.employeeCode === userId)
        );
      
        const p = task;
        p.user = isCreator
          ? "creator"
          : isAssignTo
          ? "assignTo"
          : isTagged
          ? "tagged"
          : "";
      
        return p;
      });




      // let allTimelineEvents = tasks.flatMap((task) =>
      //   (task.data?.timeline || []).map((event) => ({
      //     ...event,
      //     content: event.content
      //       ? typeof event.content === "string"
      //         ? {
      //             description: event.content,
      //             taskName: task.name,
      //             taskId: task.taskId,
      //           }
      //         : { ...event.content, taskName: task.name, taskId: task.taskId }
      //       : { taskName: task.name, taskId: task.taskId },
      //   }))
      // );

      //prepare all events in defined Format
      // let allTaskEvents = allTimelineEvents.map((event) => {
      //   return {
      //     channel: "tasks",
      //     avatar:
      //       "https://storage.googleapis.com/a1aa/image/f3c9338b-28a9-4910-f132-57b0bcbd2caa.jpg",
      //     username: event.by.name,
      //     level: 21,
      //     time: dayjs(event.time).format("YYYY-MM-DD HH:mm:ss"),
      //     message: { ...event.content, action: event.action },
      //   };
      // });

      const payload = [];


      if(reqBody.data === "tasks"){
        payload.push(...taskList);
      }

      if(reqBody.data === "birthdays"){
        payload.push(...birthdayWishes);
      }



      return NextResponse.json({
        status: "success",
        message: "return successfully",
        data: payload,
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

  if (reqBody.route === "getUserProfile") {
    try {

      console.log(user)
      const profile = await Employee.findOne({
        employeeCode: user.employeeCode,
      });

      console.log(profile)

      return NextResponse.json({
        status: "success",
        message: "return successfully",
        data: profile,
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
