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
import { Loader2, Heart } from "lucide-react";

import { Icon } from "@iconify/react";
import { deleteSalesOrderAction_Inventory_Sales } from "@/action/inventory/inventory-action";

const DeleteOrder = ({ id,session }) => {
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const response = await deleteSalesOrderAction_Inventory_Sales(
        id,
        session
      );

      if (response.status === "success") {
        toast.success("order confirmed successfully", {
          autoClose: 1000,
        });

        setLoading(false);

        setShowModal(false);
      }
      if (response.status === "fail" || response.status === "error") {
        toast.error(response.message, {
          autoClose: 1000,
        });
        setLoading(false);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message, {
        autoClose: 1000,
      });
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          size="icon"
          variant="soft"
          color="destructive"
          className=" h-7 w-7"
          onClick={() => setShowModal(true)}
        >
          <Icon icon="heroicons:trash" className="h-4 w-4" />
        </Button>
      </DialogTrigger>

      {showModal && (
        <DialogContent size="lg">
          <DialogHeader>
            <div className="flex items-center gap-3 p-2">
              <div className="h-12 w-12 rounded-sm border border-border grid place-content-center">
                <Icon
                  icon="heroicons:square-3-stack-3d"
                  className="w-5 h-5 text-default-500"
                />
              </div>
              <div>
                <div className="text-base font-semibold text-default-700  mb-1">
                  Confirm Order
                </div>
              </div>
            </div>
          </DialogHeader>

          <div className="text-sm text-default-500  space-y-4">
            <p>
              Are you sure you want to delete this order? This action cannot be
              undone.
            </p>
          </div>

          {/* Footer */}
          <DialogFooter className="flex justify-center">
            <DialogClose asChild>
              <Button variant="outline" type="button">
                Cancel
              </Button>
            </DialogClose>

            {loading ? (
              <Button>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Please wait ...
              </Button>
            ) : (
              <Button type="button" onClick={handleSubmit}>
                Confirm Order
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
};

export default DeleteOrder;
