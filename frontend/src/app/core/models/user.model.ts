export interface User {
  id: string;
  name: string;
  nameAr?: string;
  email: string;
  role: 'admin' | 'teacher' | 'student';
  phone?: string;
  avatar?: string;
  isActive: boolean;
  points: number;
  badge: 'bronze' | 'silver' | 'gold' | 'platinum';
  preferredLang: 'ar' | 'en';
  createdAt?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  nameAr?: string;
  email: string;
  password: string;
  role?: string;
  phone?: string;
}
