import React, { useState, useRef, useEffect } from "react"
import {
  updateTeacherProfile,
  type TeacherProfile,
  type TeacherProfileUpdateRequest,
} from "../../../apis/useTeacherProfile"
import {
  User,
  Mail,
  Phone,
  MapPin,
  Globe,
  FileText,
  Video,
  Calendar,
  Upload,
  Trash,
  Play,
  Pause,
  Radio,
  AlertTriangle,
} from "lucide-react"
import { Button } from "../../../components/ui/button"
import { Input } from "../../../components/ui/input"
import { Switch } from "../../../components/ui/Switch"
import { Label } from "../../../components/ui/label"
import { Textarea } from "../../../components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/Card"
import { TabsContent } from "../../../components/ui/tabs"
import { showSuccessToast, showErrorToast } from "../../../utils/toast"

interface InfoTabProps {
  profile: TeacherProfile
  setProfile: React.Dispatch<React.SetStateAction<TeacherProfile | null>>
  editingTab: string | undefined
  editedProfile: TeacherProfileUpdateRequest
  setEditedProfile: React.Dispatch<React.SetStateAction<TeacherProfileUpdateRequest>>
  setStatusMessage: React.Dispatch<React.SetStateAction<{ type: "success" | "error"; message: string } | undefined>>
  isSubmitting: boolean
  setIsSubmitting: React.Dispatch<React.SetStateAction<boolean>>
  setSaveInfoChanges: (fn: () => Promise<void>) => void
  cancelEditing: () => void
}

const InfoCard = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) => (
  <div className="flex items-start">
    <div className="flex-shrink-0 mt-0.5">{icon}</div>
    <div className="ml-2.5">
      <p className="text-sm text-gray-500">{label}</p>
      <div className="text-gray-800 font-medium">{value || "Not updated"}</div>
    </div>
  </div>
)

