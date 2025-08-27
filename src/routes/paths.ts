/**
 * Centralisation des chemins de l'application
 * 
 * Ce fichier contient toutes les routes de l'application
 * sous forme d'objet pour une meilleure maintenance et éviter les erreurs.
 */

// Routes principales
export const paths = {
  root: '/',
  projet: '/projet',
  projetDetails: '/project/:id',
  notFound: '*',
  login: '/login',
  register: '/register'
} as const;

// Types pour les routes
export type PathsKeys = keyof typeof paths;
