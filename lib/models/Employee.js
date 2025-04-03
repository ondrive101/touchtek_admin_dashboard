import mongoose from "mongoose";

const EmployeeSchema = new mongoose.Schema(
  {
    name: String,
    email: String,
    officialEmail: String,
    contactNumber: String,
    alternativeContactNumber: String,
    currentAddress: String,
    permanentAddress: String,
    dateOfBirth: String,
    dateOfJoining: String,
    department: String,
    employeeCode: String,
    emergencyContactPerson: String,
    emergencyContactRelation: String,
    gender: String,
    image: String,
    imagePublicId: String,
    empCode: Number,
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    createdBy: {
        type: mongoose.Types.ObjectId,
        ref: "User",
      },
      createdByName: String,
  },
  { timestamps: true }
);

// Check if the model already exists before compiling it
const Employee = mongoose.models.Employee || mongoose.model("Employee", EmployeeSchema);

export default Employee;
