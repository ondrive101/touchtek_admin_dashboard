import mongoose from "mongoose";

const CustomerSchema = new mongoose.Schema(
  {
    name: String,
    dob: String,
    contactNumber: String,
    email: String,
    customerId: String,
    employeeInformed: String,
    customerType: String,
    streetAddress: String,
    city: String,
    pincode: String,
    country: String,
    state: String,
    billingAddressSame: Boolean,
    aadharCard: String,
    panCard: String,
    onboardingDate: String,
    onboardingTime: String,
    creditDurationLimit: String,
    creditLimit: String,
    customerCategory: String,
    customerCode: Number,
    distributorName: String,
    dealerName: String,
    image: String,
    imagePublicId: String,
    approvals: {
      type: Object,
      default: {},
    },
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
const Customer =
  mongoose.models.Customer || mongoose.model("Customer", CustomerSchema);

export default Customer;
