"use client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Icon } from "@iconify/react";
import { Input } from "@/components/ui/input";
import Flatpickr from "react-flatpickr";
import { Label } from "@/components/ui/label";
import { Euro, Plus, Trash2, Upload } from "lucide-react";
import UserDetails from "./forms/UserDetails";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import Link from "next/link";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Breadcrumbs, BreadcrumbItem } from "@/components/ui/breadcrumbs";
import { Loader2, Heart } from "lucide-react";
import React, { useState } from "react";
import { toast } from "react-hot-toast";
import { ModalComponent } from "@/components/ui/modalBox";
import {
  createNewSellerAction_Purchase,
  createNewOrderAction_Purchase,
} from "@/action/purchase/purchase-action";

const createOrder = ({ sellerList, productList, session }) => {
  const [showModal, setShowModal] = React.useState(false);
  const [formData, setFormData] = useState({});
  const [seller, setSeller] = useState(null);
  const [clickedButton, setClickedButton] = useState(null);
  const [loading, setLoading] = useState(false);
  const [subTotal, setSubTotal] = useState(0);
  const router = useRouter();
  const [items, setItems] = useState([
  ]);

  const handleInputChange = (name, value, type) => {
    if (type === "select-one") {
      const selectedValue = value;

      if (name === "role") {
        setFormData({
          ...formData,
          role: selectedValue,
        });
      }
    }

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleClose = () => {
    setShowModal(false);
    setClickedButton(null);
    setFormData({});
    setSeller({});
    setLoading(false);
    setItems([
    ]);
    setSubTotal(0);
  };

  const handleSubmit = async () => {
    if (clickedButton === "add-seller") {
      // //check all field must present and not empty
      if (
        formData.name === undefined ||
        formData.address === undefined ||
        formData.pincode === undefined ||
        formData.state === undefined
      ) {
        toast.error("All fields are required", {
          autoClose: 1000,
        });
        return;
      }

      try {
        setLoading(true);
        const response = await createNewSellerAction_Purchase(
          formData,
          session
        );
        if (response.status === "success") {
          toast.success("Seller created successfully", {
            autoClose: 1000,
          });
          handleClose();
        }
        if (response.status === "fail") {
          toast.error(response.message, {
            autoClose: 1000,
          });
          setLoading(false);
        }
      } catch (error) {
        console.log(error);
        toast.error(error.response.data.msg, {
          autoClose: 1000,
        });
      }
    }
  };

  const addItem = () => {
    setItems([
      ...items,
      {
        id: items.length + 1,
        item: "",
        itemCode:"",
        itemSkuCode:"",
        quantity: 1,
        unit: "pcs",
        rate: 0,
        amountBT: 0,
      },
    ]);
  };

  const removeItem = (id) => {
    setItems(items.filter((item) => item.id !== id));
  };

  const handleItemChange = (id, field, value) => {
    // Update the item with the new field value
    const updatedItems = items.map((item) => {
      if (item.id === id) {
        const updatedItem = { ...item, [field]: value };
        if (field === "item") {
          // find item from product list
          const product = productList.find(
            (item) => item.productName === value
          );
          updatedItem.itemCode = product?.productCode;
          updatedItem.itemSkuCode = product?.skucode;
        }

        // Recalculate amount for this item based on quantity and rate
        updatedItem.amountBT = updatedItem.quantity * updatedItem.rate;
        return updatedItem;
      }
      return item;
    });

    // Update the items list
    setItems(updatedItems);

    // Recalculate subtotal
    const subtotal = updatedItems.reduce(
      (total, item) => total + item.amountBT,
      0
    );
    setSubTotal(subtotal);
  };

  return (
    <div>
      <Breadcrumbs>
        <BreadcrumbItem>Orders</BreadcrumbItem>
        <BreadcrumbItem>Create New Order</BreadcrumbItem>
      </Breadcrumbs>
      <div className="invoice-wrapper mt-6 ">
        <div className="grid grid-cols-12 gap-6">
          <Card className="col-span-12 xl:col-span-12 ">
            <CardHeader className="sm:flex-row sm:items-center gap-3">
              <div className="flex-1 text-xl font-medium text-default-700 whitespace-nowrap">
                Create Purchase Order
              </div>
              <div className="flex-none flex items-center gap-4">
                <Button>
                  Save As PDF{" "}
                  <Icon
                    icon="heroicons:document-text"
                    className="w-5 h-5 ltr:ml-2 rtl:mr-2"
                  />
                </Button>
                <Button
                  className="border-default-300 group"
                  size="icon"
                  variant="outline"
                >
                  <Icon
                    icon="heroicons:printer"
                    className="w-5 h-5 text-default-300 group-hover:text-default-50 dark:group-hover:text-primary-foreground"
                  />
                </Button>
                <Button
                  className="border-default-300 group"
                  size="icon"
                  variant="outline"
                >
                  <Icon
                    icon="heroicons:arrow-path"
                    className="w-5 h-5 text-default-300 group-hover:text-default-50 dark:group-hover:text-primary-foreground"
                  />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="mt-8 flex justify-between flex-wrap gap-4">
                <div className="w-full 2xl:max-w-[400px] space-y-2">
                  <div className="text-base font-semibold text-default-800 pb-1">
                    Order To:
                  </div>

                  <div>
                    <Label htmlFor="select-seller" className="mb-3">
                      Seller
                    </Label>
                    <Select
                      id="select-seller"
                      className="text-xs"
                      onValueChange={(data) => {
                        const sellerData = sellerList?.find(
                          (seller) => seller._id === data
                        );
                        setSeller(sellerData);
                      }}
                    >
                      <SelectTrigger className="rounded h-9 pr-1 [&>svg]:h-4 [&>svg]:w-4 [&>svg]:mt-1">
                        <SelectValue placeholder="Select Seller" />
                      </SelectTrigger>
                      <SelectContent>
                        {sellerList?.map((seller) => (
                          <SelectItem key={seller._id} value={seller._id}>
                            {seller.sellerName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {seller?.sellerName && (
                    <>
                      <div>
                        <Label htmlFor="stater" className="mb-3">
                          State
                        </Label>
                        <Input
                          id="state"
                          type="text"
                          value={seller?.state}
                          disabled
                        />
                      </div>
                      {/* pincode */}
                      <div>
                        <Label htmlFor="pincode" className="mb-3">
                          Pincode
                        </Label>
                        <Input
                          id="pincode"
                          type="text"
                          value={seller?.pincode}
                          disabled
                        />
                      </div>
                    </>
                  )}

                  <div className="flex items-center gap-1.5 pt-2">
                    <Button
                      onClick={async () => {
                        setClickedButton("add-seller");
                        setShowModal(true);
                      }}
                      className="w-5 h-5 rounded-md bg-transparent hover:bg-transparent p-0"
                      variant="outline"
                    >
                      <Plus className="w-3.5 h-3.5 text-default-500" />
                    </Button>
                    <span className="text-xs font-medium text-default-600">
                      Add New Seller
                    </span>
                  </div>
                </div>
              </div>
              <div className="rounded-md mt-9">
                <div className="overflow-x-auto">
                  <Table className="border">
                    <TableHeader>
                      <TableRow>
                        <TableHead className="ltr:text-center rtl:text-center">
                          Item
                        </TableHead>
                        <TableHead className="ltr:text-center rtl:text-center">
                          Quantity
                        </TableHead>
                        <TableHead className="ltr:text-center rtl:text-center">
                          Rate
                        </TableHead>
                        <TableHead className="ltr:text-center rtl:text-center">
                          Total
                        </TableHead>
                        <TableHead className="ltr:last:text-center rtl:last:text-center">
                          Action
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {items.map((item) => (
                        <TableRow key={item.id} className="border-none">
                          <TableCell className="p-2 min-w-[220px]">
                            <Select
                              id="item"
                              className="text-xs"
                              value={item.item}
                              onValueChange={(value) =>
                                handleItemChange(item.id, "item", value)
                              }
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select Item" />
                              </SelectTrigger>
                              <SelectContent>
                                {productList.map((product, index) => (
                                  <SelectItem
                                    key={index}
                                    value={product.productName}
                                  >
                                    {product.productName}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell className="p-2  w-[140px] max-w-[140px]">
                            <div className="max-w-[130px] flex">
                              <Input
                                value={item.quantity}
                                onChange={(e) =>
                                  handleItemChange(
                                    item.id,
                                    "quantity",
                                    e.target.value
                                  )
                                }
                                className="w-[70px] appearance-none accent-transparent rounded ltr:rounded-r-none ltr:border-r-0 rtl:rounded-l-none rtl:border-l-0"
                                type="number"
                              />
                              <Select
                                value={item.unit}
                                onValueChange={(value) =>
                                  handleItemChange(item.id, "unit", value)
                                }
                                className="ltr:rounded-l-none ltr:border-l-[0px] rtl:rounded-r-none rtl:border-r-[0px] text-xs"
                              >
                                <SelectTrigger className="rounded ltr:rounded-l-none rtl:rounded-r-none h-9 pr-1 [&>svg]:h-4 [&>svg]:w-4 [&>svg]:mt-1">
                                  <SelectValue placeholder="pcs" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pcs">pcs</SelectItem>
                                  {/* <SelectItem value="kg">kg</SelectItem> */}
                                </SelectContent>
                              </Select>
                            </div>
                          </TableCell>
                          <TableCell className="p-2  w-[85px] max-w-[85px]">
                            <div className="max-w-[80px]">
                              <Input
                                type="number"
                                name="rate"
                                id="rate"
                                onChange={(e) =>
                                  handleItemChange(
                                    item.id,
                                    "rate",
                                    e.target.value
                                  )
                                }
                                className="text-center font-medium text-default-900 rounded"
                              />
                            </div>
                          </TableCell>
                          <TableCell className="p-2  w-[110px] max-w-[110px]">
                            <div className="max-w-[100px]">
                              <Input
                                type="text"
                                name="amountBT"
                                value={item.amountBT}
                                id="amountBT"
                                disabled
                                className="text-center font-medium text-default-900 rounded"
                              />
                            </div>
                          </TableCell>
                          <TableCell className="p-2  last:text-center w-[150px] max-w-[150px]">
                            <Button
                              size="icon"
                              variant="outline"
                              color="destructive"
                              className=" h-7 w-7 border-none"
                            >
                              <Trash2
                                className="w-5 h-5"
                                onClick={() => removeItem(item.id)}
                              />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 mt-4">
                  <div className="flex-1">
                    <Button
                      onClick={addItem}
                      className="w-5 h-5 rounded-md bg-transparent hover:bg-transparent p-0"
                      variant="outline"
                    >
                      <Plus className="w-3.5 h-3.5 text-default-500" />
                    </Button>
                    <span className="text-xs font-medium text-default-600">
                      {" "}
                      Add More Fields
                    </span>
                  </div>
                  <div className="flex-none flex flex-col sm:items-end gap-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3">
                      <div className="text-sm font-medium text-default-600">
                        Sub Total:
                      </div>
                      <Input
                        value={subTotal}
                        disabled
                        className="text-xs font-medium  text-default-900 rounded w-full sm:w-[148px]"
                      />
                    </div>
                  </div>
                </div>

                {/* Grand Total and Rounded Total */}
              </div>
            </CardContent>
            <CardFooter className="flex-wrap justify-end gap-4">
              {loading ? (
                <Button>
                  <Loader2 className="h-5 w-5 ltr:mr-2 rtl:ml-2 animate-spin" />
                  Please wait...
                </Button>
              ) : (
                <Button
                  type="button"
                  className="group hover:bg-default-200 hover:text-default-900 font-semibold whitespace-nowrap"
                  onClick={async () => {
                    if (!seller) {
                      return toast.error("Please select a seller");
                    }
                    if (items.length === 0) {
                      return toast.error("Please add at least one item");
                    }
                    if (subTotal === 0) {
                      return toast.error("subtotal cannot be zero");
                    }

                    try {
                      const obj = {
                        items,
                        subTotal,
                        seller,
                      };
                      setLoading(true);
                      const response = await createNewOrderAction_Purchase(
                        obj,
                        session
                      );
                      if (response.status === "success") {
                        toast.success("Order created successfully", {
                          autoClose: 1000,
                        });
                        handleClose();
                        router.replace("/purchase/orders");
                      }
                      if (response.status === "fail") {
                        toast.error(response.message, {
                          autoClose: 1000,
                        });
                        setLoading(false);
                      }
                    } catch (error) {
                      console.log(error);
                      toast.error(error.response.data.msg, {
                        autoClose: 1000,
                      });
                    }
                  }}
                >
                  Create Order
                </Button>

              )}

            </CardFooter>
          </Card>
        </div>
      </div>
      <ModalComponent
        showModal={showModal}
        handleClose={handleClose}
        handleConfirm={handleSubmit}
        handleOk={handleClose}
        title={clickedButton === "add-seller" ? "Add New Seller" : null}
        buttonText={clickedButton === "add-seller" ? "Add" : "Save"}
        loading={loading}
        size="sm"
        message={
          clickedButton === "add-seller" ? (
            <div>
              <div>
                <UserDetails
                  handleInputChange={handleInputChange}
                  name="name"
                  description="Enter name"
                  lable="Name"
                  type="text"
                />
              </div>
              <div>
                <UserDetails
                  handleInputChange={handleInputChange}
                  name="address"
                  description="Enter address"
                  lable="Address"
                  type="text"
                />
              </div>
              <div className="flex justify-between gap-2">
                <UserDetails
                  handleInputChange={handleInputChange}
                  name="pincode"
                  description="Enter pincode"
                  lable="Pincode"
                  type="number"
                />
                <UserDetails
                  handleInputChange={handleInputChange}
                  name="state"
                  description="Enter state"
                  lable="State"
                  type="text"
                />
              </div>
            </div>
          ) : null
        }
      />
    </div>
  );
};

export default createOrder;
