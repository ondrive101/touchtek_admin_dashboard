"use client";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2, Heart } from "lucide-react";
import { Icon } from "@iconify/react";
import { Input } from "@/components/ui/input";
import Flatpickr from "react-flatpickr";
import { Label } from "@/components/ui/label";
import { Euro, Plus, Trash2, Upload } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { useQuill } from "react-quilljs";
import "quill/dist/quill.snow.css";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Breadcrumbs, BreadcrumbItem } from "@/components/ui/breadcrumbs";
import { createNewSkusAction_Inventory } from "@/action/inventory/inventory-action";
import toast from "react-hot-toast";
import * as XLSX from 'xlsx'; // Import xlsx
import Table from "./table"

const addItem = ({ session }) => {
  const [formData, setFormData] = useState(null);
  const [excelData, setExcelData] = useState([]);
  const [previewImage, setPreviewImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleInputChange = (name, value, type) => {
    if (type === "file" && value.target.files[0]) {
      const file = value.target.files[0];
      const reader = new FileReader();

      reader.onload = (e) => {
        const data = e.target.result;
        const workbook = XLSX.read(data, { type: "array" }); // Use array type

        // Assuming you want to read the first sheet
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        // Parse the data as JSON
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        console.log(jsonData); // Logs the data from the Excel sheet

        // Optionally, set it in state or process further
        setExcelData(jsonData);
      };

 reader.readAsArrayBuffer(file); // Use readAsArrayBuffer
    }
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
    
      const response = await createNewSkusAction_Inventory(excelData, session);

      if (response.status === "success") {
        toast.success("items created successfully", {
          autoClose: 1000,
        });
        setFormData({});
        setPreviewImage(null);
        setLoading(false);
        router.replace("/inventory/stock");
      }
      if (response.status === "fail") {
        toast.error(response.message, {
          autoClose: 1000,
        });
        setLoading(false);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response.data.msg, {
        autoClose: 1000,
      });
    }
  };

  return (
    <div>
      <Breadcrumbs>
        <BreadcrumbItem>Inventory</BreadcrumbItem>
        <BreadcrumbItem>Add Bulk Items</BreadcrumbItem>
      </Breadcrumbs>
      <div className="invoice-wrapper mt-6 ">
        <div className="grid grid-cols-12 gap-6">
          <Card className="col-span-12 xl:col-span-12 ">
            <CardHeader className="sm:flex-row sm:items-center gap-3">
              <div className="flex-1 text-xl font-medium text-default-700 whitespace-nowrap">
                Add Bulk Items
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                <div className="flex-1 min-w-[250px]">
                  <div className="w-full md:w-[375px] space-y-4">
                    <div>
                      <Label className="mb-2">Product Data Excel Sheet</Label>
                      <Input
                        type="file"
                        id="uploadFile"
                        accept=".xlsx, .xls"
                        onChange={(data) =>
                          handleInputChange("excel", data, "file")
                        }
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="text-red-500 mt-2">
                <p>Columns: "productName", "category","subCategory","shortDescription","longDescription"</p>
              </div>
              {excelData.length > 0 && (
                <div className="mt-4">
                  <Table productList={excelData} />
                </div>
              )}
            </CardContent>

            <CardFooter className="flex-wrap justify-center gap-4">
              {loading ? (
                <Button>
                  <Loader2 className="h-5 w-5 ltr:mr-2 rtl:ml-2 animate-spin" />
                  Please wait...
                </Button>
              ) : (
                <Button type="button" onClick={handleSubmit}>
                  <Icon
                    icon="heroicons:paper-airplane"
                    className="w-5 h-5 ltr:mr-2 rtl:ml-2 group-hover:text-default-900"
                  />
                  Create Bulk Items
                </Button>
              )}
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default addItem;
