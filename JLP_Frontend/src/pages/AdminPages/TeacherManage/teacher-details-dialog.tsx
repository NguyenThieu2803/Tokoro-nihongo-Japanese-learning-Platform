import { Avatar, AvatarImage } from "../../../components/ui/avatar";
import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";

interface Teacher {
  teacherId: string;
  user: {
    userId: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string | null;
    address: string | null;
    country: string | null;
  };
  cccd: string[];
  certificate: string[];
  status: string;
  submittedAt: string;
  reviewedAt: string | null;
}
const SECURITYIMAGE = import.meta.env.VITE_API_BASE_URL;

interface TeacherDetailsDialogProps {
  teacher: Teacher | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TeacherDetailsDialog({
  teacher,
  open,
  onOpenChange,
}: TeacherDetailsDialogProps) {
  if (!teacher) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Teacher Information</DialogTitle>
          <DialogDescription>
            Teacher information details for {teacher.user.firstName}{" "}
            {teacher.user.lastName}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="flex items-center gap-4">
            <Avatar className="w-16 h-16">
              <AvatarImage
                src={
                  "https://1.bp.blogspot.com/-LjgFJBMTmeM/YZ-UJ2Mdb-I/AAAAAAAACMk/3iYczLi5BTQefjXjnJsNtaSYlP-A2jO6wCLcBGAsYHQ/s1200/2a.jpg"
                }
                alt={`${teacher.user.firstName} ${teacher.user.lastName}`}
              />
            </Avatar>
            <div>
              <h3 className="text-lg font-medium">
                {teacher.user.firstName} {teacher.user.lastName}
              </h3>
              <p className="text-sm text-muted-foreground">
                {teacher.user.email}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-4">
            <div>
              <p className="text-sm font-medium">Email</p>
              <p className="text-sm">{teacher.user.email}</p>
            </div>
            <div>
              <p className="text-sm font-medium">Phone</p>
              <p className="text-sm">
                {teacher.user.phoneNumber || "No phone number"}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium">Address</p>
              <p className="text-sm">{teacher.user.address || "No address"}</p>
            </div>
            <div>
              <p className="text-sm font-medium">Nation</p>
              <p className="text-sm">{teacher.user.country || "No nation"}</p>
            </div>
            <div>
              <p className="text-sm font-medium">Status</p>
              <p className="text-sm">
                {teacher.status === "APPROVED" ? (
                  <Badge className="bg-green-100 text-green-800">
                    Approved
                  </Badge>
                ) : teacher.status === "PENDING" ? (
                  <Badge
                    variant="outline"
                    className="bg-yellow-100 text-yellow-800"
                  >
                    Pending
                  </Badge>
                ) : (
                  <Badge
                    variant="outline"
                    className="bg-gray-100 text-gray-800 hover:bg-gray-100"
                  >
                    {teacher.status}
                  </Badge>
                )}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium">Date the Request was Sent</p>
              <p className="text-sm">
                {new Date(teacher.submittedAt).toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium">Approval Date</p>
              <p className="text-sm">
                {teacher.reviewedAt
                  ? new Date(teacher.reviewedAt).toLocaleString()
                  : "Not approved yet"}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium">CCCD</p>
              <div className="text-sm">
                {teacher.cccd.length > 0 ? (
                  teacher.cccd.map((photo, index) => (
                    <p key={index}>
                      <a
                        href={`${SECURITYIMAGE}${photo}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        View CCCD Photo {index + 1}
                      </a>
                    </p>
                  ))
                ) : (
                  <p>No photos</p>
                )}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium">Certificate</p>
              <div className="text-sm">
                {teacher.certificate.length > 0 ? (
                  teacher.certificate.map((cert, index) => (
                    <p key={index}>
                      <a
                        href={`${SECURITYIMAGE}${cert}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        View Certificate {index + 1}
                      </a>
                    </p>
                  ))
                ) : (
                  <p>No certificates</p>
                )}
              </div>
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
