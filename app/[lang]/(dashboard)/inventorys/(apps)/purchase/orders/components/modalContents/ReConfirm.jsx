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
import { Loader2, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "react-hot-toast";

import { Icon } from "@iconify/react";

import { reConfirmPurchaseOrderAction_Inventory_Purchase } from "@/action/inventory/inventory-action";

const Modal = ({ session, id }) => {
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const response = await reConfirmPurchaseOrderAction_Inventory_Purchase(
        id,
        session
      );

      if (response.status === "success") {
        toast.success("order created successfully", {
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
          className=" h-7 w-7"
          onClick={() => setShowModal(true)}
        >
          <Icon icon="heroicons:arrow-path" className="h-4 w-4" />
        </Button>
      </DialogTrigger>

      {showModal && (
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-base font-medium ">
              Are you absolutely sure?
            </DialogTitle>
          </DialogHeader>

          <div className="text-sm text-default-500  space-y-4">
            <p>
              This action cannot be undone. This will convert confirm order into
              pendig state and all action will be revert.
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
              <Button type="button">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Loading ...
            </Button>
            ) : (
              <Button type="button" onClick={handleSubmit}>
                Confirm
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
};

export default Modal;
