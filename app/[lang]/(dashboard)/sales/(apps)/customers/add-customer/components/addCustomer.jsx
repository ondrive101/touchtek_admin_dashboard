"use client";

import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { UploadCloud, Upload } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useRouter } from "next/navigation";
import { Loader2, Heart } from "lucide-react";
import toast from "react-hot-toast";
import { createNewCustomerAction_Sales } from "@/action/sales/sales-action";


import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AddCustomer = ({session}) => {
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [formData, setFormData] = useState({
    // Personal Information
    name: "",
    dateOfBirth: "",
    contactNumber: "",
    email: "",
    customerId: "",
    employeeInformed: "",

    // Address
    streetAddress: "",
    city: "",
    pinCode: "",
    country: "",
    state: "",
    billingAddressSame: true,

    // Official Documents
    aadharCard: "",
    panCard: "",
    onboardingDate: "",
    onboardingTime: "",
    creditDurationLimit: "",
    creditLimit: "",

    // Customer Category
    customerCategory: "",
    customerType: "",
    distributorName: "",
    dealerName: "",

    // Files and Images
    profileImage: null,
  });

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setImage(URL.createObjectURL(file));
      setFormData({
        ...formData,
        profileImage: file,
      });
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSwitchChange = (checked) => {
    setFormData({
      ...formData,
      billingAddressSame: checked,
    });
  };

  const handleSelectChange = (name, value, type) => {

    if (type === "select-one") {
      const selectedValue = value;
      if (name === "creditDurationLimit") {
        setFormData({
          ...formData,
          creditDurationLimit: selectedValue,
        });
      }
      if (name === "creditLimit") {
        setFormData({
          ...formData,
          creditLimit: selectedValue,
        });
      }
      if (name === "customerCategory") {
        setFormData({
          ...formData,
          customerCategory: selectedValue,
          // Reset dealer and distributor fields when customer type changes
          distributorName: "",
          dealerName: "",
        });
      }
      if (name === "customerType") {
        setFormData({
          ...formData,
          customerType: selectedValue,
        });
      }
    }
  };


  const handleReset = () => {
    setFormData({});
    setImage(null);
  };

  const handleSubmit = async (e) => {
    // Validate required fields
    const requiredFields = {
      // Personal Information
      name: "Name",
      contactNumber: "Contact Number",
      email: "Email",
      customerId: "Customer ID",
      employeeInformed: "Employee Informed",
      
      // Address
      streetAddress: "Street Address",
      city: "City",
      pinCode: "PIN Code",
      country: "Country",
      state: "State",
      
      // Official Documents
      aadharCard: "Aadhar Card",
      panCard: "PAN Card",
      onboardingDate: "Onboarding Date",
      onboardingTime: "Onboarding Time",
      creditDurationLimit: "Credit Duration Limit",
      creditLimit: "Credit Limit",
      
      // Customer Category
      customerCategory: "Customer Category",
      customerType: "Customer Type"
    };
    
    // Additional validation for Super Stockiest
    if (formData.customerCategory === "superStockiest") {
      requiredFields.distributorName = "Distributor Name";
      requiredFields.dealerName = "Dealer Name";
    }
    
    // Check for missing required fields
    const missingFields = [];
    for (const [field, label] of Object.entries(requiredFields)) {
      if (!formData[field]) {
        missingFields.push(label);
      }
    }
    
    // If there are missing fields, show error toast and return
    if (missingFields.length > 0) {
      toast.error(`Please fill in all required fields: ${missingFields.join(", ")}`, {
        duration: 3000,
      });
      return;
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error("Please enter a valid email address", {
        duration: 3000,
      });
      return;
    }
    
    // Validate Aadhar Card (12 digits)
    const aadharRegex = /^\d{12}$/;
    if (!aadharRegex.test(formData.aadharCard)) {
      toast.error("Aadhar Card should be 12 digits", {
        duration: 3000,
      });
      return;
    }
    
    // Validate PAN Card (10 alphanumeric characters)
    const panRegex = /^[A-Z0-9]{10}$/;
    if (!panRegex.test(formData.panCard)) {
      toast.error("PAN Card should be 10 alphanumeric characters", {
        duration: 3000,
      });
      return;
    }
    
    // Validate contact number (10 digits)
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(formData.contactNumber.replace(/\D/g, ''))) {
      toast.error("Contact Number should be 10 digits", {
        duration: 3000,
      });
      return;
    }
    
    // If all validations pass, proceed with form submission
    try {
      setLoading(true);
      const formDataObj = new FormData();
      Object.keys(formData).forEach((key) => {
        formDataObj.append(key, formData[key]);
      });

      const response = await createNewCustomerAction_Sales(formDataObj, session);
     

      if (response.status === "success") {
        toast.success("Customer created successfully", {
          duration: 2000,
        });
        setLoading(false);

        router.replace("/sales/customers");
      }
      if (response.status === "fail") {
        toast.error(response.message, {
          duration: 2000,
        });
        setLoading(false);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.msg || "An error occurred", {
        duration: 2000,
      });
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create New Customer</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mx-auto p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* <!-- Personal Information and Address --> */}
            <div>
              <h2 className="text-xl font-semibold mb-4">
                Personal Information
              </h2>
              <div className="space-y-4">
                <div className="w-full md:w-1/2">
                  <Label className="mb-2">Name</Label>
                  <Input
                    type="text"
                    placeholder="Enter Name"
                    variant="flat"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="mb-2">Date of Birth</Label>
                    <Input
                      type="date"
                      variant="flat"
                      name="dateOfBirth"
                      value={formData.dateOfBirth}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div>
                    <Label className="mb-2">Contact Number</Label>
                    <Input
                      type="text"
                      placeholder="+91XXXXXXXXXX"
                      variant="flat"
                      name="contactNumber"
                      value={formData.contactNumber}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="mb-2">Email</Label>
                    <Input
                      type="email"
                      placeholder="name@organization.com"
                      variant="flat"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div>
                    <Label className="mb-2">Customer ID</Label>
                    <Input
                      type="text"
                      placeholder="ID"
                      variant="flat"
                      name="customerId"
                      value={formData.customerId}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
                <div>
                  <Label className="mb-2">Employee Informed</Label>
                  <Input
                    type="text"
                    placeholder="Shiv Kumar Singh"
                    variant="flat"
                    name="employeeInformed"
                    value={formData.employeeInformed}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              <h2 className="text-xl font-semibold mt-8 mb-4">Address</h2>
              <div className="space-y-4">
                <div>
                  <Input
                    type="text"
                    placeholder="Building No, Street Address"
                    variant="flat"
                    name="streetAddress"
                    value={formData.streetAddress}
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <Input
                    type="text"
                    placeholder="City/Town"
                    variant="flat"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Input
                      type="text"
                      placeholder="PIN Code"
                      variant="flat"
                      name="pinCode"
                      value={formData.pinCode}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div>
                    <Input
                      type="text"
                      placeholder="Country"
                      variant="flat"
                      name="country"
                      value={formData.country}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div>
                    <Input
                      type="text"
                      placeholder="State"
                      variant="flat"
                      name="state"
                      value={formData.state}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
                <div className="flex items-center mt-6 w-full md:w-3/4 justify-between">
                  <span className="text-sm font-medium text-gray-900">
                    Billing Address Same as Customer Address
                  </span>
                  <div>
                    <Switch
                      defaultChecked={formData.billingAddressSame}
                      onChange={handleSwitchChange}
                    />
                  </div>
                </div>
              </div>
            </div>
            {/* <!-- Upload Image --> */}
            <div className="flex items-start justify-center">
              <div className="p-10 rounded-lg text-center w-full h-full flex items-start justify-center">
                <Label
                  htmlFor="upload-input"
                  className="bg-[#F4F5FA] p-4 rounded-lg w-60 h-60 flex flex-col items-center justify-center cursor-pointer  hover:border-gray-400"
                >
                  {image ? (
                    <img
                      src={image}
                      alt="Uploaded Preview"
                      className="w-full h-full object-cover rounded-lg"
                    />
                  ) : (
                    <>
                      <UploadCloud className="w-10 h-10 text-gray-400 mb-4" />
                      <p className="text-gray-600 flex items-center">
                        <Upload className="w-5 h-5 mr-2" /> Upload Image
                      </p>
                      <p className="text-gray-400 text-sm">
                        You can drag and drop the image here or click to browse
                      </p>
                    </>
                  )}
                  <input
                    id="upload-input"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                </Label>
              </div>
            </div>
          </div>

          {/* <!-- Official Documents --> */}
          <div className="mt-8 md:pr-6 w-full md:w-3/4">
            <h2 className="text-xl font-semibold mb-4">Official Documents</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label className="mb-2">Aadhar Card</Label>
                <Input
                  type="text"
                  placeholder="Enter your 12 digit Aadhar number"
                  variant="flat"
                  name="aadharCard"
                  value={formData.aadharCard}
                  onChange={handleInputChange}
                />
              </div>
              <div>
                <Label className="mb-2">PAN Card</Label>
                <Input
                  type="text"
                  placeholder="Enter your PAN Card number"
                  variant="flat"
                  name="panCard"
                  value={formData.panCard}
                  onChange={handleInputChange}
                />
              </div>
              <div>
                <Label className="mb-2">Onboarding Date</Label>
                <Input
                  type="date"
                  placeholder="Enter your Onboarding Date"
                  variant="flat"
                  name="onboardingDate"
                  value={formData.onboardingDate}
                  onChange={handleInputChange}
                />
              </div>
              <div>
                <Label className="mb-2">Onboarding Time</Label>
                <Input
                  type="time"
                  placeholder="Enter your Onboarding Time"
                  variant="flat"
                  name="onboardingTime"
                  value={formData.onboardingTime}
                  onChange={handleInputChange}
                />
              </div>
              <div>
                <Label className="mb-2">Customer Credit Duration Limit</Label>
                <Select     onValueChange={(data) =>
                        handleSelectChange(
                          "creditDurationLimit",
                          data,
                          "select-one"
                        )
                      }>
                  <SelectTrigger variant="flat">
                    <SelectValue
                      placeholder="Select a Credit Duration Limit"
                      value={formData.creditDurationLimit}
                  
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">30 Days</SelectItem>
                    <SelectItem value="45">45 Days</SelectItem>
                    <SelectItem value="60">60 Days</SelectItem>
                    <SelectItem value="75">75 Days</SelectItem>
                    <SelectItem value="90">90 Days</SelectItem>
                    <SelectItem value="120">120 Days</SelectItem>
                    <SelectItem value="150">150 Days</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="mb-2">Customer Credit Limit</Label>

                <Select
                  onValueChange={(data) =>
                    handleSelectChange("creditLimit", data, "select-one")
                  }
                >
                  <SelectTrigger variant="flat">
                    <SelectValue
                      placeholder="Select a Credit Limit"
                      value={formData.creditLimit}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10L</SelectItem>
                    <SelectItem value="20">20L</SelectItem>
                    <SelectItem value="30">30L</SelectItem>
                    <SelectItem value="40">40L</SelectItem>
                    <SelectItem value="50">50L</SelectItem>
                  </SelectContent>
                </Select>
              </div>
          
            </div>
          </div>

          {/* <!-- Customer --> */}
          <div className="mt-8">
            <h2 className="text-xl font-semibold mb-4">Customer</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <Label className="mb-2">Customer Category</Label>
                <Select     onValueChange={(data) =>
                        handleSelectChange(
                          "customerCategory",
                          data,
                          "select-one"
                        )
                      }>
                  <SelectTrigger variant="flat">
                    <SelectValue
                      placeholder="Select a Customer Category"
                      value={formData.customerCategory}
                  
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="superStockiest">
                      Super Stockiest
                    </SelectItem>
                    <SelectItem value="dealer">Dealer</SelectItem>
                    <SelectItem value="distributor">Distributor</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="mb-2">Customer Type</Label>
                <Select onValueChange={(data) =>
                    handleSelectChange(
                      "customerType",
                      data,
                      "select-one"
                    )
                  }>
                  <SelectTrigger variant="flat">
                    <SelectValue
                      placeholder="Select a Customer Type"
                      value={formData.customerType}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="silver">Silver</SelectItem>
                    <SelectItem value="gold">Gold</SelectItem>
                    <SelectItem value="diamond">Diamond</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {formData.customerCategory === "superStockiest" && (
                <>
                  <div>
                    <Label className="mb-2">Distributor Name</Label>
                    <Input
                      type="text"
                      placeholder="Enter Distributor Name"
                      variant="flat"
                      name="distributorName"
                      value={formData.distributorName}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div>
                    <Label className="mb-2">Dealer Name</Label>
                    <Input
                      type="text"
                      placeholder="Enter Dealer Name"
                      variant="flat"
                      name="dealerName"
                      value={formData.dealerName}
                      onChange={handleInputChange}
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          {/* <!-- Buttons --> */}
          <div className="mt-8 flex justify-end space-x-4">
            <Button
              className="px-4 py-2 rounded-md"
              variant="outline"
              type="button"
              onClick={handleReset}
            >
              Reset
            </Button>
            <Button
              className="px-4 py-2 rounded-md"
              type="button"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Customer"
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AddCustomer;
