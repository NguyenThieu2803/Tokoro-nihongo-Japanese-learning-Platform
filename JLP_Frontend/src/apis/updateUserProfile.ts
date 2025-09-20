/* eslint-disable @typescript-eslint/no-explicit-any */

import { APIResponse, apiService } from './api-config';

interface Level {
  levelId: string;
  levelName: string;
}

export interface UserProfileResponse {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  address: string;
  country: string;
  gender: boolean;
  level: Level;
  avatar: string;
}

export interface UserInfo {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  address: string;
  country: string;
  gender: boolean;
  levelName: string;
}


export const updateUserProfile = async (userProfileData: UserInfo, avatarFile: File | null): Promise<any> => {
  const formData = new FormData();
  formData.append("userProfile", JSON.stringify(userProfileData));
  
  if (avatarFile) {
    formData.append('avatarFile', avatarFile);
  }

  console.log("FormData entries:", [...formData.entries()]);
  for (const pair of formData.entries()) {
    console.log(pair[0] + ': ' + (pair[1] instanceof Blob ? 'Blob' : pair[1]));
  }
  try {
    const response = await apiService.putFormData('/users/user-profile', formData)
    return response.data;
  } catch (error) {
    console.error('Failed to update user profile:', error);
    throw error;

  }
}

export const getUserProfile = async (): Promise<APIResponse<UserProfileResponse>> => {
  try {
    const response = await apiService.get('/users/user-profile');
    return response.data;
  } catch (error) {
    console.error('Failed to get user profile:', error);
    throw error;
  }
}
