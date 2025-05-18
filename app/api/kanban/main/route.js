import { NextResponse, NextRequest } from "next/server";
import { StatusCodes } from "http-status-codes";
import dbConnect from "@/lib/mongoose";
import User from "@/lib/models/User";
import Product from "@/lib/models/Product";
import Supplier from "@/lib/models/Supplier";
import { hashPassword } from "@/lib/utils/password";
import { generatCode } from "@/lib/utils/required";
import Department from "@/lib/models/Department";
import Kanban from "@/lib/models/Kanban";
import Series from "@/lib/models/Series";
import mongoose from "mongoose";
import PurchaseOrders from "@/lib/models/PurchaseOrders";

// Define Task model if it doesn't exist
const TaskSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, default: "" },
  dueDate: { type: Date },
  priority: {
    type: String,
    enum: ["low", "medium", "high", "urgent"],
    default: "medium",
  },
  status: {
    type: String,
    enum: ["pending", "in-progress", "completed", "cancelled"],
    default: "pending",
  },
  boardId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Kanban",
    required: true,
  },
  assignedTo: [{ type: String }], // connectionIDs of employees
  assignedEmployees: [
    {
      name: { type: String },
      employeeCode: { type: String },
      connectionID: { type: String },
      departmentId: { type: String },
      departmentName: { type: String },
    },
  ],
  createdBy: { type: String },
  updatedBy: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date },
});

