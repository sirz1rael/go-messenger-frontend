import { useAuthStore } from '@/store/authStore'
import { UserProfile } from '@/types'
import axios from 'axios'

const API_URL = 'http://localhost:8080/api/v1'

export const userApi = {
    getProfile: async (token: string | null): Promise<UserProfile> => {
        const user_id = useAuthStore.getState().user?.id
        const response = await axios.get(`${API_URL}/users/get_profile/${user_id}`, {
            headers: {
                Authorization: `Bearer ${token}`,
                
            }, validateStatus: (status) => status < 500
        });

        if (response.status !== 200) {
            throw new Error(response.data?.error || 'Failed to fetch profile');
        }

        return response.data;
    }
}