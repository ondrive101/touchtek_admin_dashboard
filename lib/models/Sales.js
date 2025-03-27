import mongoose from "mongoose";

const SalesOrderSchema = new mongoose.Schema(
  {
    soid: Number,
    customer: String,
    status: String,
    stage:String,
    isReturn: Boolean,
    statusHistory: {
      type: Array,
      default: [],
    },
    initial: {
      type: Object,
      default: {},
    },
    return: {
      type: Object,
      default: {},
    },
    approvals: {
      type: Object,
      default: {},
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
const Sales =
  mongoose.models.Sales || mongoose.model("Sales", SalesOrderSchema);

export default Sales;