// Check if the model already exists to prevent recompilation error
const Task = mongoose.models.Task || mongoose.model("Task", TaskSchema);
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

  // --create board
  if (reqBody.route === "createBoard") {
    try {
      const { name, status, color } = reqBody.data;

      // Validate required fields
      if (!name || !status || !color) {
        return NextResponse.json(
          { status: "fail", message: "Missing required fields" },
          { status: StatusCodes.BAD_REQUEST }
        );
      }
      const code = generatCode(3, 2);
      const isFirstBoard = (await Kanban.countDocuments()) === 0;
      const series = await Series.findOne();

      const obj = {
        name,
        status,
        series: isFirstBoard ? 1 : series.board + 1,
        color,
        code,
        tasks: [],
        data: {
          base: "",
        },
        createdByDepartment: {
          departmentId: sessionValidation.user.department.code,
          teamId: sessionValidation.user.team.teamID,
          employeeId: sessionValidation.user.employeeCode,
          connectionID: sessionValidation.user.connectionID,
        },
      };

      // create product series or update
      await Series.updateOne({}, { $set: { board: obj.series } });

      const board = await Kanban.create(obj);
      if (!board) {
        return NextResponse.json(
          { status: "fail", message: "unable to create new board" },
          { status: StatusCodes.BAD_REQUEST }
        );
      }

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

  // --get boards
  if (reqBody.route === "getBoards") {
    try {
      const boards = await Kanban.find({}).sort({ series: 1 });
      if (!boards) {
        return NextResponse.json(
          { status: "fail", message: "unable to get boards" },
          { status: StatusCodes.BAD_REQUEST }
        );
      }

      const list = boards.map((board) => {
        return {
          id: board._id,
          series: board.series,
          name: board.name,
          code: board.code,
          color: board.color,
          status: board.status,
          tasks: board.tasks,
          data: board.data,
        };
      });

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

  // --delete board
  if (reqBody.route === "deleteBoard") {
    try {
      console.log("Payload action:", reqBody.data);
      const { boardId } = reqBody.data;

      // Step 1: Validate required fields
      if (!boardId) {
        return NextResponse.json(
          { message: "Missing required fields" },
          { status: StatusCodes.BAD_REQUEST }
        );
      }
      // Step 2: find board and delete
      const board = await Kanban.findByIdAndDelete(boardId);

      if (!board) {
        return NextResponse.json({
          status: "fail",
          message: "Board not found",
        });
      }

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

  // --edit board
  if (reqBody.route === "editBoard") {
    try {
      const { id, name, status, color } = reqBody.data;

      // Validate required fields
      if (!id || !name || !status || !color) {
        return NextResponse.json(
          { status: "fail", message: "Missing required fields" },
          { status: StatusCodes.BAD_REQUEST }
        );
      }

      const obj = {
        name,
        status,
        color,
      };

      const board = await Kanban.findByIdAndUpdate(id, obj);
      if (!board) {
        return NextResponse.json(
          { status: "fail", message: "unable to edit board" },
          { status: StatusCodes.BAD_REQUEST }
        );
      }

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

  // --swap board
  if (reqBody.route === "swapBoard") {
    try {
      const { activeBoardId, overBoardId } = reqBody.data;

      const activeBoard = await Kanban.findById(activeBoardId);
      const overBoard = await Kanban.findById(overBoardId);

      if (!activeBoard || !overBoard) {
        return NextResponse.json(
          { status: "fail", message: "Board not found" },
          { status: StatusCodes.BAD_REQUEST }
        );
      }

      //series swap
      const tempSeries = activeBoard.series;
      activeBoard.series = overBoard.series;
      overBoard.series = tempSeries;

      await activeBoard.save();
      await overBoard.save();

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

  // --get department employees
  if (reqBody.route === "getDepartmentEmployees") {
    try {
      //step 1: fetch all departments
      const departments = await Department.find({});

      const deptWithEmployees = departments.map((dept) => {
        const allEmployees = dept.teams.flatMap(
          (team) => team.attachedEmployees || []
        );
        return {
          departmentId: dept._id,
          departmentName: dept.name,
          employees: allEmployees,
        };
      });

      const employees = deptWithEmployees
        .flatMap((dept) =>
          dept.employees.map((emp) => ({
            name: emp.name,
            employeeCode: emp.employeeCode,
            connectionID: emp.connectionID,
            status: emp.status,
            departmentId: dept.departmentId.toString(),
            departmentName: dept.departmentName,
          }))
        )
        .filter((emp) => emp.status === "active");

      return NextResponse.json({
        status: "success",
        message: "return successfully",
        data: employees,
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

  // --create task
  if (reqBody.route === "createTask") {
    try {
      const { data } = reqBody;

      // find board by id
      const board = await Kanban.findById(data.boardId);
      if (!board) {
        return NextResponse.json(
          { status: "fail", message: "Board not found" },
          { status: StatusCodes.BAD_REQUEST }
        );
      }

      // Create a new task
      const newTask = {
        name: data.name,
        description: data.description || "",
        taskId: nanoid(16),
        dueDate: data.dueDate,
        priority: data.priority || "medium",
        status: data.status || "pending",
        data: {
          base: "",
        },
        boardId: data.boardId,
        assignedTo: data.assignedTo || [],
        assignedEmployees: data.assignedEmployees || [],
        createdByDepartment: {
          departmentId: sessionValidation.user.department.code,
          teamId: sessionValidation.user.team.teamID,
          employeeId: sessionValidation.user.employeeCode,
          connectionID: sessionValidation.user.connectionID,
        },
      };
console.log("newTask", newTask);
      //push the new task in board.tasks
      board.tasks.push(newTask);

      await board.save();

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

  // --update task
  if (reqBody.route === "updateTask") {
    try {
      const { data } = reqBody;
      // find board by id
      const board = await Kanban.findById(data.task.boardId);
      if (!board) {
        return NextResponse.json(
          { status: "fail", message: "Board not found" },
          { status: StatusCodes.BAD_REQUEST }
        );
      }

      const task = board.tasks.find((task) => task.taskId === data.task.taskId);
      if (!task) {
        return NextResponse.json(
          { status: "fail", message: "Task not found" },
          { status: StatusCodes.BAD_REQUEST }
        );
      }

      if(data.type === "Delete-Task") {
        board.tasks = board.tasks.filter((task) => task.id !== data.task.id);
        await board.save();
      }
   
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
