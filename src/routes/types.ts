/**
 * Types pour le système de routage
 */

import { ComponentType, ReactNode } from 'react';
import { PathsKeys, paths } from './paths';

// Interface pour les métadonnées de route
export interface RouteConfig {
  path: string;
  component: ComponentType;
  layout?: ComponentType<{ children: ReactNode }>;
  title?: string;
  requireAuth?: boolean;
}

// Type pour la configuration complète du router
export type RoutesConfig = {
  [key in PathsKeys]?: RouteConfig;
};
