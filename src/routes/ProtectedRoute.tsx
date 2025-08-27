import React from 'react';
import { Navigate } from 'react-router-dom';
import { paths } from './paths';

interface ProtectedRouteProps {
  component: React.ComponentType;
  layout?: React.ComponentType<{ children: React.ReactNode }>;
  isAuthRequired?: boolean;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  component: Component, 
  layout: Layout,
  isAuthRequired = true
}) => {
  const token = localStorage.getItem('token');
  const isAuthenticated = !!token;
  
  // Si l'authentification est requise et que l'utilisateur n'est pas connecté
  if (isAuthRequired && !isAuthenticated) {
    return <Navigate to={paths.login} replace />;
  }
  
  // Si l'authentification n'est pas requise (pages de login/register) et que l'utilisateur est déjà connecté
  if (!isAuthRequired && isAuthenticated) {
    return <Navigate to={paths.root} replace />;
  }
  
  // Si la route a un layout
  if (Layout) {
    return (
      <Layout>
        <Component />
      </Layout>
    );
  }
  
  // Si la route n'a pas de layout
  return <Component />;
};

export default ProtectedRoute;
