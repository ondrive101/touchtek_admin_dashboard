"use client";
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
import {
  Loader2,
  Edit,
  Trash2,
  UserPlus,
  Users,
  Building,
  UserCheck,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { Icon } from "@iconify/react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { attachEmployee, detachEmployee } from "@/action/superadmin/controller";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import dayjs from "dayjs";

const TeamViewModel = ({ session, department, employeeList }) => {
  const [showModal, setShowModal] = useState(false);
  const [activeTeam, setActiveTeam] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedTab, setSelectedTab] = useState("details");

  // Initialize with the first team if available
  useEffect(() => {
    if (department?.teams && department.teams.length > 0) {
      setActiveTeam(department.teams[0]);
    }
  }, [department]);

  const handleTeamSelect = (team) => {
    setActiveTeam(team);
  };


  // const handleClose = () => {
  //   setShowModal(false);
  //   setSelectedTab("details");
  //   setError("");
  //   setLoading(false);

  // };

  const handleEditTeam = () => {
    // Implement edit team functionality
    toast.success("Edit team functionality will be implemented");
  };

  const handleDeleteEmployee = async (employee) => {
    
    try {
      setLoading(true);

      // Create payload for attaching employee
      const payload = {
        employeeCode: employee.employeeCode,
        departmentId: department._id,
        team:activeTeam.title,
      };

    

      // Replace this with actual API call
      const response = await detachEmployee(payload, session);
      if (response.status === "success") {
        toast.success("Employee detached successfully", {
          autoClose: 1000,
        });
        // handleClose();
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
      toast.error(error.message || "Something went wrong", {
        autoClose: 1000,
      });
    }
  };

  const handleEditEmployee = (employee) => {
    // Implement edit employee functionality
    console.log("edit", employee);
    console.log("activeTeam", activeTeam);
    console.log("department", department);

    toast.success(`Edit employee ${employee.name} details`);
  };

  const getInitials = (name) => {
    if (!name) return "??";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  return (
    <Dialog open={showModal} onOpenChange={setShowModal}>
      <DialogTrigger asChild>
        <Button
          size="icon"
          variant="outline"
          className=" h-7 w-7"
          color="secondary"
        >
          <Icon icon="heroicons:eye" className=" h-4 w-4  " />
        </Button>
      </DialogTrigger>
      <DialogContent size="full">
        <DialogHeader>
          <div className="flex items-center gap-3 p-2">
            <div className="h-12 w-12 rounded-sm border border-border grid place-content-center">
              <Icon
                icon="heroicons:user-plus"
                className="w-5 h-5 text-default-500"
              />
            </div>
            <div>
              <div className="text-lg font-semibold text-default-700 mb-1 capitalize">
                {department?.name || "Department"} - Team Management
              </div>
              <p className="text-xs text-default-500">
                Attach an existing employee to this team
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-12 gap-4 h-[calc(90vh-120px)]">
          {/* Left sidebar - Teams list */}
          <div className="col-span-4 border-r pr-4">
            <div className="font-medium text-lg mb-2 flex items-center justify-between">
              <span className="capitalize text-lg font-semibold text-default-700">
                Teams
              </span>
              <Badge variant="outline" className="font-normal">
                {department?.teams?.length || 0}
              </Badge>
            </div>
            <ScrollArea className="h-[calc(90vh-180px)]">
              {department?.teams?.map((t, index) => (
                <div
                  key={`team-${index}`}
                  className={`p-3 rounded-md mb-2 cursor-pointer transition-all ${
                    activeTeam?.title === t.title
                      ? "bg-primary/10 border border-primary/20"
                      : "hover:bg-muted"
                  }`}
                  onClick={() => handleTeamSelect(t)}
                >
                  <div className="font-medium text-default-800 flex items-center gap-2">
                    <Users className="h-4 w-4 text-primary" />
                    <span>{t.title}</span>
                  </div>
                  <div className="text-sm text-muted-foreground mt-1 flex items-center justify-between">
                    <span>Members: {t.attachedEmployees?.length || 0}</span>
                    <Badge
                      variant="outline"
                      className={`${
                        t.status === "active"
                          ? "text-green-600 bg-green-50"
                          : "text-yellow-600 bg-yellow-50"
                      }`}
                    >
                      {t.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </ScrollArea>
          </div>

          {/* Right content - Team details */}
          <div className="col-span-8">
            {activeTeam ? (
              <>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-default-700 capitalize">
                      {activeTeam.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Created on{" "}
                      {dayjs(activeTeam.createdAt).format("MMM DD, YYYY")}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleEditTeam}
                    className="flex items-center gap-1"
                  >
                    <Edit className="h-3.5 w-3.5" />
                    <span>Edit Team</span>
                  </Button>
                </div>

                <Tabs
                  defaultValue="details"
                  className="w-full"
                  onValueChange={setSelectedTab}
                >
                  <TabsList className="grid grid-cols-2 mb-4">
                    <TabsTrigger value="details">Team Details</TabsTrigger>
                    <TabsTrigger value="members">Team Members</TabsTrigger>
                  </TabsList>

                  <ScrollArea className="h-[calc(90vh-280px)]">
                    <TabsContent value="details" className="mt-0">
                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-lg font-semibold text-default-700">
                            Team Information
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label className="text-muted-foreground">
                                Team Name
                              </Label>
                              <p className="font-medium">{activeTeam.title}</p>
                            </div>
                            <div>
                              <Label className="text-muted-foreground">
                                Status
                              </Label>
                              <p>
                                <Badge
                                  variant="outline"
                                  className={`${
                                    activeTeam.status === "active"
                                      ? "text-green-600 bg-green-50"
                                      : "text-yellow-600 bg-yellow-50"
                                  }`}
                                >
                                  {activeTeam.status}
                                </Badge>
                              </p>
                            </div>
                            <div>
                              <Label className="text-muted-foreground">
                                Created At
                              </Label>
                              <p className="font-medium">
                                {dayjs(activeTeam.createdAt).format(
                                  "MMM DD, YYYY HH:mm"
                                )}
                              </p>
                            </div>
                            <div>
                              <Label className="text-muted-foreground">
                                Updated At
                              </Label>
                              <p className="font-medium">
                                {dayjs(activeTeam.updatedAt).format(
                                  "MMM DD, YYYY HH:mm"
                                )}
                              </p>
                            </div>
                            <div className="col-span-2">
                              <Label className="text-muted-foreground">
                                Department
                              </Label>
                              <p className="font-medium flex items-center gap-2">
                                <Building className="h-4 w-4 text-primary" />
                                <span>
                                  {department?.name} ({department?.code})
                                </span>
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="mt-4">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-lg font-semibold text-default-700">
                            Department Information
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label className="text-muted-foreground">
                                Department Name
                              </Label>
                              <p className="font-medium">{department?.name}</p>
                            </div>
                            <div>
                              <Label className="text-muted-foreground">
                                Department Code
                              </Label>
                              <p className="font-medium">{department?.code}</p>
                            </div>
                            <div>
                              <Label className="text-muted-foreground">
                                Series
                              </Label>
                              <p className="font-medium">
                                {department?.series}
                              </p>
                            </div>
                            <div>
                              <Label className="text-muted-foreground">
                                Status
                              </Label>
                              <p>
                                <Badge
                                  variant="outline"
                                  className={`${
                                    department?.status === "active"
                                      ? "text-green-600 bg-green-50"
                                      : "text-yellow-600 bg-yellow-50"
                                  }`}
                                >
                                  {department?.status}
                                </Badge>
                              </p>
                            </div>
                            <div>
                              <Label className="text-muted-foreground">
                                Created At
                              </Label>
                              <p className="font-medium">
                                {dayjs(department?.createdAt).format(
                                  "MMM DD, YYYY HH:mm"
                                )}
                              </p>
                            </div>
                            <div>
                              <Label className="text-muted-foreground">
                                Updated At
                              </Label>
                              <p className="font-medium">
                                {dayjs(department?.updatedAt).format(
                                  "MMM DD, YYYY HH:mm"
                                )}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="members" className="mt-0">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-medium">
                          Team Members (
                          {activeTeam.attachedEmployees?.length || 0})
                        </h3>
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex items-center gap-1"
                        >
                          <UserPlus className="h-3.5 w-3.5" />
                          <span>Add Member</span>
                        </Button>
                      </div>

                      {activeTeam.attachedEmployees &&
                      activeTeam.attachedEmployees.length > 0 ? (
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Employee</TableHead>
                              <TableHead>Email</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead className="text-right">
                                Actions
                              </TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {activeTeam.attachedEmployees.map(
                              (employee, index) => (
                                <TableRow key={`employee-${index}`}>
                                  <TableCell>
                                    <div className="flex items-center gap-2">
                                      <Avatar className="h-8 w-8">
                                        <AvatarImage src="" />
                                        <AvatarFallback>
                                          {getInitials(employee.name)}
                                        </AvatarFallback>
                                      </Avatar>
                                      <div>
                                        <p className="font-medium">
                                          {employee.name}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                          {employee.employeeCode}
                                        </p>
                                      </div>
                                    </div>
                                  </TableCell>
                                  <TableCell>{employee.email}</TableCell>
                                  <TableCell>
                                    <Badge
                                      variant="outline"
                                      className={`${
                                        employee.status === "active"
                                          ? "text-green-600 bg-green-50"
                                          : "text-yellow-600 bg-yellow-50"
                                      }`}
                                    >
                                      {employee.status}
                                    </Badge>
                                  </TableCell>
                                  <TableCell className="text-right">
                                    <div className="flex items-center justify-end gap-2">
                                      <Button
                                        variant="ghost"
                                        type="button"
                                        size="icon"
                                        className="h-8 w-8"
                                        onClick={() =>
                                          handleEditEmployee(employee)
                                        }
                                      >
                                        <Edit className="h-4 w-4" />
                                      </Button>

                                      <Button
                                        variant="ghost"
                                        type="button"
                                        size="icon"
                                        className="h-8 w-8 text-destructive hover:text-destructive/90 hover:bg-destructive/10"
                                        onClick={() =>
                                          handleDeleteEmployee(employee)
                                        }
                                      >
                                        <Trash2 className="h-4 w-4" />
                                      </Button>
                                    </div>
                                  </TableCell>
                                </TableRow>
                              )
                            )}
                          </TableBody>
                        </Table>
                      ) : (
                        <Card className="bg-muted/50">
                          <CardContent className="flex flex-col items-center justify-center py-8">
                            <Users className="h-12 w-12 text-muted-foreground mb-3" />
                            <h3 className="text-lg font-medium">
                              No Team Members
                            </h3>
                            <p className="text-muted-foreground text-center mt-1 mb-4">
                              This team doesn't have any members attached yet.
                            </p>
                            <Button className="flex items-center gap-1">
                              <UserPlus className="h-4 w-4" />
                              <span>Add First Member</span>
                            </Button>
                          </CardContent>
                        </Card>
                      )}

                      <div className="mt-6">
                        <h3 className="font-medium mb-3">
                          Available Employees
                        </h3>
                        <Accordion type="single" collapsible className="w-full">
                          <AccordionItem value="employees">
                            <AccordionTrigger className="py-2">
                              <span className="flex items-center gap-2">
                                <UserCheck className="h-4 w-4 text-primary" />
                                <span>
                                  Employee List ({employeeList?.length || 0})
                                </span>
                              </span>
                            </AccordionTrigger>
                            <AccordionContent>
                              <div className="max-h-[300px] overflow-y-auto pr-2">
                                <Table>
                                  <TableHeader>
                                    <TableRow>
                                      <TableHead>Employee</TableHead>
                                      <TableHead>Department</TableHead>
                                      <TableHead>Code</TableHead>
                                      <TableHead className="text-right">
                                        Action
                                      </TableHead>
                                    </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                    {employeeList
                                      ?.slice(0, 10)
                                      .map((employee, index) => (
                                        <TableRow
                                          key={`available-employee-${index}`}
                                        >
                                          <TableCell>
                                            <div className="flex items-center gap-2">
                                              <Avatar className="h-7 w-7">
                                                <AvatarImage src="" />
                                                <AvatarFallback>
                                                  {getInitials(employee.name)}
                                                </AvatarFallback>
                                              </Avatar>
                                              <div>
                                                <p className="font-medium">
                                                  {employee.name}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                  {employee.email}
                                                </p>
                                              </div>
                                            </div>
                                          </TableCell>
                                          <TableCell>
                                            {employee.department}
                                          </TableCell>
                                          <TableCell>
                                            {employee.employeeCode}
                                          </TableCell>
                                          <TableCell className="text-right">
                                            <Button
                                              variant="outline"
                                              size="sm"
                                              className="h-7"
                                            >
                                              Add to Team
                                            </Button>
                                          </TableCell>
                                        </TableRow>
                                      ))}
                                  </TableBody>
                                </Table>
                              </div>
                            </AccordionContent>
                          </AccordionItem>
                        </Accordion>
                      </div>
                    </TabsContent>
                  </ScrollArea>
                </Tabs>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full">
                <Users className="h-16 w-16 text-muted-foreground mb-4" />
                <h3 className="text-xl font-medium">No Team Selected</h3>
                <p className="text-muted-foreground text-center mt-2 mb-6 max-w-md">
                  Please select a team from the list to view its details and
                  manage team members.
                </p>
                {department?.teams?.length > 0 ? (
                  <Button
                    onClick={() => setActiveTeam(department.teams[0])}
                    className="flex items-center gap-2"
                  >
                    <Users className="h-4 w-4" />
                    <span>Select First Team</span>
                  </Button>
                ) : (
                  <Button className="flex items-center gap-2">
                    <Icon icon="heroicons:plus" className="h-4 w-4" />
                    <span>Create New Team</span>
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="mt-4 border-t pt-4">
          <DialogClose asChild>
            <Button variant="outline">Close</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default TeamViewModel;
