import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../../../components/ui/dialog";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import { toast } from "react-toastify";
import { updateLearner } from "../../../apis/manage-learner";
import { Loader2 } from "lucide-react";

interface Learner {
  userId: string;
  firstName: string;
  lastName: string;
  gender: boolean | null;
  phoneNumber: string | null;
  address: string | null;
  country: string | null;
  email: string;
  avatar: string;
}

interface EditLearnerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  learner: Learner | null;
  onSave: () => void;
}

export function EditLearnerModal({
  open,
  onOpenChange,
  learner,
  onSave,
}: EditLearnerModalProps) {
  const [formData, setFormData] = useState<Partial<Learner>>({
    firstName: "",
    lastName: "",
    email: "",
    gender: null,
    phoneNumber: "",
    address: "",
    country: "",
  });
  const [avatarFile, setAvatarFile] = useState<File | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string>("");

  useEffect(() => {
    if (learner && open) {
      setFormData({
        firstName: learner.firstName || "",
        lastName: learner.lastName || "",
        gender: learner.gender,
        phoneNumber: learner.phoneNumber || "",
        address: learner.address || "",
        country: learner.country || "",
        email: learner.email || "",
      });
      setAvatarPreview(learner.avatar || "");
      setAvatarFile(undefined);
    }
  }, [learner, open]); // Thêm open vào dependency để đảm bảo useEffect chạy khi modal mở

  // Validate form data
  const validateForm = () => {
    if (!formData.firstName?.trim() || !formData.lastName?.trim()) {
      toast.error("First name and last name are required");
      return false;
    }
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      toast.error("Invalid email format");
      return false;
    }
    return true;
  };

  // Handle input changes
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: keyof Learner
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: e.target.value,
    }));
  };

  // Handle gender selection
  const handleGenderChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      gender: value === "male" ? true : value === "female" ? false : null,
    }));
  };

  // Handle avatar file change
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error("Avatar file is too large (max 2MB)");
        return;
      }
      if (!file.type.startsWith("image/")) {
        toast.error("Please upload an image file");
        return;
      }
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle form submission
  const handleSubmit = async () => {
    if (!learner || !validateForm()) return;

    try {
      setIsLoading(true);
      await updateLearner(learner.userId, formData, avatarFile || undefined);
      onSave();
      toast.success("Learner updated successfully");
      onOpenChange(false);
    } catch (error) {
      toast.error("Failed to update learner");
      console.error("Error updating learner:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle modal close
  const handleClose = (isOpen: boolean) => {
    onOpenChange(isOpen);
  };

  if (!learner) {
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Error</DialogTitle>
          </DialogHeader>
          <p>No learner data available</p>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>Edit Learner</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="avatar" className="text-right">
              Avatar
            </Label>
            <div className="col-span-3 flex items-center gap-4">
              <img
                src={avatarPreview || "/default-avatar.png"}
                alt="Avatar preview"
                className="h-16 w-16 rounded-full object-cover"
              />
              <Input
                id="avatar"
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="w-full"
                disabled={isLoading}
                aria-label="Upload avatar"
              />
            </div>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="firstName" className="text-right">
              First Name
            </Label>
            <Input
              id="firstName"
              value={formData.firstName || ""}
              onChange={(e) => handleInputChange(e, "firstName")}
              className="col-span-3"
              disabled={isLoading}
              aria-label="First Name"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="lastName" className="text-right">
              Last Name
            </Label>
            <Input
              id="lastName"
              value={formData.lastName || ""}
              onChange={(e) => handleInputChange(e, "lastName")}
              className="col-span-3"
              disabled={isLoading}
              aria-label="Last Name"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="email" className="text-right">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              value={formData.email || ""}
              onChange={(e) => handleInputChange(e, "email")}
              className="col-span-3"
              disabled={isLoading}
              aria-label="Email"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="gender" className="text-right">
              Gender
            </Label>
            <Select
              value={
                formData.gender === true
                  ? "male"
                  : formData.gender === false
                  ? "female"
                  : "unknown"
              }
              onValueChange={handleGenderChange}
              disabled={isLoading}
            >
              <SelectTrigger className="col-span-3" aria-label="Gender">
                <SelectValue placeholder="Select gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
                <SelectItem value="unknown">Unknown</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="phoneNumber" className="text-right">
              Phone
            </Label>
            <Input
              id="phoneNumber"
              value={formData.phoneNumber || ""}
              onChange={(e) => handleInputChange(e, "phoneNumber")}
              className="col-span-3"
              disabled={isLoading}
              aria-label="Phone Number"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="address" className="text-right">
              Address
            </Label>
            <Input
              id="address"
              value={formData.address || ""}
              onChange={(e) => handleInputChange(e, "address")}
              className="col-span-3"
              disabled={isLoading}
              aria-label="Address"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="country" className="text-right">
              Country
            </Label>
            <Input
              id="country"
              value={formData.country || ""}
              onChange={(e) => handleInputChange(e, "country")}
              className="col-span-3"
              disabled={isLoading}
              aria-label="Country"
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => handleClose(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Save"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
