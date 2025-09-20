import type React from "react";
import { useState, useEffect } from "react";
import { Button } from "../../../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../../components/ui/Card";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { Upload, X, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "../../../components/ui/alert";
import { useNavigate } from "react-router-dom";
import {
  submitRequestToBecomeTeacher,
  getListRequestToBecomeTeacher,
} from "../../../apis/become-teacher";
import { toast } from "react-toastify";
import { showErrorToast } from "../../../utils/toast";

interface TeacherRequest {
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

export default function BecomeTeacher() {
  const [idCardFront, setIdCardFront] = useState<File | null>(null);
  const [idCardBack, setIdCardBack] = useState<File | null>(null);
  const [certificateImages, setCertificateImages] = useState<File[]>([]);
  const [errors, setErrors] = useState<{
    idCardFront?: string;
    idCardBack?: string;
    certificate?: string;
    general?: string;
  }>({});
  const [status, setStatus] = useState<
    "idle" | "submitting" | "pending" | "approved" | "error" | "loading"
  >("loading");
  const navigate = useNavigate();

  const getCurrentUser = () => {
    try {
      const userData = localStorage.getItem("userInfo");
      console.log("User data from localStorage:", userData);
      if (userData) {
        const parsedData = JSON.parse(userData);
        return {
          userId: parsedData.userId,
          fullName: parsedData.fullName,
          avatar: parsedData.avatar,
          roles: parsedData.roles,
        };
      }
      return null;
    } catch (error) {
      console.error("Error parsing user data from localStorage:", error);
      return null;
    }
  };

  const currentUser = getCurrentUser();
  const currentUserId = currentUser?.userId;

  useEffect(() => {
    if (!currentUserId) {
      setStatus("error");
      setErrors({
        general: "Unable to identify user. Please log in again.",
      });
      return;
    }

    const checkRequestStatus = async () => {
      try {
        setStatus("loading");
        const response = await getListRequestToBecomeTeacher();
        if (response.success && response.result) {
          const userRequest = response.result.find(
            (request: TeacherRequest) => request.user.userId === currentUserId
          );

          if (userRequest) {
            const requestStatus = userRequest.status;
            if (requestStatus === "APPROVED") {
              setStatus("approved");
              navigate("/teacher");
            } else if (requestStatus === "PENDING") {
              setStatus("pending");
            } else {
              setStatus("idle");
            }
          } else {
            setStatus("idle");
          }
        } else {
          setStatus("idle");
        }
      } catch {
        setStatus("error");
        setErrors({
          general: "An error occurred while checking request status",
        });
        showErrorToast("An error occurred while checking request status");
      }
    };

    checkRequestStatus();
  }, [navigate, currentUserId]);

  const handleIdCardFrontUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setIdCardFront(e.target.files[0]);
      setErrors((prev) => ({ ...prev, idCardFront: undefined }));
    }
  };

  const handleIdCardBackUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setIdCardBack(e.target.files[0]);
      setErrors((prev) => ({ ...prev, idCardBack: undefined }));
    }
  };

  const handleCertificateUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setCertificateImages((prev) => [
        ...prev,
        ...Array.from(e.target.files || []),
      ]);
      setErrors((prev) => ({ ...prev, certificate: undefined }));
    }
  };

  const removeIdCard = (type: "front" | "back") => {
    if (type === "front") {
      setIdCardFront(null);
    } else {
      setIdCardBack(null);
    }
  };

  const removeCertificateImage = (index: number) => {
    setCertificateImages((prev) => prev.filter((_, i) => i !== index));
  };

  const validateForm = () => {
    const newErrors: {
      idCardFront?: string;
      idCardBack?: string;
      certificate?: string;
      general?: string;
    } = {};
    let isValid = true;

    if (!idCardFront) {
      newErrors.idCardFront = "Please upload front side of ID card";
      isValid = false;
    }

    if (!idCardBack) {
      newErrors.idCardBack = "Please upload back side of ID card";
      isValid = false;
    }

    if (certificateImages.length === 0) {
      newErrors.certificate = "Please upload certificate images";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;
    console.log("ID Card Front:", idCardFront);
    console.log("ID Card Back:", idCardBack);
    console.log("Certificate Images:", certificateImages);

    setStatus("submitting");
    const idCardImages = [idCardFront, idCardBack].filter(
      (file): file is File => file !== null
    );

    try {
      const response = await submitRequestToBecomeTeacher(
        idCardImages,
        certificateImages
      );
      if (response.success && response.result.status === "PENDING") {
        setStatus("pending");
        toast.success("Your request has been successfully submitted!");
      }
    } catch {
      setStatus("error");
      setErrors({ general: "An error occurred while submitting the request" });
      showErrorToast("An error occurred while submitting the request");
    }
  };

  const handleBack = () => {
    navigate("/");
  };

  if (status === "loading") {
    return (
      <div className="container mx-auto py-8">
        <Card className="w-full max-w-3xl mx-auto">
          <CardHeader>
            <CardTitle>Checking status...</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center py-10">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (status === "pending") {
    return (
      <div className="container mx-auto py-8">
        <Card className="w-full max-w-3xl mx-auto">
          <CardHeader>
            <CardTitle>Request Submitted</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center py-10">
            <div className="rounded-full bg-amber-100 p-6 mb-4">
              <AlertCircle className="h-12 w-12 text-amber-500" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Under Review</h2>
            <p className="text-center text-muted-foreground">
              Please wait for admin approval of your request.
            </p>
          </CardContent>
          <CardFooter className="flex justify-center">
            <Button variant="outline" onClick={handleBack}>
              Back
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  if (status === "error" && errors.general) {
    return (
      <div className="container mx-auto py-8">
        <Card className="w-full max-w-3xl mx-auto">
          <CardHeader>
            <CardTitle>An Error Occurred</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center py-10">
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{errors.general}</AlertDescription>
            </Alert>
            <Button variant="outline" onClick={() => setStatus("idle")}>
              Try Again
            </Button>
          </CardContent>
          <CardFooter className="flex justify-center">
            <Button variant="outline" onClick={handleBack}>
              Back
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <Card className="w-full max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle>Apply to Become a Teacher</CardTitle>
          <CardDescription>
            Before starting, please fill in the information below to submit your
            application request.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            {errors.general && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{errors.general}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-4">
              <Label>
                ID Card <span className="text-red-500">*</span>
              </Label>
              <div className="grid grid-cols-2 gap-6">
                {/* Upload mặt trước CCCD */}
                <div className="space-y-2">
                  <Label htmlFor="idCardFront">Front Side</Label>
                  <div className="relative border border-dashed rounded-lg p-4 flex flex-col items-center justify-center h-48">
                    {idCardFront ? (
                      <div className="relative w-full h-full">
                        <img
                          src={URL.createObjectURL(idCardFront)}
                          alt="ID Card Front"
                          className="w-full h-full object-contain rounded-md"
                        />
                        <button
                          type="button"
                          onClick={() => removeIdCard("front")}
                          className="absolute top-1 right-1 bg-black/50 rounded-full p-1"
                        >
                          <X className="h-4 w-4 text-white" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                        <p className="text-sm text-muted-foreground mb-1">
                          Upload front side of ID card
                        </p>
                        <Input
                          id="idCardFront"
                          type="file"
                          accept="image/*"
                          onChange={handleIdCardFrontUpload}
                          className="hidden"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            document.getElementById("idCardFront")?.click()
                          }
                        >
                          Select Image
                        </Button>
                      </>
                    )}
                  </div>
                  {errors.idCardFront && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{errors.idCardFront}</AlertDescription>
                    </Alert>
                  )}
                </div>

                {/* Upload mặt sau CCCD */}
                <div className="space-y-2">
                  <Label htmlFor="idCardBack">Back Side</Label>
                  <div className="relative border border-dashed rounded-lg p-4 flex flex-col items-center justify-center h-48">
                    {idCardBack ? (
                      <div className="relative w-full h-full">
                        <img
                          src={URL.createObjectURL(idCardBack)}
                          alt="ID Card Back"
                          className="w-full h-full object-contain rounded-md"
                        />
                        <button
                          type="button"
                          onClick={() => removeIdCard("back")}
                          className="absolute top-1 right-1 bg-black/50 rounded-full p-1"
                        >
                          <X className="h-4 w-4 text-white" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                        <p className="text-sm text-muted-foreground mb-1">
                          Upload back side of ID card
                        </p>
                        <Input
                          id="idCardBack"
                          type="file"
                          accept="image/*"
                          onChange={handleIdCardBackUpload}
                          className="hidden"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            document.getElementById("idCardBack")?.click()
                          }
                        >
                          Select Image
                        </Button>
                      </>
                    )}
                  </div>
                  {errors.idCardBack && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{errors.idCardBack}</AlertDescription>
                    </Alert>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="certificate">
                Certificates <span className="text-red-500">*</span>
              </Label>
              <div className="grid gap-4">
                <div className="relative border border-dashed rounded-lg p-4 flex flex-col items-center justify-center h-48">
                  {certificateImages.length > 0 ? (
                    <div className="relative w-full h-full">
                      <img
                        src={URL.createObjectURL(certificateImages[0])}
                        alt="Certificate Preview"
                        className="w-full h-full object-contain rounded-md"
                      />
                      <button
                        type="button"
                        onClick={() => setCertificateImages([])}
                        className="absolute top-1 right-1 bg-black/50 rounded-full p-1"
                      >
                        <X className="h-4 w-4 text-white" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground mb-1">
                        Drag and drop or click to upload certificate images
                      </p>
                      <Input
                        id="certificate"
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleCertificateUpload}
                        className="hidden"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          document.getElementById("certificate")?.click()
                        }
                      >
                        Select Images
                      </Button>
                    </>
                  )}
                </div>

                {errors.certificate && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{errors.certificate}</AlertDescription>
                  </Alert>
                )}

                {certificateImages.length > 1 && (
                  <div className="grid grid-cols-3 gap-2">
                    {certificateImages.slice(1).map((file, index) => (
                      <div key={index} className="relative">
                        <img
                          src={URL.createObjectURL(file)}
                          alt={`Certificate ${index + 2}`}
                          className="w-full h-24 object-cover rounded-md"
                        />
                        <button
                          type="button"
                          onClick={() => removeCertificateImage(index + 1)}
                          className="absolute top-1 right-1 bg-black/50 rounded-full p-1"
                        >
                          <X className="h-4 w-4 text-white" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-end gap-2 mt-4">
            <Button
              type="button"
              variant="outline"
              className="bg-amber-500 hover:bg-amber-600 text-black"
              onClick={handleBack}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={status === "submitting"}>
              {status === "submitting" ? "Submitting..." : "Submit Request"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
