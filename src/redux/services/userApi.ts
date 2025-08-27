import type { User } from '../../models';
import { apiSlice } from './apiSlice';

interface LoginRequest {
    email: string;
    password: string;
}

interface RegisterRequest extends User { }

interface AuthResponse {
    accessToken: string
    refreshToken: string;
    user: User;
}

// Extension de l'API slice pour les endpoints relatifs aux utilisateurs
export const userApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        // Endpoint pour s'inscrire
        register: builder.mutation<AuthResponse, RegisterRequest>({
            query: (credentials) => ({
                url: '/auth/register',
                method: 'POST',
                body: credentials,
            }),
            invalidatesTags: ['User'],
        }),

        // Endpoint pour se connecter
        login: builder.mutation<AuthResponse, LoginRequest>({
            query: (credentials) => ({
                url: '/auth/login',
                method: 'POST',
                body: credentials,
            }),
            invalidatesTags: ['User'],
        }),

        // Endpoint pour se deconnecter
        logout: builder.mutation<User, { refreshToken: string }>({
            query: (data) => ({
                url: '/auth/logout',
                method: 'POST',
                body: data,
            }),
            invalidatesTags: ['User'],
        })
    }),
});

// Export des hooks générés automatiquement
export const {
    useRegisterMutation,
    useLoginMutation,
    useLogoutMutation,
} = userApi;
