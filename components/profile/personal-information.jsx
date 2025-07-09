
import { Calendar, CheckCircle } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const profileSchema = z.object({
  gender: z.enum(["male", "female"]),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  address: z.string().min(1, "Address is required"),
  phone: z.string().min(1, "Phone number is required"),
  dob: z.string().min(1, "Date of birth is required"),
  location: z.string().min(1, "Location is required"),
  postalCode: z.string().min(1, "Postal code is required"),
});

export default function ProfileForm() {
  const form = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      gender: "male",
      firstName: "Roland",
      lastName: "Donald",
      email: "rolandDonald@mail.com",
      address: "3605 Parker Rd.",
      phone: "(405) 555-0128",
      dob: "1 Feb, 1995",
      location: "atlanta",
      postalCode: "30301",
    },
  });

  const onSubmit = (data) => {
    console.log(data);
  };

  return (
    <div className="bg-white flex-1 p-8">
      <h2 className="font-semibold text-gray-900 text-sm mb-6">
        Personal Information
      </h2>
      <Form {...form}>
        <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
          <FormField
            control={form.control}
            name="gender"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <RadioGroup
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    className="flex items-center space-x-6 text-xs text-gray-700 font-semibold"
                  >
                    <FormItem className="flex items-center space-x-2">
                      <FormControl>
                        <RadioGroupItem value="male" id="male" />
                      </FormControl>
                      <Label htmlFor="male" className="font-semibold cursor-pointer">
                        Male
                      </Label>
                    </FormItem>
                    <FormItem className="flex items-center space-x-2">
                      <FormControl>
                        <RadioGroupItem value="female" id="female" />
                      </FormControl>
                      <Label htmlFor="female" className="font-semibold cursor-pointer">
                        Female
                      </Label>
                    </FormItem>
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex flex-col sm:flex-row sm:space-x-6 space-y-6 sm:space-y-0">
            <FormField
              control={form.control}
              name="firstName"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormLabel className="block text-xs text-gray-500 font-semibold mb-1">First Name</FormLabel>
                  <FormControl>
                    <Input className="w-full bg-gray-100 text-gray-700 text-xs rounded-lg py-2 px-3 focus:outline-none border-transparent focus:border-orange-400 focus:ring-0 h-auto" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="lastName"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormLabel className="block text-xs text-gray-500 font-semibold mb-1">Last Name</FormLabel>
                  <FormControl>
                    <Input className="w-full bg-gray-100 text-gray-700 text-xs rounded-lg py-2 px-3 focus:outline-none border-transparent focus:border-orange-400 focus:ring-0 h-auto" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="block text-xs text-gray-500 font-semibold mb-1">Email</FormLabel>
                <div className="flex items-center space-x-3">
                  <FormControl>
                    <Input type="email" className="flex-1 bg-gray-100 text-gray-700 text-xs rounded-lg py-2 px-3 focus:outline-none border-transparent focus:border-orange-400 focus:ring-0 h-auto" {...field} />
                  </FormControl>
                  <div className="flex items-center space-x-1 text-green-500 text-xs font-semibold">
                    <CheckCircle className="h-4 w-4" />
                    <span>Verified</span>
                  </div>
                </div>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="block text-xs text-gray-500 font-semibold mb-1">Address</FormLabel>
                <FormControl>
                  <Input className="w-full bg-gray-100 text-gray-700 text-xs rounded-lg py-2 px-3 focus:outline-none border-transparent focus:border-orange-400 focus:ring-0 h-auto" {...field} />
                </FormControl>
              </FormItem>
            )}
          />

          <div className="flex flex-col sm:flex-row sm:space-x-6 space-y-6 sm:space-y-0">
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormLabel className="block text-xs text-gray-500 font-semibold mb-1">Phone Number</FormLabel>
                  <FormControl>
                    <Input type="tel" className="w-full bg-gray-100 text-gray-700 text-xs rounded-lg py-2 px-3 focus:outline-none border-transparent focus:border-orange-400 focus:ring-0 h-auto" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="dob"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormLabel className="block text-xs text-gray-500 font-semibold mb-1">Date of Birth</FormLabel>
                  <div className="relative">
                    <FormControl>
                      <Input readOnly className="w-full bg-gray-100 text-gray-700 text-xs rounded-lg py-2 px-3 pr-8 focus:outline-none border-transparent focus:border-orange-400 focus:ring-0 h-auto" {...field} />
                    </FormControl>
                    <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 transform text-gray-400 h-4 w-4 pointer-events-none" />
                  </div>
                </FormItem>
              )}
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:space-x-6 space-y-6 sm:space-y-0">
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormLabel className="block text-xs text-gray-500 font-semibold mb-1">Location</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full bg-gray-100 text-gray-700 text-xs rounded-lg py-2 px-3 focus:outline-none border-transparent focus:border-orange-400 focus:ring-0 h-auto text-left">
                        <SelectValue placeholder="Select a location" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="atlanta">Atlanta, USA</SelectItem>
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="postalCode"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormLabel className="block text-xs text-gray-500 font-semibold mb-1">Postal Code</FormLabel>
                  <FormControl>
                    <Input className="w-full bg-gray-100 text-gray-700 text-xs rounded-lg py-2 px-3 focus:outline-none border-transparent focus:border-orange-400 focus:ring-0 h-auto" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
          
          <div className="flex space-x-4 pt-2">
            <Button type="button" variant="outline" className="flex-1 border-orange-400 text-orange-500 text-xs font-semibold rounded-lg py-2 hover:bg-orange-50 hover:text-orange-600 transition h-auto">Discard Changes</Button>
            <Button type="submit" className="flex-1 bg-orange-500 text-white text-xs font-semibold rounded-lg py-2 hover:bg-orange-600 transition h-auto">
              Save Changes
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
