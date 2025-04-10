"use client"
import { Breadcrumbs, BreadcrumbItem } from "@/components/ui/breadcrumbs";
const TaskBreadCrumbs = () => {
  return (
    <Breadcrumbs>
      <BreadcrumbItem>Manage</BreadcrumbItem>
      <BreadcrumbItem>Users</BreadcrumbItem>
      <BreadcrumbItem>Teams</BreadcrumbItem>
    </Breadcrumbs>
  );
};

export default TaskBreadCrumbs;