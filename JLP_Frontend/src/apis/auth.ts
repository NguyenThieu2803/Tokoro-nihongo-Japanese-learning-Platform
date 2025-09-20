import { apiService } from "./api-config";

type Auth = {
  email: string;
  password: string;
};

export const register = async (data: Auth) => {
  const res = await apiService.post("/auth/register", data);
  return res.data;
};

export const login = async (data: Auth) => {
  const res = await apiService.post("/auth/login", data);
  return res.data;
};

export const changePassword = async (data: { passOld: string; passNew: string }) => {
  const res = await apiService.post("/change-password", data);
  return res.data;
}

export const continueWithGoogle = async () => {
  return apiService.get("/oauth2/login/google");
}

export const continueWithFacebook = async () => {
  return apiService.get("/oauth2/login/facebook");
}

export const refreshToken = async () => {
  const res = await apiService.post("/auth/refresh-token");
  return res.data;
};

export const logout = async () => {
  const res = await apiService.post("/auth/logout");
  return res.data;
};

export const me = async () => {
  const res = await apiService.get("/auth/me");
  return res.data;
}