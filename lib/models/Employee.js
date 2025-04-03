import mongoose from "mongoose";

const EmployeeSchema = new mongoose.Schema(
  {
    name: String,
    contactNumber: String,
    email: String,
    officialEmail: String,
    alternativeContactNumber: String,
    currentAddress: String,
    permanentAddress: String,
    dateOfJoining: String,
    dateOfBirth: String,
    department: String,
    employeeCode: String,
    gender: String,
    emergencyContactPerson: String,
    emergencyContactRelation: String,
    image: String,
    imagePublicId: String,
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
