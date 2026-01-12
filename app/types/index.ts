export interface LoginDto {
    username: string;
    password: string;
}

export interface RegisterDto {
    username: string;
    email: string;
    password: string;
}

export interface AuthResponse {
    access_token: string;
}

export interface User {
    id: number;
    username: string;
    email: string;
}


