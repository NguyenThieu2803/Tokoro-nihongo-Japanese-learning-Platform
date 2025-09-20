import React, { useState, useEffect } from "react"
import {
  updateTeacherExpertise,
  type TeacherProfile,
  type Expertise,
} from "../../../apis/useTeacherProfile"
import { Star, Award, X } from "lucide-react"
import { Checkbox } from "../../../components/ui/checkbox"
import { Label } from "../../../components/ui/label"
import { Badge } from "../../../components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/Card"
import { TabsContent } from "../../../components/ui/tabs"
import { APIResponse } from "../../../apis/api-config"
import { showErrorToast, showSuccessToast } from "../../../utils/toast"

interface ExpertiseTabProps {
  profile: TeacherProfile
  setProfile: React.Dispatch<React.SetStateAction<TeacherProfile | null>>
  editingTab: string | undefined
  availableExpertise: Expertise[]
  selectedExpertise: string[]
  setSelectedExpertise: React.Dispatch<React.SetStateAction<string[]>>
  setStatusMessage: React.Dispatch<React.SetStateAction<{ type: "success" | "error"; message: string } | undefined>>
  isSubmitting: boolean
  setIsSubmitting: React.Dispatch<React.SetStateAction<boolean>>
  setSaveExpertiseChanges: (fn: () => Promise<void>) => void
  cancelEditing: () => void
}

const ExpertiseTab: React.FC<ExpertiseTabProps> = ({
  profile,
  setProfile,
  editingTab,
  availableExpertise,
  selectedExpertise,
  setSelectedExpertise,
  setStatusMessage,
  setIsSubmitting,
  setSaveExpertiseChanges,
  cancelEditing
}) => {
  const [saveSuccess, setSaveSuccess] = useState(false)

  // Effect to handle successful save and exit edit mode
  useEffect(() => {
    if (saveSuccess) {
      // Use setTimeout to ensure state updates have propagated
      const timer = setTimeout(() => {
        setSaveSuccess(false);
        cancelEditing(); // Call cancelEditing to exit edit mode
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [saveSuccess, cancelEditing]);

  const handleExpertiseChange = (expertiseName: string) => {
    if (!expertiseName) return
    setSelectedExpertise((prev) =>
      prev.includes(expertiseName) ? prev.filter((name) => name !== expertiseName) : [...prev, expertiseName]
    )
  }

  const saveExpertiseChanges = async () => {
    setIsSubmitting(true)
    setSaveSuccess(false)
    try {
      const validExpertiseNames = selectedExpertise.filter((name) => name !== null && name !== undefined)
      if (validExpertiseNames.length === 0) {
        setStatusMessage({ type: "error", message: "Please select at least one expertise" })
        showErrorToast("Please select at least one expertise");
        setIsSubmitting(false);
        return;
      }

      // Send expertise as a Set<String> to match backend DTO
      const data: APIResponse = await updateTeacherExpertise(validExpertiseNames)

      if (data) {
        // Update profile with new expertises
        setProfile((prev) =>
          prev
            ? {
              ...prev,
              expertises: validExpertiseNames
                .map((name) => availableExpertise.find((exp) => exp.name === name))
                .filter((exp): exp is Expertise => !!exp),
            }
            : null
        )
        setStatusMessage({ type: "success", message: "Expertise has been successfully updated" });
        showSuccessToast("Expertise has been successfully updated");
        setSaveSuccess(true);
      }
    } catch (err: any) {
      // Only handle actual exceptions here
      const errorMsg = err.message || "An error occurred while updating expertise";
      setStatusMessage({ type: "error", message: errorMsg });
      showErrorToast(errorMsg);
    } finally {
      setIsSubmitting(false)
    }
  }

  // Register save function with parent component
  useEffect(() => {
    setSaveExpertiseChanges(saveExpertiseChanges);
  }, [saveExpertiseChanges, setSaveExpertiseChanges]);

  return (
    <TabsContent value="expertise" className="mt-0 outline-none">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-2">
        <Card className="lg:col-span-2">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b p-1.5">
            <CardTitle className="text-base font-semibold text-gray-800 flex items-center">
              <Star className="w-4 h-4 text-blue-600 mr-1.5" />
              Expertise & Skills
            </CardTitle>
          </CardHeader>
          <CardContent className="p-2">
            {editingTab === "expertise" ? (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-1 mb-2">
                  {selectedExpertise.length > 0 ? (
                    availableExpertise
                      .filter((exp) => selectedExpertise.includes(exp.name))
                      .map((exp, idx) => (
                        <Badge key={idx} variant="secondary" className="flex items-center gap-1 px-2 py-1 text-xs">
                          <span>{exp.displayName || exp.name}</span>
                          <button
                            onClick={() => handleExpertiseChange(exp.name)}
                            className="ml-1 text-gray-500 hover:text-red-500"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </Badge>
                      ))
                  ) : (
                    <p className="text-gray-500 text-sm">No expertise selected</p>
                  )}
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-1">Select Expertise:</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-1">
                    {availableExpertise
                      .filter((exp) => !selectedExpertise.includes(exp.name))
                      .map((exp, idx) => (
                        <div key={idx} className="flex items-center space-x-1">
                          <Checkbox
                            id={`expertise-${exp.name}`}
                            checked={selectedExpertise.includes(exp.name)}
                            onCheckedChange={() => handleExpertiseChange(exp.name)}
                          />
                          <Label htmlFor={`expertise-${exp.name}`} className="cursor-pointer text-xs">
                            {exp.displayName || exp.name}
                          </Label>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            ) : (
              <div>
                {profile.expertises?.length ? (
                  <div className="flex flex-wrap gap-1">
                    {profile.expertises.map((exp, idx) => (
                      <div
                        key={idx}
                        className="flex items-center bg-blue-50 text-blue-700 px-2 py-1 rounded-full border border-blue-200 text-xs"
                      >
                        <Award className="w-3 h-3 mr-1" />
                        <span>{exp.displayName || exp.name}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center p-3">
                    <Award className="w-8 h-8 text-gray-300 mx-auto mb-1" />
                    <p className="text-gray-500 text-sm">No expertise information available</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b p-1.5">
            <CardTitle className="text-base font-semibold text-gray-800 flex items-center">
              <Award className="w-4 h-4 text-blue-600 mr-1.5" />
              Professional Level
            </CardTitle>
          </CardHeader>
          <CardContent className="p-2">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Award className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h4 className="text-base font-medium text-gray-800">{profile.level?.name || "Professional Teacher"}</h4>
                <p className="text-xs text-gray-600">Verified and approved</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </TabsContent>
  )
}

export default ExpertiseTab
