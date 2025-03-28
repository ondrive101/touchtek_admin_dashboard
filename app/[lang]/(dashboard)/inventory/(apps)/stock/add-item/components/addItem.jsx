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
import { createNewSkuAction_Inventory } from "@/action/inventory/inventory-action";
import toast from "react-hot-toast";
import { nanoid } from "nanoid";

const addItem = ({session}) => {
  const [formData, setFormData] = useState({});
  const [previewImage, setPreviewImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const generateSkuCode = () => {
    // Generate 2 random uppercase letters
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const randomLetters = Array(2).fill(0).map(() => letters[Math.floor(Math.random() * letters.length)]).join('');
    
    // Generate 2 random digits
    const randomDigits = Math.floor(Math.random() * 100).toString().padStart(2, '0');
    
    // Combine letters and digits
    const skuCode = randomLetters + randomDigits;
    
    // Update form data with new SKU code
    setFormData(prev => ({
      ...prev,
      skucode: skuCode
    }));
  };

  const handleInputChange = (name, value, type) => {
    if (type === "select-one") {
      const selectedValue = value;

      if (name === "category") {
        setFormData({
          ...formData,
          category: selectedValue,
        });
      }
      
      if (name === "subCategory") {
        setFormData({
          ...formData,
          subCategory: selectedValue,
        });
      }
    }

    if (type === "file") {
      const file = value.target.files[0];
      if (file) {
        // Update FormData
        setFormData((prev) => ({
          ...prev,
          image: file,
        }));

        // Show image preview
        const imageURL = URL.createObjectURL(file);
        setPreviewImage(imageURL);
      }
      return;
    }


    setFormData({
      ...formData,
      [name]: value,
    });
  };


  const handleSubmit = async () => {

  try {
    setLoading(true);
    const formDataObj = new FormData();
    Object.keys(formData).forEach((key) => {
      formDataObj.append(key, formData[key]);
    });

    
    const response = await createNewSkuAction_Inventory(formDataObj, session);
  
    if (response.status === "success") {
      toast.success("item created successfully", {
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
    setLoading(false);

    toast.error(error.response.data.msg, {
      autoClose: 1000,
    });
  }
  }
  return (
    <div>
      <Breadcrumbs>
        <BreadcrumbItem>Inventory</BreadcrumbItem>
        <BreadcrumbItem>Add New Item</BreadcrumbItem>
      </Breadcrumbs>
      <div className="invoice-wrapper mt-6 ">
        <div className="grid grid-cols-12 gap-6">
          <Card className="col-span-12 xl:col-span-12 ">
            <CardHeader className="sm:flex-row sm:items-center gap-3">
              <div className="flex-1 text-xl font-medium text-default-700 whitespace-nowrap">
                Add New Item
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                <div className="flex-1 min-w-[250px]">
                  <div className="w-full md:w-[375px] space-y-4">
                    <div>
                      <Label className="mb-2">Product Name</Label>
                      <Input
                        type="text"
                        placeholder="Product Name"
                        size="lg"
                        variant="flat"
                        name="productName"
                        id="productName"
                        value={formData.productName || ""}
                        onChange={(data) =>
                          handleInputChange(
                            "productName",
                            data.target.value,
                            "input"
                          )
                        }
                      />
                    </div>
                    <div>
                      <Label className="mb-2">Product Code</Label>
                      <div className="flex gap-2">
                        <Input
                          type="text"
                          placeholder="Product Code"
                          size="lg"
                          variant="flat"
                          name="skucode"
                          id="skucode"
                          value={formData.skucode || ""}
                          onChange={(data) =>
                            handleInputChange(
                              "skucode",
                              data.target.value,
                              "input"
                            )
                          }
                        />
                        <Button
                          type="button"
                          variant="soft"
                          className="rounded-lg"
                          onClick={generateSkuCode}
                        >
                          Generate
                        </Button>
                      </div>
                    </div>
                    <div>
                      <Label className="mb-2">Product Category</Label>
                      <Select
                        onValueChange={(data) =>
                          handleInputChange("category", data, "select-one")
                        }
                        id="category"
                        name="category"
                      >
                        <SelectTrigger variant="flat">
                          <SelectValue placeholder="Select Category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Battery">Battery</SelectItem>
                          <SelectItem value="Accessories">
                            Accessories
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="mb-2">Product Sub Category</Label>

                      <Select
                        onValueChange={(data) =>
                          handleInputChange("subCategory", data, "select-one")
                        }
                        id="subCategory"
                        name="subCategory"
                      >
                        <SelectTrigger variant="flat">
                          <SelectValue placeholder="Select Sub Category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="TWS">TWS</SelectItem>
                          <SelectItem value="Chargers">Chargers</SelectItem>
                          <SelectItem value="Data Cables">Data Cables</SelectItem>
                          <SelectItem value="Earphones">Earphones</SelectItem>
                          <SelectItem value="OTG">OTG</SelectItem>
                          <SelectItem value="Power Banks">Power Banks</SelectItem>
                          <SelectItem value="Speakers">Speakers</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="mb-2">
                        Product Short Description (5-10) words
                      </Label>
                      <Textarea
                        type="text"
                        id="shortDescription"
                        onChange={(data) =>
                          handleInputChange(
                            "shortDescription",
                            data.target.value,
                            "input"
                          )
                        }
                        className="rounded h-10"
                        variant="flat"
                        placeholder="Enter here product short description..."
                      />
                    </div>
                  </div>
                </div>
                <div className="flex-1 md:flex-none flex flex-col items-end w-[222px] min-w-[222px]">
                  <Label
                    htmlFor="uploadFile"
                    className="cursor-pointer  w-full md:w-[220px] h-[180px] bg-default-100 dark:bg-default-50 rounded-md flex justify-center items-center"
                  >
                    {previewImage ? (
                      <img
                        src={previewImage}
                        alt="Preview"
                        className="w-full h-full object-cover rounded-md"
                      />
                    ) : (
                      <div className="flex flex-col items-center w-full">
                        <Upload className="ltr:mr-2 rtl:ml-2 h-7 w-7 mb-2 text-primary" />
                        <span className="text-sm font-medium text-primary">
                          Upload Logo
                        </span>
                      </div>
                    )}
                    <Input
                      type="file"
                      className="hidden"
                      id="uploadFile"
                      accept="image/*"
                      onChange={(data) =>
                        handleInputChange("image", data, "file")
                      }
                    />
                  </Label>
                  <div className="mt-2 text-[10px] text-default-600">
                    240 x 240 pixels @ 72 DPI, Maximum size of 1MB to 3.5MB.
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <div>
                  <Label className="mb-2">
                    Product Long Description (10-40) words
                  </Label>

                  <Textarea
                    type="text"
                    id="longDescription"
                    onChange={(data) =>
                      handleInputChange(
                        "longDescription",
                        data.target.value,
                        "input"
                      )
                    }
                    variant="flat"
                    className="rounded h-10"
                    placeholder="Enter here product long description.."
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex-wrap justify-center gap-4">
              {loading ? (
                <Button>
                  <Loader2 className="h-5 w-5 ltr:mr-2 rtl:ml-2 animate-spin" />
                  Please wait...
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={handleSubmit}
                >
                  <Icon
                    icon="heroicons:paper-airplane"
                    className="w-5 h-5 ltr:mr-2 rtl:ml-2 group-hover:text-default-900"
                  />
                  Create New Item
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
