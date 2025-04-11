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
import { Loader2, Heart, UserCheck, Search, RefreshCw, Lock, Edit, Eye, EyeOff } from "lucide-react";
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


const AttachEmployee = ({ session, employeeList, team, department }) => {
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
  const [isEmailEditable, setIsEmailEditable] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [emailUsername, setEmailUsername] = useState("");
  const [emailDepartment, setEmailDepartment] = useState("");

  const handleInputChange = (name, value) => {
    if (name === "email") return; // Email is handled separately
    
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleEmailUsernameChange = (value) => {
    // Only update the username part
    setEmailUsername(value);
    
    // Reconstruct the full email
    updateFullEmail(value, emailDepartment);
  };
  
  const updateFullEmail = (username, departmentName) => {
    const email = `${username}.${departmentName}@touchtek.net`;
    setFormData(prev => ({
      ...prev,
      email: email
    }));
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
      setIsEmailEditable(false);
      
      // Auto-generate email when employee is found
      generateEmail(employee);
    } else {
      setFoundEmployee(null);
      setError("Employee not found. Please check the employee code.");
    }
    
    setSearchLoading(false);
  };

  // Generate email based on employee name and department
  const generateEmail = (employee) => {
    if (!employee || !employee.name || !department?.name) return;
    
    // Get first word of name (lowercase)
    const firstName = employee.name.split(" ")[0].toLowerCase();
    
    // Get department name (lowercase)
    const departmentName = department.name.toLowerCase();
    
    // Store the parts separately
    setEmailUsername(firstName);
    setEmailDepartment(departmentName);
    
    // Combine to create email
    const email = `${firstName}.${departmentName}@touchtek.net`;
    
    // Update form data with generated email
    setFormData(prev => ({
      ...prev,
      email: email
    }));
  };
  
  // Generate a random password
  const generatePassword = () => {
    // Define character sets
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers = '0123456789';
    const special = '@#$%&*!';
    
    // Combine all character sets
    const allChars = lowercase + uppercase + numbers + special;
    
    // Generate random password of length 10
    let password = '';
    
    // Ensure at least one character from each set
    password += lowercase[Math.floor(Math.random() * lowercase.length)];
    password += uppercase[Math.floor(Math.random() * uppercase.length)];
    password += numbers[Math.floor(Math.random() * numbers.length)];
    password += special[Math.floor(Math.random() * special.length)];
    
    // Fill the rest with random characters
    for (let i = 0; i < 6; i++) {
      password += allChars[Math.floor(Math.random() * allChars.length)];
    }
    
    // Shuffle the password
    password = password.split('').sort(() => 0.5 - Math.random()).join('');
    
    // Update form data with generated password
    setFormData(prev => ({
      ...prev,
      password: password,
      confirmPassword: password
    }));
  };

  const toggleEmailEdit = () => {
    setIsEmailEditable(!isEmailEditable);
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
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
    setEmailUsername("");
    setEmailDepartment("");
    setError("");
    setLoading(false);
    setIsEmailEditable(false);
    setShowPassword(false);
    setShowConfirmPassword(false);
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
    
    if (!formData.email.endsWith(`${emailDepartment}@touchtek.net`)) {
      setError(`Email must end with .${emailDepartment}@touchtek.net`);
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

    //check if employee is already attached
    const attachedEmployee = team.attachedEmployees?.find(
      (emp) => emp.employeeCode.toLowerCase() === foundEmployee.employeeCode.toLowerCase()

    );
    if (attachedEmployee) {
      setError("Employee is already attached to this team");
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
        departmentId: department._id,
        team,
        email: formData.email,
        password: formData.password,
      };

      console.log(payload);

      // Replace this with actual API call
      const response = await attachEmployee(payload, session);

      if (response.status === "success") {
        toast.success("Employee attached successfully", {
          autoClose: 1000,
        });
        handleClose();
      }
      if (response.status === "fail") {
        toast.error(response.message, {
          autoClose: 1000,
        });
        setError(response.message);
        setLoading(false);
      }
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
                <CardContent className="p-4">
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
                          <div className="flex justify-between items-center mb-2">
                            <Label className="font-medium">Email for Login</Label>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={toggleEmailEdit}
                            >
                              {isEmailEditable ? "Lock" : "Edit"}
                              {isEmailEditable ? <Lock className="ml-1 h-3 w-3" /> : <Edit className="ml-1 h-3 w-3" />}
                            </Button>
                          </div>
                          <div className="flex items-center gap-1">
                            {/* Username part (editable) */}
                            <div className="flex-grow">
                              <Input
                                type="text"
                                placeholder="Username"
                                value={emailUsername}
                                onChange={(e) => handleEmailUsernameChange(e.target.value)}
                                className={`rounded-md border-default-200 focus:border-primary ${!isEmailEditable ? 'bg-default-100' : ''}`}
                                disabled={!isEmailEditable}
                              />
                            </div>
                            {/* Department part (fixed) */}
                            <div className="text-default-500 flex-shrink-0">
                              .{emailDepartment}@touchtek.net
                            </div>
                            <Button
                              type="button"
                              variant="outline"
                              size='sm'
                              // className="rounded-md border-default-200 hover:bg-default-100 ml-1 flex-shrink-0"
                              onClick={() => {
                                generateEmail(foundEmployee);
                                setIsEmailEditable(false);
                              }}
                              title="Reset to default email"
                            >
                              <RefreshCw className="h-4 w-4" />
                            </Button>
                          </div>
                          <p className="text-xs text-default-500 mt-1">
                            {isEmailEditable ? 
                              "You can edit the username part only" : 
                              "Click Edit to customize the username"}
                          </p>
                        </div>
                        <div>
                          <div className="flex justify-between items-center mb-2">
                            <Label className="font-medium">Password</Label>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={generatePassword}
                            >
                              Generate
                              <RefreshCw className="ml-1 h-3 w-3" />
                            </Button>
                          </div>
                          <div className="relative">
                            <Input
                              type={showPassword ? "text" : "password"}
                              placeholder="Password"
                              value={formData.password}
                              onChange={(e) => handleInputChange("password", e.target.value)}
                              className="rounded-md border-default-200 focus:border-primary pr-10"
                            />
                            <button 
                              type="button"
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-default-500 hover:text-default-700"
                              onClick={togglePasswordVisibility}
                              tabIndex="-1"
                            >
                              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                          </div>
                        </div>
                        <div>
                          <Label className="mb-2 font-medium">Confirm Password</Label>
                          <div className="relative">
                            <Input
                              type={showConfirmPassword ? "text" : "password"}
                              placeholder="Confirm Password"
                              value={formData.confirmPassword}
                              onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
                              className="rounded-md border-default-200 focus:border-primary pr-10"
                            />
                            <button 
                              type="button"
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-default-500 hover:text-default-700"
                              onClick={toggleConfirmPasswordVisibility}
                              tabIndex="-1"
                            >
                              {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                          </div>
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
