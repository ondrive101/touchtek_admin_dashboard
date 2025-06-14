"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const Main = ({ session }) => {
  return (
    <div className=" space-y-5">
      <div className="flex items-center justify-between">
        <div className="text-xl font-medium text-default-800">
          Customers View
        </div>
        <div className="flex items-center space-x-4"></div>
      </div>
    </div>
  );
};

export default Main;
