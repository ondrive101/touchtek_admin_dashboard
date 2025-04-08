"use client";

import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { UploadCloud, Upload } from "lucide-react";
import { Switch } from "@/components/ui/switch";

import BasicDataTable from "./table";

import { Icon } from "@iconify/react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import day from "dayjs";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const Index = ({ session, customer }) => {
  return (
    <>
      <Card className="rounded-xl shadow-none mt-6">
        <CardContent className="p-4 pt-8">
          <BasicDataTable customerList={[]} session={session} />
        </CardContent>
      </Card>
    </>
  );
};

export default Index;
