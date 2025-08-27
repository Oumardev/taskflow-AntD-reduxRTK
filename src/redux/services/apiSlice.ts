import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const BASE_URL = 'http://[::1]:8220/api';

// Fonction pour obtenir les tokens du localStorage
const getTokens = () => {
  return {
    token: localStorage.getItem('token'),
    refreshToken: localStorage.getItem('refreshToken')
  };
};

// Fonction pour sauvegarder les tokens dans le localStorage
const saveTokens = (token: string, refreshToken: string) => {
  localStorage.setItem('token', token);
  localStorage.setItem('refreshToken', refreshToken);
};

// Configuration de base pour fetchBaseQuery
const baseQuery = fetchBaseQuery({
  baseUrl: BASE_URL,
  prepareHeaders: (headers) => {
    const { token } = getTokens();
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

// Wrapper pour gérer le refresh token
const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  // Première tentative avec le token actuel
  let result = await baseQuery(args, api, extraOptions);
  
  // Si nous obtenons un 401 (Unauthorized), le token est peut-être expiré
  if (result.error && result.error.status === 401) {
    console.log('Token expiré. Tentative de refresh...');
    
    const { refreshToken } = getTokens();
    
    if (!refreshToken) {
      console.log('Pas de refresh token disponible');
      return result;
    }
    
    // Tentative de refresh du token
    const refreshResult = await baseQuery(
      { 
        url: '/auth/refresh-token', 
        method: 'POST',
        body: { refreshToken }
      },
      api,
      extraOptions
    );
    
    if (refreshResult.data) {
      // Stocke les nouveaux tokens
      const { token: newToken, refreshToken: newRefreshToken } = refreshResult.data as any;
      saveTokens(newToken, newRefreshToken);
      
      // Réessaie la requête initiale avec le nouveau token
      result = await baseQuery(args, api, extraOptions);
    } else {
      // Échec du refresh, déconnexion de l'utilisateur
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      // Vous pourriez ici rediriger vers la page de connexion ou dispatcher une action de déconnexion
    }
  }
  
  return result;
};

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  endpoints: () => ({}),
  tagTypes: ['User', 'Project', 'statistic', 'Task'],
});

export const {
  util: { getRunningQueriesThunk },
} = apiSlice;
