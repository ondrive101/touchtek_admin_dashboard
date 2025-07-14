import { SiteLogo, TouchtekLogo } from "@/components/svg";
import { useSidebar } from "@/store";
import React from "react";

const SidebarLogo = ({ hovered }) => {
  const { sidebarType, setCollapsed, collapsed } = useSidebar();
  return (
    <div className="px-4 py-4 ">
      <div className=" flex items-start">
        <div className="flex flex-1 items-start gap-x-3  ">
    
          {/* {(collapsed || hovered) && <SiteLogo className="h-6 w-12 " />} */}
          {(!collapsed || hovered) && <TouchtekLogo className="w-full h-8" />}
        </div>
        {sidebarType === "classic" && (!collapsed || hovered) && (
          <div className="flex-none lg:block hidden">
            <div
              onClick={() => setCollapsed(!collapsed)}
              className={`h-4 w-4 border-[1.5px] border-default-900 dark:border-default-200 rounded-full transition-all duration-150
          ${
            collapsed
              ? ""
              : "ring-2 ring-inset ring-offset-4 ring-default-900  bg-default-900  dark:ring-offset-default-300"
          }
          `}
            ></div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SidebarLogo;
