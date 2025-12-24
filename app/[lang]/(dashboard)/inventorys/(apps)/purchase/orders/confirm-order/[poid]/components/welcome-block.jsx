"use client"
import Image from "next/image";
import admin from "@/public/images/all-img/admin.png"

const WelcomeBlock = ({ seller }) => {
  return (
    <div className="w-full h-full bg-primary rounded-md  flex p-6 relative " >
      <div className="flex-1 ">
        <div className="text-lg md:text-2xl font-semibold text-primary-foreground mb-6">
          {/* <span className="text-default-800 dark:text-default-300 underline">Seller Details</span> <br /> */}
          <span className="text-default-800 dark:text-default-300 text-xl">Name: {seller?.name}</span> <br />

        </div>

        <div className=" flex flex-col gap-4 sm:flex-row ">
          <div

            className="flex items-center w-full max-w-[130px] p-3 rounded bg-primary-foreground/10 shadow backdrop-blur-sm"
          >
            <div className="flex-1">
              <div className="text-xs font-semibold text-primary-foreground/80">State</div>
              <div className="text-lg font-semibold text-primary-foreground">{seller?.state}</div>
            </div>
          </div>
          <div

            className="flex items-center w-full max-w-[130px] p-3 rounded bg-primary-foreground/10 shadow backdrop-blur-sm"
          >
            <div className="flex-1">
              <div className="text-xs font-semibold text-primary-foreground/80">Pincode</div>
              <div className="text-lg font-semibold text-primary-foreground">{seller?.pincode}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 ltr:right-4 rtl:left-4 ltr:md:right-[30%] rtl:md:left-[30%] ltr:md:bottom-5 ltr:2xl:right-10 rtl:2xl:left-10 w-[100px] ">
        <Image src={admin} alt="user" className="w-full h-full object-cover" />
      </div>

    </div>
  );
};

export default WelcomeBlock;