import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "../../../components/ui/avatar";
import { Button } from "../../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";
import { Label } from "../../../components/ui/label";
import { MapPin, BinaryIcon as NonBinary, Mail, Phone } from "lucide-react";

// Cập nhật interface Learner dựa trên dữ liệu API thực tế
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

interface ViewLearnerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  learner: Learner | null;
}

export function ViewLearnerModal({
  open,
  onOpenChange,
  learner,
}: ViewLearnerModalProps) {
  if (!learner) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Learner information</DialogTitle>
          <DialogDescription>Learner information details</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="flex justify-center mb-4">
            <Avatar className="h-24 w-24">
              <AvatarImage
                src={learner.avatar}
                alt={`${learner.lastName} ${learner.firstName}`}
              />
              <AvatarFallback className="text-2xl">
                {(learner.lastName || learner.firstName)?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-muted-foreground">Last name</Label>
              <div className="font-medium">{learner.lastName || "No name"}</div>
            </div>
            <div>
              <Label className="text-muted-foreground">First name</Label>
              <div className="font-medium">
                {learner.firstName || "Unknown"}
              </div>
            </div>
          </div>

          <div>
            <Label className="text-muted-foreground">Email</Label>
            <div className="font-medium flex items-center gap-1">
              <Mail className="h-4 w-4 text-muted-foreground" />
              {learner.email}
            </div>
          </div>

          <div>
            <Label className="text-muted-foreground">Phone number</Label>
            <div className="font-medium flex items-center gap-1">
              <Phone className="h-4 w-4 text-muted-foreground" />
              {learner.phoneNumber || "Not provided"}
            </div>
          </div>

          <div>
            <Label className="text-muted-foreground">Address</Label>
            <div className="font-medium flex items-center gap-1">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              {learner.address || "Not provided"}
            </div>
          </div>

          <div>
            <Label className="text-muted-foreground">Nation</Label>
            <div className="font-medium">
              {learner.country || "Not provided"}
            </div>
          </div>

          <div>
            <Label className="text-muted-foreground">Gender</Label>
            <div className="font-medium flex items-center gap-1">
              <NonBinary className="h-4 w-4 text-muted-foreground" />
              {learner.gender === true
                ? "Male"
                : learner.gender === false
                ? "Female"
                : "Not provided"}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
