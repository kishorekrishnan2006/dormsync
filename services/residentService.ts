
import { API_BASE_URL } from './config';

export interface CreateResidentData {
    id: string;
    name: string;
    roomNumber?: string;
    floorNumber?: string;
    bedAllocation?: string;
    password?: string;
}

export const addResident = async (data: CreateResidentData): Promise<{ success: boolean; message: string }> => {
    try {
        const response = await fetch(`${API_BASE_URL}/residents`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                ...data,
                password: data.password || '1234', // Default password if not provided
            }),
        });

        const result = await response.json();

        if (!response.ok) {
            return { success: false, message: result.message || 'Failed to add resident' };
        }

        return { success: true, message: 'Resident added successfully' };
    } catch (error) {
        console.error('Error adding resident:', error);
        return { success: false, message: 'Network error details' };
    }
};
export const removeResident = async (id: string): Promise<{ success: boolean; message: string }> => {
    try {
        const response = await fetch(`${API_BASE_URL}/residents/${id}`, {
            method: 'DELETE',
        });

        const result = await response.json();

        if (!response.ok) {
            return { success: false, message: result.message || 'Failed to remove resident' };
        }

        return { success: true, message: 'Resident removed successfully' };
    } catch (error) {
        console.error('Error removing resident:', error);
        return { success: false, message: 'Network error details' };
    }
};
