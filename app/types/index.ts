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

export interface Item {
    id: number;
    name: string;
    description?: string;
    location: {
        latitude: number;
        longitude: number;
    };
    created_at?: string;
    updated_at?: string;
}

export interface CreateItemDto {
    name: string;
    description?: string;
    latitude: number;
    longitude: number;
}


