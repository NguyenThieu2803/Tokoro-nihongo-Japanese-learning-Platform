import { useState, useEffect } from "react";
import { apiService } from "./api-config";

// Interface định nghĩa dữ liệu từ API
interface UserProfile {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  address: string;
  avatar: string;
}

const useUserProfile = () => {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await apiService.get("/users/user-profile");
        setUserProfile(response.data.result); // API trả về { success, message, result }
      } catch  {
        setError("Không thể tải thông tin giáo viên.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  return { userProfile, loading, error };
};

export default useUserProfile;
