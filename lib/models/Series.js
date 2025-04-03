import mongoose from "mongoose";

const SeriesSchema = new mongoose.Schema(
  {
    userSeries:{
      type: Number,
      default: 1000000,
    },
    employeeSeries:{
      type: Number,
      default: 1,
    },
    productCode:{
      type: Number,
      default: 1000,
    },
    sellerCode:{
      type: Number,
      default: 1,
    },
    customerCode:{
      type: Number,
      default: 1,
    },
    poid:{
      type: Number,
      default: 1,
    },
    soid:{
      type: Number,
      default: 1,
    },
    sroid:{
      type: Number,
      default: 1,
    },
    proid:{
      type: Number,
      default: 1,
    },

  },
  { timestamps: true }
);


// Check if the model already exists before compiling it
const Series = mongoose.models.Series || mongoose.model("Series", SeriesSchema);

export default Series;
