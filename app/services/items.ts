import { apiRequest } from '@/app/utils/api';
import { CreateItemDto, Item } from '../types';

export async function getItems(): Promise<Item[]> {
    const response = await apiRequest('/items', {
        method: 'GET',
    });
    return response.json();
}

export async function createItem(data: CreateItemDto): Promise<Item> {
    const response = await apiRequest('/items', {
        method: 'POST',
        body: JSON.stringify(data),
    });
    return response.json();
}

export async function updateItem(id: number, data: Partial<CreateItemDto>): Promise<Item> {
    const response = await apiRequest(`/items/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
    return response.json();
}

export async function deleteItem(id: number): Promise<void> {
    await apiRequest(`/items/${id}`, {
        method: 'DELETE',
    });
}
