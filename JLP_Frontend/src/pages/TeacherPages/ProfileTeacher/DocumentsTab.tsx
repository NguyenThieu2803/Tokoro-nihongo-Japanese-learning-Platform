import React, { useState, useEffect } from "react"
import {
  updateTeacherDocuments,
  type TeacherProfile,
  type TeacherDocumentsUpdateRequest,
} from "../../../apis/useTeacherProfile"
import { CreditCard, Award, X, Upload, Trash, Maximize2 } from "lucide-react"
import { Button } from "../../../components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/Card"
import { TabsContent } from "../../../components/ui/tabs"
import { showSuccessToast, showErrorToast } from "../../../utils/toast"

interface DocumentsTabProps {
  profile: TeacherProfile
  setProfile: React.Dispatch<React.SetStateAction<TeacherProfile | null>>
  editingTab: string | undefined
  setStatusMessage: React.Dispatch<React.SetStateAction<{ type: "success" | "error"; message: string } | undefined>>
  isSubmitting: boolean
  setIsSubmitting: React.Dispatch<React.SetStateAction<boolean>>
  setSaveDocumentsChanges: (fn: () => Promise<void>) => void
  cancelEditing: () => void
}

const DocumentsTab: React.FC<DocumentsTabProps> = ({
  profile,
  setProfile,
  editingTab,
  setStatusMessage,
  setIsSubmitting,
  setSaveDocumentsChanges,
  cancelEditing
}) => {
  const [idCardFiles, setIdCardFiles] = useState<File[]>([])
  const [idCardPreviewUrls, setIdCardPreviewUrls] = useState<string[]>(profile.idCardImages || [])
  const [certificateFiles, setCertificateFiles] = useState<File[]>([])
  const [certificatePreviewUrls, setCertificatePreviewUrls] = useState<string[]>(profile.certificateImages || [])
  const [idCardImagesToDelete, setIdCardImagesToDelete] = useState<string[]>([])
  const [certificateImagesToDelete, setCertificateImagesToDelete] = useState<string[]>([])
  const [documentCounts, setDocumentCounts] = useState({
    idCardAdded: 0,
    idCardRemoved: 0,
    certificateAdded: 0,
    certificateRemoved: 0,
  })
  const [selectedImage, setSelectedImage] = useState<string | undefined>()

  // Cleanup blob URLs
  useEffect(() => {
    return () => {
      idCardPreviewUrls.forEach((url) => {
        if (url.startsWith("blob:")) URL.revokeObjectURL(url)
      })
      certificatePreviewUrls.forEach((url) => {
        if (url.startsWith("blob:")) URL.revokeObjectURL(url)
      })
    }
  }, [idCardPreviewUrls, certificatePreviewUrls])

  const removeImage = (type: "idCard" | "certificate", index: number) => {
    if (type === "idCard") {
      setIdCardPreviewUrls((prev) => {
        const newUrls = [...prev]
        const removedUrl = newUrls.splice(index, 1)[0]
        if (removedUrl.startsWith("blob:")) {
          URL.revokeObjectURL(removedUrl)
          setIdCardFiles((prevFiles) => {
            const newFiles = [...prevFiles]
            const adjustedIndex = index - (profile.idCardImages?.length || 0)
            if (adjustedIndex >= 0) newFiles.splice(adjustedIndex, 1)
            return newFiles
          })
        } else {
          setIdCardImagesToDelete((prev) => [...prev, removedUrl])
        }
        return newUrls
      })
      setDocumentCounts((prev) => ({
        ...prev,
        idCardRemoved: prev.idCardRemoved + 1,
        idCardAdded: idCardFiles.length,
      }))
    } else {
      setCertificatePreviewUrls((prev) => {
        const newUrls = [...prev]
        const removedUrl = newUrls.splice(index, 1)[0]
        if (removedUrl.startsWith("blob:")) {
          URL.revokeObjectURL(removedUrl)
          setCertificateFiles((prevFiles) => {
            const newFiles = [...prevFiles]
            const adjustedIndex = index - (profile.certificateImages?.length || 0)
            if (adjustedIndex >= 0) newFiles.splice(adjustedIndex, 1)
            return newFiles
          })
        } else {
          setCertificateImagesToDelete((prev) => [...prev, removedUrl])
        }
        return newUrls
      })
      setDocumentCounts((prev) => ({
        ...prev,
        certificateRemoved: prev.certificateRemoved + 1,
        certificateAdded: certificateFiles.length,
      }))
    }
  }

  const triggerFileInput = (type: "idCard" | "certificate") => {
    const fileInput = document.createElement("input")
    fileInput.type = "file"
    fileInput.multiple = true
    fileInput.accept = "image/*"
    fileInput.onchange = (e) => {
      const target = e.target as HTMLInputElement
      if (target.files?.length) {
        const files = Array.from(target.files).filter(
          (file) => file.type.startsWith("image/") && file.size <= 5 * 1024 * 1024
        )
        if (files.length !== target.files.length) {
          setStatusMessage({ type: "error", message: "Some files are invalid or exceed 5MB" })
          return
        }
        if (type === "idCard") {
          setIdCardFiles((prev) => [...prev, ...files])
          setIdCardPreviewUrls((prev) => [...prev, ...files.map((file) => URL.createObjectURL(file))])
          setDocumentCounts((prev) => ({ ...prev, idCardAdded: prev.idCardAdded + files.length }))
        } else {
          setCertificateFiles((prev) => [...prev, ...files])
          setCertificatePreviewUrls((prev) => [...prev, ...files.map((file) => URL.createObjectURL(file))])
          setDocumentCounts((prev) => ({ ...prev, certificateAdded: prev.certificateAdded + files.length }))
        }
      }
    }
    fileInput.click()
  }

  const saveDocumentChanges = async () => {
    setIsSubmitting(true)
    try {
      if (
        idCardFiles.length === 0 &&
        certificateFiles.length === 0 &&
        idCardImagesToDelete.length === 0 &&
        certificateImagesToDelete.length === 0
      ) {
        setStatusMessage({ type: "error", message: "Please select at least one file to update or delete documents" })
        showErrorToast("Please select at least one file to update or delete documents");
        setIsSubmitting(false);
        return;
      }

      const updateRequest: TeacherDocumentsUpdateRequest = {
        idCardImages: idCardFiles.length > 0 ? idCardFiles : undefined,
        certificateImages: certificateFiles.length > 0 ? certificateFiles : undefined,
        idCardImagesToDelete: idCardImagesToDelete.length > 0 ? idCardImagesToDelete : undefined,
        certificateImagesToDelete: certificateImagesToDelete.length > 0 ? certificateImagesToDelete : undefined,
      }

      const response = await updateTeacherDocuments(updateRequest)
      if (response.success && response.result) {
        setProfile((prev) =>
          prev
            ? {
              ...prev,
              idCardImages: response.result.idCardImages || prev.idCardImages,
              certificateImages: response.result.certificateImages || prev.certificateImages,
            }
            : null
        )
        setIdCardPreviewUrls(response.result.idCardImages || [])
        setCertificatePreviewUrls(response.result.certificateImages || [])

        const successMessage = `Documents updated: ${documentCounts.idCardAdded} ID cards added, ${documentCounts.idCardRemoved} deleted, ${documentCounts.certificateAdded} certificates added, ${documentCounts.certificateRemoved} deleted`;
        setStatusMessage({
          type: "success",
          message: successMessage
        })

        showSuccessToast(successMessage);

        setIdCardFiles([])
        setCertificateFiles([])
        setIdCardImagesToDelete([])
        setCertificateImagesToDelete([])
        setDocumentCounts({ idCardAdded: 0, idCardRemoved: 0, certificateAdded: 0, certificateRemoved: 0 })

        // Explicitly close editing mode using the passed prop
        cancelEditing()
      } else {
        throw new Error(response.message || "Could not update documents")
      }
    } catch (err: any) {
      setStatusMessage({ type: "error", message: err.message || "An error occurred while updating documents" })
    } finally {
      setIsSubmitting(false)
    }
  }

  // Register save function with parent component
  useEffect(() => {
    setSaveDocumentsChanges(saveDocumentChanges);
  }, [saveDocumentChanges, setSaveDocumentsChanges]);

  return (
    <TabsContent value="documents" className="mt-0 outline-none">
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-2"
          onClick={() => setSelectedImage(undefined)}
        >
          <div className="relative max-w-5xl max-h-full">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedImage(undefined);
              }}
              className="absolute -top-12 right-0 text-white hover:text-gray-300 focus:outline-none"
            >
              <X className="w-8 h-8" />
            </button>
            <img
              src={selectedImage || "/placeholder.svg"}
              alt="Enlarged view"
              className="max-w-full max-h-[90vh] rounded-lg object-contain"
            />
          </div>
        </div>
      )}

      <div className="space-y-4">
        {/* ID Card Section */}
        <Card>
          <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b p-1.5">
            <CardTitle className="text-base font-semibold text-gray-800 flex items-center">
              <CreditCard className="w-4 h-4 text-blue-600 mr-1.5" />
              ID Card
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3">
            {editingTab === "documents" ? (
              <div className="space-y-3">
                <div>
                  <div className="flex items-center space-x-2">
                    <Button
                      type="button"
                      onClick={() => triggerFileInput("idCard")}
                      className="flex items-center"
                    >
                      <Upload className="w-4 h-4 mr-1.5" />
                      Select Images
                    </Button>
                    <span className="text-sm text-gray-600">({idCardFiles.length} new files selected)</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Supported formats: JPG, PNG. Max size: 5MB per image</p>
                </div>

                {idCardPreviewUrls.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mt-3">
                    {idCardPreviewUrls.map((url, idx) => (
                      <div key={idx} className="relative group rounded-lg border border-gray-200 overflow-hidden shadow-sm">
                        <div className="aspect-[4/3] bg-gray-50">
                          <img
                            src={url || "/placeholder.svg"}
                            alt={`ID Card ${idx + 1}`}
                            className="w-full h-full object-cover hover:opacity-95 transition-opacity cursor-pointer"
                            onClick={() => setSelectedImage(url)}
                          />
                        </div>
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black bg-opacity-20 transition-opacity">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedImage(url);
                            }}
                            className="bg-blue-600 bg-opacity-80 text-white rounded-full p-1 mx-1 hover:bg-opacity-100 transition-all"
                          >
                            <Maximize2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              removeImage("idCard", idx);
                            }}
                            className="bg-red-500 bg-opacity-80 text-white rounded-full p-1 mx-1 hover:bg-opacity-100 transition-all"
                          >
                            <Trash className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="p-2 text-xs text-center text-gray-700 bg-gray-50 border-t border-gray-100">
                          ID Card {idx + 1}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center p-6 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                    <CreditCard className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                    <p className="text-gray-500">No ID card images uploaded</p>
                    <p className="text-xs text-gray-400 mt-1">Click "Select Images" to upload your ID card images</p>
                  </div>
                )}
              </div>
            ) : (
              <div>
                {profile.idCardImages?.length ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                    {profile.idCardImages.map((url, idx) => (
                      <div key={idx} className="rounded-lg border border-gray-200 overflow-hidden shadow-sm">
                        <div className="aspect-[4/3] bg-gray-50">
                          <img
                            src={url || "/placeholder.svg"}
                            alt={`ID Card ${idx + 1}`}
                            className="w-full h-full object-cover hover:opacity-95 transition-opacity cursor-pointer"
                            onClick={() => setSelectedImage(url)}
                          />
                        </div>
                        <div className="p-2 text-xs text-center text-gray-700 bg-gray-50 border-t border-gray-100">
                          ID Card {idx + 1}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center p-8">
                    <CreditCard className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                    <p className="text-gray-500">No ID card images uploaded</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Certificates Section */}
        <Card>
          <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b p-1.5">
            <CardTitle className="text-base font-semibold text-gray-800 flex items-center">
              <Award className="w-4 h-4 text-blue-600 mr-1.5" />
              Certificates
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3">
            {editingTab === "documents" ? (
              <div className="space-y-3">
                <div>
                  <div className="flex items-center space-x-2">
                    <Button
                      type="button"
                      onClick={() => triggerFileInput("certificate")}
                      className="flex items-center"
                    >
                      <Upload className="w-4 h-4 mr-1.5" />
                      Select Images
                    </Button>
                    <span className="text-sm text-gray-600">({certificateFiles.length} new files selected)</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Supported formats: JPG, PNG. Max size: 5MB per image</p>
                </div>

                {certificatePreviewUrls.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mt-3">
                    {certificatePreviewUrls.map((url, idx) => (
                      <div key={idx} className="relative group rounded-lg border border-gray-200 overflow-hidden shadow-sm">
                        <div className="aspect-[4/3] bg-gray-50">
                          <img
                            src={url || "/placeholder.svg"}
                            alt={`Certificate ${idx + 1}`}
                            className="w-full h-full object-cover hover:opacity-95 transition-opacity cursor-pointer"
                            onClick={() => setSelectedImage(url)}
                          />
                        </div>
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black bg-opacity-20 transition-opacity">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedImage(url);
                            }}
                            className="bg-blue-600 bg-opacity-80 text-white rounded-full p-1 mx-1 hover:bg-opacity-100 transition-all"
                          >
                            <Maximize2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              removeImage("certificate", idx);
                            }}
                            className="bg-red-500 bg-opacity-80 text-white rounded-full p-1 mx-1 hover:bg-opacity-100 transition-all"
                          >
                            <Trash className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="p-2 text-xs text-center text-gray-700 bg-gray-50 border-t border-gray-100">
                          Certificate {idx + 1}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center p-6 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                    <Award className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                    <p className="text-gray-500">No certificate images uploaded</p>
                    <p className="text-xs text-gray-400 mt-1">Click "Select Images" to upload your certificates</p>
                  </div>
                )}
              </div>
            ) : (
              <div>
                {profile.certificateImages?.length ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                    {profile.certificateImages.map((url, idx) => (
                      <div key={idx} className="rounded-lg border border-gray-200 overflow-hidden shadow-sm">
                        <div className="aspect-[4/3] bg-gray-50">
                          <img
                            src={url || "/placeholder.svg"}
                            alt={`Certificate ${idx + 1}`}
                            className="w-full h-full object-cover hover:opacity-95 transition-opacity cursor-pointer"
                            onClick={() => setSelectedImage(url)}
                          />
                        </div>
                        <div className="p-2 text-xs text-center text-gray-700 bg-gray-50 border-t border-gray-100">
                          Certificate {idx + 1}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center p-8">
                    <Award className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                    <p className="text-gray-500">No certificate images uploaded</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </TabsContent>
  )
}

export default DocumentsTab