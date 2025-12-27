export interface UserProfile {
  id: string;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface SignupFormData {
  email: string;
  password: string;
  confirmPassword: string;
}

export interface ProfileSetupFormData {
  username: string;
  firstName: string;
  lastName: string;
  avatarFile: File | null;
}
