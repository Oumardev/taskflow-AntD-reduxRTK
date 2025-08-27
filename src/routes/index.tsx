import { createBrowserRouter } from 'react-router-dom';
import type { RouteObject } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import NotFoundPage from '../pages/NotFound';
import type { RoutesConfig } from './types';
import HomePage from '../pages/Home';

// Chemins d'application
import { paths } from './paths';
import LoginPage from '../pages/Login';
import RegisterPage from '../pages/Register';
import ProjetPage from '../pages/projet';
import ProjetDetails from '../pages/projet/details';
import ProtectedRoute from './ProtectedRoute';


/**
 * Définit quelles routes nécessitent l'authentification ou non
 */
const routeAuthRequirements = {
  [paths.root]: true,        // Accueil - nécessite authentification
  [paths.projet]: true,      // Projets - nécessite authentification
  [paths.projetDetails]: true, // Détails du projet - nécessite authentification
  [paths.login]: false,      // Login - ne nécessite pas d'authentification (au contraire)
  [paths.register]: false,   // Register - ne nécessite pas d'authentification (au contraire)
  [paths.notFound]: false,   // 404 - accessible à tous
};

/**
 * Configuration des routes de l'application
 */
const routesConfig: RoutesConfig = {
  root: {
    path: paths.root,
    component: HomePage,
    layout: MainLayout,
    title: 'Accueil',
  },
  register: {
    path: paths.register,
    component: RegisterPage,
    title: 'S\'inscrire',
  },
  projet: {
    path: paths.projet,
    component: ProjetPage,
    layout: MainLayout,
    title: 'Mes projets',
  },
  projetDetails: {
    path: paths.projetDetails,
    component: ProjetDetails,
    layout: MainLayout,
    title: 'Détails du projet',
  },
  notFound: {
    path: paths.notFound,
    component: NotFoundPage,
    title: '404 - Page non trouvée',
  },
  login: {
    path: paths.login,
    component: LoginPage,
    title: 'Login',
  },
};

/**
 * Convertit la configuration de routes en objets de routes React Router
 * avec la logique de protection des routes
 */
const createRoutes = (): RouteObject[] => {
  return Object.entries(routesConfig).map(([_, route]) => {
    const { path, component, layout } = route;
    const isAuthRequired = routeAuthRequirements[path as keyof typeof routeAuthRequirements] ?? true;

    return {
      path,
      element: (
        <ProtectedRoute 
          component={component} 
          layout={layout} 
          isAuthRequired={isAuthRequired}
        />
      ),
    };
  });
};

/**
 * Crée et exporte le routeur de l'application
 */
export const router = createBrowserRouter(createRoutes());
