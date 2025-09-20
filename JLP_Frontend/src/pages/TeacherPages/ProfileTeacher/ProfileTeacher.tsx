/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState, useCallback } from "react";
import {
  getTeacherProfile,
  type TeacherProfile,
  type TeacherProfileUpdateRequest,
  type Expertise,
  getAllExpertise,
  getExpertisesByTeacher,
} from "../../../apis/useTeacherProfile";
import {
  Loader2,
  AlertTriangle,
  User,
  Check,
  X,
  Save,
  Edit,
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "../../../components/ui/tabs";
import ExpertiseTab from "./ExpertiseTab";
import DocumentsTab from "./DocumentsTab";
import InfoTab from "./InfoTab";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { showErrorToast } from "../../../utils/toast";
import { Button } from "../../../components/ui/button";

const ProfileTeacher = () => {
  const [profile, setProfile] = useState<TeacherProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | undefined>(undefined);
  const [activeTab, setActiveTab] = useState("info");
  const [editingTab, setEditingTab] = useState<string | undefined>(undefined);
  const [statusMessage, setStatusMessage] = useState<
    { type: "success" | "error"; message: string } | undefined
  >();
  const [editedProfile, setEditedProfile] =
    useState<TeacherProfileUpdateRequest>({});
  const [availableExpertise, setAvailableExpertise] = useState<Expertise[]>([]);
  const [selectedExpertise, setSelectedExpertise] = useState<string[]>([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  let saveInfoChanges: () => void;
  let saveExpertiseChanges: () => void;
  let saveDocumentsChanges: () => void;

  const forceRefresh = useCallback(() => {
    setRefreshTrigger((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        await fetchExpertiseList();
        const data = await getTeacherProfile();
        if (data.success && data.result) {
          setProfile(data.result);
          setEditedProfile({
            firstName: data.result.firstName,
            lastName: data.result.lastName,
            phoneNumber: data.result.phoneNumber ?? undefined,
            address: data.result.address ?? undefined,
            country: data.result.country ?? undefined,
            gender: data.result.gender ?? undefined,
            description: data.result.description ?? undefined,
          });
        } else {
          setError(data.message || "Failed to load profile data");
          showErrorToast(data.message || "Failed to load profile data");
        }
        await fetchTeacherExpertise();
      } catch (err: any) {
        setError(err.message || "An unexpected error occurred");
        showErrorToast(err.message || "An unexpected error occurred");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [refreshTrigger]);

  const fetchExpertiseList = async () => {
    try {
      const response = await getAllExpertise();
      if (response.success && response.result) {
        setAvailableExpertise(response.result);
      } else {
        throw new Error(response.message || "Failed to fetch expertise list");
      }
    } catch {
      setStatusMessage({
        type: "error",
        message: "Không thể tải danh sách chuyên môn",
      });
    }
  };

  const fetchTeacherExpertise = async () => {
    try {
      const data = await getExpertisesByTeacher();
      if (data.success && Array.isArray(data.result)) {
        const expertiseData: Expertise[] = data.result;
        setProfile((prev) =>
          prev ? { ...prev, expertises: expertiseData } : null
        );
        setSelectedExpertise(expertiseData.map((exp) => exp.name));
      } else {
        throw new Error(data.message || "Failed to fetch teacher expertise");
      }
    } catch {
      setStatusMessage({
        type: "error",
        message: "Không thể tải danh sách chuyên môn của giáo viên",
      });
    }
  };

  useEffect(() => {
    if (statusMessage) {
      const timer = setTimeout(() => setStatusMessage(undefined), 3000);
      return () => clearTimeout(timer);
    }
  }, [statusMessage]);

  const startEditing = (tab: string) => {
    setEditingTab(tab);
    setStatusMessage(undefined);
    if (tab === "expertise" && profile?.expertises) {
      setSelectedExpertise(profile.expertises.map((exp) => exp.name));
    }
  };

  const cancelEditing = useCallback(() => {
    setEditingTab(undefined);
    setStatusMessage(undefined);
    forceRefresh();
    if (profile) {
      setEditedProfile({
        firstName: profile.firstName,
        lastName: profile.lastName,
        phoneNumber: profile.phoneNumber ?? undefined,
        address: profile.address ?? undefined,
        country: profile.country ?? undefined,
        gender: profile.gender ?? undefined,
        description: profile.description ?? undefined,
      });
      setSelectedExpertise(profile.expertises?.map((exp) => exp.name) || []);
    }
  }, [profile, forceRefresh]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="text-center bg-white p-8 rounded-xl shadow-lg">
          <div className="relative w-20 h-20 mx-auto mb-4">
            <Loader2 className="animate-spin w-full h-full text-blue-600 absolute" />
            <User className="w-8 h-8 text-blue-300 absolute inset-0 m-auto" />
          </div>
          <span className="text-gray-700 font-medium text-lg">
            Loading information...
          </span>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="text-center bg-white p-8 rounded-xl shadow-lg max-w-md">
          <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-10 h-10 text-red-500" />
          </div>
          <h3 className="text-xl font-semibold text-red-600 mb-2">
            Something went wrong!!!
          </h3>
          <p className="text-gray-700">
            {error || "Không thể tải thông tin giáo viên"}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-3 ml-1 mr-2">
      {statusMessage && (
        <div
          className={`fixed top-4 right-4 z-50 p-3 rounded-lg shadow-lg ${
            statusMessage.type === "success"
              ? "bg-green-100 border border-green-200 text-green-800"
              : "bg-red-100 border border-red-200 text-red-800"
          }`}
        >
          <div className="flex items-center">
            {statusMessage.type === "success" ? (
              <Check className="w-5 h-5 mr-2" />
            ) : (
              <AlertTriangle className="w-5 h-5 mr-2" />
            )}
            <p>{statusMessage.message}</p>
          </div>
        </div>
      )}

      <div className="w-full max-w-[1800px] mx-auto left-0">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="bg-white rounded-lg shadow-sm overflow-hidden mb-3">
            <div className="border-b border-gray-200 flex justify-between items-center pr-3">
              <TabsList className="flex-1 h-auto p-0 bg-transparent overflow-x-auto flex-nowrap">
                <TabsTrigger
                  value="info"
                  className="py-2 px-3 flex-shrink-0 whitespace-nowrap"
                >
                  Personal information
                </TabsTrigger>
                <TabsTrigger
                  value="expertise"
                  className="py-2 px-3 flex-shrink-0 whitespace-nowrap"
                >
                  Professional
                </TabsTrigger>
                <TabsTrigger
                  value="documents"
                  className="py-2 px-3 flex-shrink-0 whitespace-nowrap"
                >
                  Images
                </TabsTrigger>
              </TabsList>

              {editingTab ? (
                <div className="flex items-center">
                  <Button
                    variant="outline"
                    onClick={cancelEditing}
                    className="flex items-center mr-2 h-8"
                  >
                    <X className="w-4 h-4 mr-1" />
                    Cancel
                  </Button>
                  <Button
                    onClick={() => {
                      if (editingTab === "info") saveInfoChanges();
                      else if (editingTab === "expertise")
                        saveExpertiseChanges();
                      else if (editingTab === "documents")
                        saveDocumentsChanges();
                    }}
                    className="flex items-center h-8"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4 mr-1" />
                    )}
                    Save
                  </Button>
                </div>
              ) : (
                <Button
                  onClick={() => startEditing(activeTab)}
                  className="flex items-center h-8"
                >
                  <Edit className="w-4 h-4 mr-1" />
                  Edit
                </Button>
              )}
            </div>

            <div className="p-3">
              <InfoTab
                profile={profile}
                setProfile={setProfile}
                editingTab={editingTab}
                editedProfile={editedProfile}
                setEditedProfile={setEditedProfile}
                setStatusMessage={setStatusMessage}
                isSubmitting={isSubmitting}
                setIsSubmitting={setIsSubmitting}
                setSaveInfoChanges={(fn) => (saveInfoChanges = fn)}
                cancelEditing={cancelEditing}
              />
              <ExpertiseTab
                profile={profile}
                setProfile={setProfile}
                editingTab={editingTab}
                availableExpertise={availableExpertise}
                selectedExpertise={selectedExpertise}
                setSelectedExpertise={setSelectedExpertise}
                setStatusMessage={setStatusMessage}
                isSubmitting={isSubmitting}
                setIsSubmitting={setIsSubmitting}
                setSaveExpertiseChanges={(fn) => (saveExpertiseChanges = fn)}
                cancelEditing={cancelEditing}
              />
              <DocumentsTab
                profile={profile}
                setProfile={setProfile}
                editingTab={editingTab}
                setStatusMessage={setStatusMessage}
                isSubmitting={isSubmitting}
                setIsSubmitting={setIsSubmitting}
                setSaveDocumentsChanges={(fn) => (saveDocumentsChanges = fn)}
                cancelEditing={cancelEditing}
              />
            </div>
          </div>
        </Tabs>
      </div>
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        closeOnClick
        pauseOnHover
      />
    </div>
  );
};

export default ProfileTeacher;
