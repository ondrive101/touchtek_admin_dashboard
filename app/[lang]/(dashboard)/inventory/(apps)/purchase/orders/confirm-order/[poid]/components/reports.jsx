"use client"

import { Docs } from "@/components/svg";
import { Card } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";
import { Fragment } from "react";
import { Badge } from "@/components/ui/badge";
const ReportsCard = ({ order }) => {

  return (
    <Fragment>
      <Card className="rounded-lg p-4 xl:p-2 xl:py-6 2xl:p-6  flex flex-col items-center 2xl:min-w-[168px]">
        <div>
          <span className={`h-12 w-12 rounded-full flex justify-center items-center bg-${"success"}/10`}>
            {<Docs className="w-6 h-6 text-success" />}
          </span>
        </div>
        <div className="mt-4 text-center">
          <div className="text-base font-medium text-default-600">Items</div>
          <div className={`text-3xl font-semibold text-success mt-1`}>{order?.items.length}</div>

        </div>
      </Card>
      <Card className="rounded-lg p-4 xl:p-2 xl:py-6 2xl:p-6  flex flex-col items-center 2xl:min-w-[168px]">
        <div>
          <span className={`h-12 w-12 rounded-full flex justify-center items-center bg-${"primary"}/10`}>
            {<Docs className="w-6 h-6 text-primary" />}
          </span>
        </div>
        <div className="mt-4 text-center">
          <div className="text-base font-medium text-default-600">Order Total</div>
          <div className={`text-3xl font-semibold text-primary mt-1`}>{order?.subTotal}</div>

        </div>
      </Card>
      <Card className="rounded-lg p-4 xl:p-2 xl:py-6 2xl:p-6  flex flex-col items-center 2xl:min-w-[168px]">
        <div>
          <span className={`h-12 w-12 rounded-full flex justify-center items-center bg-${"primary"}/10`}>
            {<Docs className="w-6 h-6 text-" />}
          </span>
        </div>
        <div className="mt-4 text-center">
          <div className="text-base font-medium text-default-600">Status</div>
          <div className={`text-3xl font-semibold text-primary mt-1 capitalize`}>   <Badge
            variant="soft"
            color={
              (order?.status === "in-progress" && "destructive") ||
              (order?.status === "completed" && "success")
            }
            className=" capitalize"
          >
            {order?.status}
          </Badge></div>

        </div>
      </Card>

    </Fragment>
  );
};

export default ReportsCard;