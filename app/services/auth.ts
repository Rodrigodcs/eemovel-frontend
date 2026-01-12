import { apiRequest } from '@/app/utils/api';
import { LoginDto, RegisterDto, User } from '../types';

export async function login(data: LoginDto) {
  const response = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return response.json();
}

export async function register(data: RegisterDto) {
  const response = await apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return response.json();
}

export async function getMe(): Promise<User> {
  const response = await apiRequest('/auth/me', {
    method: 'GET',
  });
  return response.json();
}



