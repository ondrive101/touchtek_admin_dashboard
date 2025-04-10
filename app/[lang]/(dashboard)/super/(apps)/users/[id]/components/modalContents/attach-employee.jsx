import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "react-hot-toast";
import { Loader2, Heart, UserCheck, Search } from "lucide-react";
import {
  Plus,
  Trash2,
  ShoppingCart,
  Package,
  Minus,
  X,
  Check,
  Upload
} from "lucide-react";
import { Icon } from "@iconify/react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { attachEmployee } from "@/action/superadmin/controller";

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";


const AttachEmployee = ({ session, employeeList, teamId }) => {
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [employeeCode, setEmployeeCode] = useState("");
  const [foundEmployee, setFoundEmployee] = useState(null);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState("");

  const handleInputChange = (name, value) => {
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const searchEmployee = () => {
    if (!employeeCode) {
      setError("Please enter employee code");
      return;
    }
    
    setSearchLoading(true);
    setError("");
    
    const employee = employeeList.find(
      (emp) => emp.employeeCode.toLowerCase() === employeeCode.toLowerCase()
    );
    
    if (employee) {
      setFoundEmployee(employee);
      setError("");
    } else {
      setFoundEmployee(null);
      setError("Employee not found. Please check the employee code.");
    }
    
    setSearchLoading(false);
  };

  const handleClose = () => {
    setShowModal(false);
    setFoundEmployee(null);
    setEmployeeCode("");
    setFormData({
      email: "",
      password: "",
      confirmPassword: "",
    });
    setError("");
    setLoading(false);
  };

  const validateForm = () => {
    if (!foundEmployee) {
      setError("Please find an employee first");
      return false;
    }
    
    if (!formData.email) {
      setError("Email is required");
      return false;
    }
    
    if (!formData.password) {
      setError("Password is required");
      return false;
    }
    
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return false;
    }
    
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    
    try {
      setLoading(true);
      
      // Create payload for attaching employee
      const payload = {
        employeeId: foundEmployee._id,
        teamId: teamId,
        email: formData.email,
        password: formData.password,
      };



      // Replace this with actual API call
      // const response = await attachEmployee(payload, session);

      // if (response.status === "success") {
      //   toast.success("Employee attached successfully", {
      //     autoClose: 1000,
      //   });
      //   handleClose();
      // }
      // if (response.status === "fail") {
      //   toast.error(response.message, {
      //     autoClose: 1000,
      //   });
      //   setError(response.message);
      //   setLoading(false);
      // }
    } catch (error) {
      console.log(error);
      setLoading(false);
      setError(error.message || "Something went wrong");
      toast.error(error.message || "Something went wrong", {
        autoClose: 1000,
      });
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          size="icon"
          variant="outline"
          className=" h-7 w-7"
          color="secondary"
          onClick={() => setShowModal(true)}
        >
          <Icon icon="heroicons:plus" className=" h-4 w-4  " />
        </Button>
      </DialogTrigger>

      {showModal && (
        <DialogContent size="3xl">
          <DialogHeader>
            <div className="flex items-center gap-3 p-2">
              <div className="h-12 w-12 rounded-sm border border-border grid place-content-center">
                <Icon
                  icon="heroicons:user-plus"
                  className="w-5 h-5 text-default-500"
                />
              </div>
              <div>
                <div className="text-base font-semibold text-default-700 mb-1">
                  Attach Employee
                </div>
                <p className="text-xs text-default-500">Attach an existing employee to this team</p>
              </div>
            </div>
          </DialogHeader>

          <div className="mt-4">
            <div className="grid grid-cols-12 gap-4">
              <Card className="col-span-12 p-4 shadow-md border-t-4 border-t-primary">
                <ScrollArea className="h-[450px]">
                <CardContent className="p-2">
                  {/* Search for employee */}
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-primary mb-4 border-b pb-2">
                      Find Employee
                    </h3>
                    <div className="flex gap-2 items-end">
                      <div className="flex-grow">
                        <Label className="mb-2 font-medium">Employee Code</Label>
                        <Input
                          type="text"
                          placeholder="Enter employee code (e.g. VG17)"
                          value={employeeCode}
                          onChange={(e) => setEmployeeCode(e.target.value)}
                          className="rounded-md border-default-200 focus:border-primary"
                        />
                      </div>
                      <Button
                        onClick={searchEmployee}
                        className="rounded-md bg-primary hover:bg-primary/90"
                        disabled={searchLoading}
                      >
                        {searchLoading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Search className="h-4 w-4 mr-2" />
                        )}
                        {searchLoading ? "Searching..." : "Search"}
                      </Button>
                    </div>
                    {error && (
                      <div className="mt-2 text-sm text-red-500">{error}</div>
                    )}
                  </div>

                  {/* Display employee info if found */}
                  {foundEmployee && (
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold text-primary mb-4 border-b pb-2">
                        Employee Information
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                          <div className="flex flex-col">
                            <span className="text-sm text-default-500">Name</span>
                            <span className="font-medium">{foundEmployee.name}</span>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm text-default-500">Employee Code</span>
                            <span className="font-medium">{foundEmployee.employeeCode}</span>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm text-default-500">Department</span>
                            <span className="font-medium">{foundEmployee.department}</span>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm text-default-500">Contact</span>
                            <span className="font-medium">{foundEmployee.contactNumber}</span>
                          </div>
                        </div>
                        <div className="space-y-4">
                          <div className="flex flex-col">
                            <span className="text-sm text-default-500">Email</span>
                            <span className="font-medium">{foundEmployee.email}</span>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm text-default-500">Official Email</span>
                            <span className="font-medium">{foundEmployee.officialEmail || "-"}</span>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm text-default-500">Status</span>
                            <span className="font-medium capitalize">{foundEmployee.status}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Login Credentials Section - Only show if employee is found */}
                  {foundEmployee && (
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold text-primary mb-4 border-b pb-2">
                        Login Credentials
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label className="mb-2 font-medium">Email for Login</Label>
                          <Input
                            type="email"
                            placeholder="Login Email"
                            value={formData.email}
                            onChange={(e) => handleInputChange("email", e.target.value)}
                            className="rounded-md border-default-200 focus:border-primary"
                          />
                        </div>
                        <div>
                          <Label className="mb-2 font-medium">Password</Label>
                          <Input
                            type="password"
                            placeholder="Password"
                            value={formData.password}
                            onChange={(e) => handleInputChange("password", e.target.value)}
                            className="rounded-md border-default-200 focus:border-primary"
                          />
                        </div>
                        <div>
                          <Label className="mb-2 font-medium">Confirm Password</Label>
                          <Input
                            type="password"
                            placeholder="Confirm Password"
                            value={formData.confirmPassword}
                            onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
                            className="rounded-md border-default-200 focus:border-primary"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent></ScrollArea>
              </Card>
            </div>
          </div>
          {/* Footer */}
          <DialogFooter className="flex justify-center mt-6 border-t pt-4">
            <DialogClose asChild>
              <Button
                variant="outline"
                type="button"
                onClick={handleClose}
                className="rounded-md border-default-200 hover:bg-default-100"
              >
                Cancel
              </Button>
            </DialogClose>

            {loading ? (
              <Button className="rounded-md bg-primary hover:bg-primary/90 ml-3">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Please wait ...
              </Button>
            ) : (
              <Button
                type="button"
                onClick={handleSubmit}
                className="rounded-md bg-primary hover:bg-primary/90 ml-3"
                disabled={!foundEmployee}
              >
                <UserCheck className="mr-2 h-4 w-4" />
                Attach Employee
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
};

export default AttachEmployee;