const InfoTab: React.FC<InfoTabProps> = ({
  profile,
  setProfile,
  editingTab,
  editedProfile,
  setEditedProfile,
  setStatusMessage,
  isSubmitting,
  setIsSubmitting,
  setSaveInfoChanges,
  cancelEditing
}) => {
  const [avatarFile, setAvatarFile] = useState<File | undefined>()
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | undefined>()
  const [videoFile, setVideoFile] = useState<File | undefined>()
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | undefined>(profile.videoUrl)
  const [isPlaying, setIsPlaying] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [videoError, setVideoError] = useState<string | null>(null)
  const [isVideoValid, setIsVideoValid] = useState(true)

  // Cleanup blob URLs
  useEffect(() => {
    return () => {
      if (avatarPreviewUrl?.startsWith("blob:")) URL.revokeObjectURL(avatarPreviewUrl)
      if (videoPreviewUrl?.startsWith("blob:")) URL.revokeObjectURL(videoPreviewUrl)
    }
  }, [avatarPreviewUrl, videoPreviewUrl])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setEditedProfile((prev) => ({ ...prev, [name]: value }))
  }

  const handleGenderChange = (value: boolean) => {
    setEditedProfile((prev) => ({ ...prev, gender: value }))
  }

  const toggleVideoPlayback = () => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause()
      else videoRef.current.play()
      setIsPlaying(!isPlaying)
    }
  }

  const triggerFileInput = (type: "avatar" | "video") => {
    const fileInput = document.createElement("input")
    fileInput.type = "file"
    fileInput.accept = type === "avatar" ? "image/*" : "video/*"
    fileInput.onchange = (e) => {
      const target = e.target as HTMLInputElement
      if (target.files?.length) {
        const file = target.files[0]
        if (type === "avatar") {
          if (file.size > 5 * 1024 * 1024 || !file.type.startsWith("image/")) {
            setStatusMessage({ type: "error", message: "Image is invalid or exceeds 5MB" })
            return
          }
          setAvatarFile(file)
          if (avatarPreviewUrl?.startsWith("blob:")) URL.revokeObjectURL(avatarPreviewUrl)
          setAvatarPreviewUrl(URL.createObjectURL(file))
        } else {
          // Check video file size first
          if (!file.type.startsWith("video/")) {
            setStatusMessage({ type: "error", message: "Please select a valid video file" })
            setVideoError("Please select a valid video file")
            setIsVideoValid(false)
            return
          }

          // Check video file size (200MB limit)
          if (file.size > 100 * 1024 * 1024) {
            const sizeMB = Math.round((file.size / 1024 / 1024) * 10) / 10
            setVideoError(`Video size (${sizeMB}MB) exceeds the maximum allowed size of 100MB`)
            setIsVideoValid(false)
            return
          }

          setVideoFile(file)
          setVideoError(null)
          setIsVideoValid(true)
          if (videoPreviewUrl?.startsWith("blob:")) URL.revokeObjectURL(videoPreviewUrl)
          setVideoPreviewUrl(URL.createObjectURL(file))
        }
      }
    }
    fileInput.click()
  }

  const deleteVideo = async () => {
    setIsSubmitting(true)
    try {
      const response = await updateTeacherProfile({ videoFile: undefined })
      if (response.success) {
        setProfile((prev) => (prev ? { ...prev, videoUrl: undefined } : null))
        setVideoPreviewUrl(undefined)
        setVideoFile(undefined)
        setStatusMessage({ type: "success", message: "Video has been deleted" })

        // Add toast notification
        showSuccessToast("Video has been successfully deleted");
      } else {
        throw new Error(response.message || "Failed to delete video")
      }
    } catch (err: any) {
      console.log("Error: " + err)  
    } finally {
      setIsSubmitting(false)
    }
  }

  const saveProfileChanges = async () => {
    // Don't allow submission if video is invalid
    if (!isVideoValid) {
      setStatusMessage({ type: "error", message: "Please resolve video issues before saving" })
      showErrorToast("Please resolve video issues before saving");
      return;
    }

    setIsSubmitting(true)
    try {
      const updatedProfile: TeacherProfileUpdateRequest = { ...editedProfile, avatarFile, videoFile }
      const response = await updateTeacherProfile(updatedProfile)
      if (response.success && response.result) {
        setProfile((prev) =>
          prev
            ? {
              ...prev,
              firstName: editedProfile.firstName || prev.firstName,
              lastName: editedProfile.lastName || prev.lastName,
              phoneNumber: editedProfile.phoneNumber ?? prev.phoneNumber,
              address: editedProfile.address ?? prev.address,
              country: editedProfile.country || prev.country,
              description: editedProfile.description ?? prev.description,
              gender: editedProfile.gender !== undefined ? editedProfile.gender : prev.gender,
              avatarUrl: response.result.avatarUrl || prev.avatarUrl,
              videoUrl: response.result.videoUrl || prev.videoUrl,
            }
            : null
        )
        setStatusMessage({ type: "success", message: "Personal information has been updated" })

        // Add toast notification
        showSuccessToast("Personal information has been successfully updated");

        setAvatarFile(undefined)
        setVideoFile(undefined)

        // Explicitly close editing mode using the passed prop
        cancelEditing()
      }
    } catch (err: any) {
      setStatusMessage({ type: "error", message: err.message || "An error occurred while updating information" })
      showErrorToast(err.message || "An error occurred while updating information");
    } finally {
      setIsSubmitting(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "active":
      case "approved":
        return "bg-green-100 text-green-800 border-green-200"
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "inactive":
        return "bg-red-100 text-red-800 border-red-200"
      case "review":
        return "bg-blue-100 text-blue-800 border-blue-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  // Register save function with parent component
  useEffect(() => {
    setSaveInfoChanges(saveProfileChanges);
  }, [saveProfileChanges, setSaveInfoChanges]);

  return (
    <TabsContent value="info" className="mt-0 outline-none">
      {/* Main Profile Card */}
      <div className="mb-2">
        <Card>
          <CardContent className="p-0">
            <div className="flex flex-col md:flex-row">
              {/* Profile Summary Section */}
              <div className="w-full md:w-1/3 lg:w-1/4 border-r border-gray-100 bg-gradient-to-br from-blue-50 to-white p-4 rounded-2xl">
                <div className="flex flex-col items-center mb-3 text-center">
                  <div className="relative h-24 w-24 rounded-full overflow-hidden border-2 border-blue-100 mb-2 shadow-sm">
                    {editingTab === "info" ? (
                      <img
                        src={avatarPreviewUrl || profile.avatarUrl || "/placeholder.svg"}
                        alt="Avatar preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <img
                        src={profile.avatarUrl || "/placeholder.svg"}
                        alt="Profile"
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <h2 className="font-semibold text-gray-800 text-lg">
                    {profile.firstName} {profile.lastName}
                  </h2>
                  <p className="text-blue-600 text-sm">{profile.level?.name || "Professional Teacher"}</p>
                  <span className={`mt-1 px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(profile.status)}`}>
                    {profile.status}
                  </span>

                  {editingTab === "info" && (
                    <Button
                      type="button"
                      onClick={() => triggerFileInput("avatar")}
                      className="mt-3 flex items-center h-8 text-xs"
                      variant="outline"
                    >
                      <Upload className="w-3 h-3 mr-1.5" />
                      Update Profile Photo
                    </Button>
                  )}
                </div>

                {/* Quick Info */}
                <div className="space-y-3">
                  <div className="flex items-center text-sm">
                    <Mail className="w-4 h-4 text-blue-600 mr-2" />
                    <span className="text-gray-700 truncate">{profile.email}</span>
                  </div>
                  <div className="flex items-center text-sm">
                    <Calendar className="w-4 h-4 text-blue-600 mr-2" />
                    <span className="text-gray-700">Joined {new Date().toLocaleDateString("en-US", { year: 'numeric', month: 'short' })}</span>
                  </div>
                  <div className="flex items-center text-sm">
                    <Radio className="w-4 h-4 text-blue-600 mr-2" />
                    <span className="text-gray-700">
                      {profile.gender !== undefined ? (profile.gender ? "Male" : "Female") : "Not specified"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Details Section */}
              <div className="w-full md:w-2/3 lg:w-3/4 p-4">
                {editingTab === "info" ? (
                  <div className="space-y-4">
                    {/* Personal Details */}
                    <div>
                      <h3 className="text-md font-medium text-gray-800 mb-2 flex items-center">
                        <User className="w-4 h-4 mr-1.5 text-blue-600" />
                        Personal Information
                      </h3>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-4 gap-y-3">
                        <div>
                          <Label htmlFor="firstName">First Name</Label>
                          <Input
                            id="firstName"
                            name="firstName"
                            value={editedProfile.firstName || ""}
                            onChange={handleInputChange}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label htmlFor="lastName">Last Name</Label>
                          <Input
                            id="lastName"
                            name="lastName"
                            value={editedProfile.lastName || ""}
                            onChange={handleInputChange}
                            className="mt-1"
                          />
                        </div>
                        <div className="lg:col-span-2">
                          <Label>Gender</Label>
                          <div className="flex space-x-6 mt-1">
                            <div className="flex items-center space-x-2">
                              <Switch
                                id="gender"
                                checked={editedProfile.gender === true}
                                onCheckedChange={() => handleGenderChange(true)}
                              />
                              <Label htmlFor="gender">Male</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Switch
                                id="gender-female"
                                checked={editedProfile.gender === false}
                                onCheckedChange={() => handleGenderChange(false)}
                              />
                              <Label htmlFor="gender-female">Female</Label>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Contact Details */}
                    <div>
                      <h3 className="text-md font-medium text-gray-800 mb-2 flex items-center">
                        <Mail className="w-4 h-4 mr-1.5 text-blue-600" />
                        Contact Information
                      </h3>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-4 gap-y-3">
                        <div>
                          <Label htmlFor="email">Email</Label>
                          <Input id="email" value={profile.email} disabled className="mt-1 bg-gray-50" />
                        </div>
                        <div>
                          <Label htmlFor="phoneNumber">Phone Number</Label>
                          <Input
                            id="phoneNumber"
                            name="phoneNumber"
                            value={editedProfile.phoneNumber || ""}
                            onChange={handleInputChange}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label htmlFor="address">Address</Label>
                          <Input
                            id="address"
                            name="address"
                            value={editedProfile.address || ""}
                            onChange={handleInputChange}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label htmlFor="country">Country</Label>
                          <Input
                            id="country"
                            name="country"
                            value={editedProfile.country || ""}
                            onChange={handleInputChange}
                            className="mt-1"
                          />
                        </div>
                      </div>
                    </div>

                    {/* About Me */}
                    <div>
                      <h3 className="text-md font-medium text-gray-800 mb-2 flex items-center">
                        <FileText className="w-4 h-4 mr-1.5 text-blue-600" />
                        About Me
                      </h3>
                      <Textarea
                        id="description"
                        name="description"
                        value={editedProfile.description || ""}
                        onChange={handleInputChange}
                        placeholder="Enter a description about yourself, your teaching experience and teaching methods..."
                        className="min-h-[120px]"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {/* Contact Information */}
                    <div>
                      <h3 className="text-md font-medium text-gray-800 mb-2 flex items-center">
                        <Mail className="w-4 h-4 mr-1.5 text-blue-600" />
                        Contact Information
                      </h3>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <InfoCard
                          icon={<Phone className="w-4 h-4 text-blue-600" />}
                          label="Phone Number"
                          value={profile.phoneNumber || "Not provided"}
                        />
                        <InfoCard
                          icon={<MapPin className="w-4 h-4 text-blue-600" />}
                          label="Address"
                          value={profile.address || "Not provided"}
                        />
                        <InfoCard
                          icon={<Globe className="w-4 h-4 text-blue-600" />}
                          label="Country"
                          value={profile.country || "Not provided"}
                        />
                      </div>
                    </div>

                    {/* About Me */}
                    <div>
                      <h3 className="text-md font-medium text-gray-800 mb-2 flex items-center">
                        <FileText className="w-4 h-4 mr-1.5 text-blue-600" />
                        About Me
                      </h3>
                      {profile.description ? (
                        <div className="text-gray-700 leading-relaxed bg-gray-50 p-3 rounded-lg border border-gray-100">
                          {profile.description}
                        </div>
                      ) : (
                        <div className="text-gray-500 italic bg-gray-50 p-3 rounded-lg border border-gray-100">
                          No description provided
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Video Section */}
      <Card>
        <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b p-1.5">
          <CardTitle className="text-base font-semibold text-gray-800 flex items-center">
            <Video className="w-4 h-4 text-blue-600 mr-1.5" />
            Introduction Video
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3">
          {editingTab === "info" ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div>
                  <Label htmlFor="video-upload">Upload Introduction Video</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <Button type="button" onClick={() => triggerFileInput("video")} className="flex items-center">
                      <Upload className="w-4 h-4 mr-1.5" />
                      Select Video
                    </Button>

                    {videoPreviewUrl && (
                      <Button
                        variant="destructive"
                        onClick={deleteVideo}
                        className="flex items-center"
                        disabled={isSubmitting}
                      >
                        <Trash className="w-4 h-4 mr-1.5" />
                        Delete Video
                      </Button>
                    )}
                  </div>

                  {videoFile && (
                    <div className="mt-2 p-2 bg-blue-50 border border-blue-100 rounded-md text-sm">
                      <div className="font-medium">{videoFile.name}</div>
                      <div className="text-gray-600 text-xs">
                        Size: {Math.round((videoFile.size / 1024 / 1024) * 10) / 10}MB
                      </div>
                    </div>
                  )}

                  {videoError ? (
                    <div className="flex items-center mt-2 text-red-500 text-sm">
                      <AlertTriangle className="w-4 h-4 mr-1.5" />
                      {videoError}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500 mt-2">
                      Upload a brief introduction video (5-7 minutes recommended).
                      <br />Supported formats: MP4, WebM, Ogg. Maximum size: 100MB.
                    </p>
                  )}
                </div>
              </div>

              {videoPreviewUrl && (
                <div>
                  <Label className="mb-2 block">Video Preview</Label>
                  <div className="relative rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
                    <video
                      ref={videoRef}
                      src={videoPreviewUrl}
                      className="w-full aspect-video object-contain"
                      controls={false}
                      onEnded={() => setIsPlaying(false)}
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <button
                        onClick={toggleVideoPlayback}
                        className="bg-blue-600 bg-opacity-80 text-white rounded-full p-3 hover:bg-opacity-100 transition-all"
                      >
                        {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : videoPreviewUrl ? (
            <div className="flex flex-col md:flex-row gap-4">
              <div className="w-full md:w-1/2 lg:w-2/5 xl:w-1/3">
                <div className="relative rounded-md overflow-hidden bg-gray-100 border border-gray-200">
                  <video
                    ref={videoRef}
                    src={videoPreviewUrl}
                    className="w-full aspect-video object-contain"
                    controls={false}
                    onEnded={() => setIsPlaying(false)}
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <button
                      onClick={toggleVideoPlayback}
                      className="bg-blue-600 bg-opacity-80 text-white rounded-full p-3 hover:bg-opacity-100 transition-all"
                    >
                      {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-medium text-gray-800 mb-1">Introduction Video</h3>
                <p className="text-gray-600 mb-2">
                  Watch this video to learn more about my teaching style, methods, and experience.
                </p>
                <div className="flex items-center mt-3">
                  <Button
                    onClick={toggleVideoPlayback}
                    variant="outline"
                    className="flex items-center mr-2"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="w-4 h-4 mr-1.5" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 mr-1.5" />
                        Play
                      </>
                    )}
                  </Button>

                  <span className="text-sm text-gray-500">
                    This video allows students to get to know me better before booking lessons.
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-6">
              <Video className="w-12 h-12 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-500 mb-1">No introduction video available</p>
              <p className="text-sm text-gray-400">
                Upload a video to introduce yourself, your teaching style, and experience to potential students.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </TabsContent>
  )
}

export default InfoTab