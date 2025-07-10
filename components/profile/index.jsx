"use client";
import * as React from "react";
import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { User, Lock, LogOut, Pencil, Network } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import ProfileInformation from "./personal-information";
import { Card, CardContent } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { getUserProfile } from "@/action/reqQ/controller";

const Profile = () => {
  const isActive = true;
  const session = useSession();
  const [profile, setProfile] = useState(null);


  console.log(session)


  const {
    data: profileData,
    isLoading: profileLoading,
    error: profileError,
    refetch: profileRefetch,
  } = useQuery({
    queryKey: ["profile-Query", session],
    queryFn: () => getUserProfile(session?.data),
    enabled: !!session,
  });

  useEffect(() => {
    if (profileData) {
      console.log("profileData", profileData?.data);
      // setProfile(profileData?.data);
    }
  }, [profileData]);

  return (
    <>
    
      <Card className="flex items-center justify-center p-4 md:p-6">
      <CardContent className="md:flex-row w-full rounded-3xl overflow-hidden shadow-sm border border-gray-100 bg-white">
  <div className="flex flex-col md:flex-row w-full bg-white rounded-3xl overflow-hidden">
    <div className="w-full md:w-64 flex flex-col items-center py-10 space-y-6 flex-shrink-0 border-b md:border-b-0 md:border-r">
      <div className="relative">
        <Image
          src={session?.user?.image}
          alt={session?.user?.name ?? ""}
          width={96}
          height={96}
          className="rounded-full object-cover"
        />
        <div className="absolute bottom-0 right-0 bg-orange-400 p-2 rounded-full border-2 border-white cursor-pointer">
          <Pencil className="h-3 w-3 text-white" />
        </div>
      </div>
      <div className="text-center">
        <p className="font-bold text-sm text-gray-900">Roland Donald</p>
        <p className="text-xs text-gray-500 mt-1">Cashier</p>
      </div>
      <nav className="w-full mt-6 space-y-3 px-6">
        <Button
          variant="ghost"
          className={cn(
            "w-full flex items-center justify-start space-x-2 rounded-full py-2 px-4 text-xs font-semibold h-auto",
            isActive
              ? "bg-orange-100 text-orange-600 hover:bg-orange-200 hover:text-orange-700"
              : "text-gray-500 hover:bg-gray-100 hover:text-gray-600",
            false &&
              "text-gray-400 cursor-not-allowed hover:bg-transparent hover:text-gray-400"
          )}
          disabled={false}
        >
          <User className="h-4 w-4" />
          <span>Personal Information</span>
        </Button>
      </nav>
    </div>

    {/* 👇 Wrap ProfileInformation inside the same div */}
    <div className="flex-1">
      <ProfileInformation />
    </div>
  </div>
</CardContent>

      </Card>
     
    </>
  );
};

export default Profile;
