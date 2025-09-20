import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
  useRef,
  useCallback,
} from "react";
import { Role } from "../constants/roles";
import { login as loginApi, logout as logoutApi, me } from "../apis/auth";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { showErrorToast, showSuccessToast } from "../utils/toast";
import { ToastContainer } from "react-toastify";
import { useTranslation } from "react-i18next";
import { APIResponse } from "../apis/api-config";

// Update the User interface to reflect the new role structure
export interface User {
  userId: string;
  fullName?: string;
  avatar?: string;
  roles: {
    name: Role;
    description: string;
  }[];
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (updatedUser: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper functions for localStorage operations
const saveUserToStorage = (userData: User): void => {
  localStorage.setItem("userInfo", JSON.stringify(userData));
};

const removeUserFromStorage = (): void => {
  localStorage.removeItem("userInfo");
};

const getUserFromStorage = (): User | null => {
  const storedUser = localStorage.getItem("userInfo");
  if (storedUser) {
    try {
      return JSON.parse(storedUser) as User;
    } catch (e) {
      console.error("Failed to parse user data from localStorage", e);
      return null;
    }
  }
  return null;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchParams] = useSearchParams();
  const authCheckCompletedRef = useRef(false);

  // Handle redirect after successful login based on role
  const redirectAfterLogin = useCallback(
    (userData: User) => {
      if (userData.roles.length > 0) {
        // Check if user has TEACHER role
        const hasTeacherRole = userData.roles.some(
          (role) => role.name === Role.TEACHER
        );
        // Check if user has ADMIN role
        const hasAdminRole = userData.roles.some(
          (role) => role.name === Role.ADMIN
        );
        // Check if user has LEARNER role
        const hasLearnerRole = userData.roles.some(
          (role) => role.name === Role.LEARNER
        );

        if (hasAdminRole) {
          navigate("/admin/dashboard");
        } else if (hasTeacherRole) {
          navigate("/teacher");
        } else if (hasLearnerRole) {
          navigate("/");
        } else {
          navigate("/");
        }
      } else {
        navigate("/");
      }
    },
    [navigate]
  );

  // Clear auth data and redirect to login if needed
  const clearAuthData = useCallback(
    (redirectToLogin: boolean = false) => {
      setUser(null);
      removeUserFromStorage();
      if (redirectToLogin && !location.pathname.includes("/login")) {
        navigate("/login");
      }
    },
    [navigate, location.pathname]
  );

  // Check authentication status on app load
  useEffect(() => {
    // Skip if we've already completed an auth check in this session
    if (authCheckCompletedRef.current && !searchParams.get("success")) {
      return;
    }

    const checkAuth = async () => {
      try {
        setLoading(true);
        const isLoggedIn = searchParams.get("success") === "true";

        if (isLoggedIn) {
          // Handle OAuth login success
          const data: APIResponse = await me();

          if (data.success && data.result) {
            const userData = data.result as User;
            setUser(userData);
            saveUserToStorage(userData);
          } else {
            throw new Error("Invalid user data received from API");
          }
        } else {
          // Check if user exists in localStorage
          const storedUser = getUserFromStorage();
          if (storedUser) {
            // Get fresh user data from API
            try {
              const data: APIResponse = await me();

              if (data.success && data.result) {
                const freshUserData = data.result as User;
                setUser(freshUserData);
                saveUserToStorage(freshUserData);
              } else {
                throw new Error("Failed to refresh user data");
              }
            } catch (error) {
              console.error("Failed to refresh user data", error);
              clearAuthData(true);
            }
          }
        }
        // Mark that we've completed an auth check
        authCheckCompletedRef.current = true;
      } catch (error) {
        console.error("Authentication check failed", error);
        clearAuthData(true);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [searchParams, clearAuthData]);

  const login = async (email: string, password: string) => {
    try {
      const data: APIResponse = await loginApi({ email, password });

      if (data.success && data.result) {
        const userData = data.result as User;
        setUser(userData);
        saveUserToStorage(userData);
        showSuccessToast(t("login.loginSuccess"));
        setTimeout(() => {
          redirectAfterLogin(userData);
        }, 3500);
        redirectAfterLogin(userData);
      } else {
        showErrorToast(data.message || t("login.invalidCredentials"));
        clearAuthData();
      }
    } catch (error: unknown) {
      console.error("Login failed", error);

      // Type guard for error with response property
      if (error && typeof error === "object" && "response" in error) {
        const errorObj = error as {
          response?: { data?: { message?: string } };
        };
        showErrorToast(
          errorObj.response?.data?.message || t("login.invalidCredentials")
        );
      } else {
        showErrorToast(t("login.invalidCredentials"));
      }

      clearAuthData();
    }
  };

  // New function to update user data
  const updateUser = (updatedUser: Partial<User>) => {
    setUser((prevUser) => {
      if (!prevUser) return null;
      const newUser = { ...prevUser, ...updatedUser };
      saveUserToStorage(newUser);
      return newUser;
    });
  };

  // Helper function to safely show toast messages
  const safeShowToast = useCallback((message: string, isSuccess: boolean) => {
    if (isSuccess) {
      showSuccessToast(message);
    } else {
      showErrorToast(message);
    }
  }, []);

  // Improved logout with proper cleanup
  const logout = async () => {
    try {
      const data = await logoutApi();
      if (!data.success) {
        safeShowToast(t("logout.logoutFailed"), false);
        return;
      }

      // Clear user data immediately
      clearAuthData();

      // Navigate first, then show toast
      navigate("/login");

      // Use setTimeout without returning cleanup function
      setTimeout(() => {
        safeShowToast(t("logout.logoutSuccess"), true);
      }, 500);
    } catch (error) {
      console.error("Logout failed", error);
      safeShowToast(t("logout.logoutFailed"), false);
    }
  };

  const contextValue: AuthContextType = {
    user,
    loading,
    login,
    logout,
    updateUser,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
      <ToastContainer limit={3} autoClose={3000} />
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
