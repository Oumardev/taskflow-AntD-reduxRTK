import { render, screen } from '@testing-library/react';
import { describe, test, expect, vi } from 'vitest';
import NotFoundPage from '../index';
import { BrowserRouter } from 'react-router-dom';
import { paths } from '../../../routes/paths';

// Mock pour react-router-dom
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    // BrowserRouter est nécessaire pour le rendu du Link
  };
});

describe('NotFoundPage', () => {
  // Helper pour rendre le composant avec le router nécessaire
  const renderWithRouter = () => {
    return render(
      <BrowserRouter>
        <NotFoundPage />
      </BrowserRouter>
    );
  };

  test('affiche le titre 404', () => {
    renderWithRouter();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('404 - Page Non Trouvée');
  });

  test('affiche le message d\'erreur', () => {
    renderWithRouter();
    expect(screen.getByText('La page que vous recherchez n\'existe pas.')).toBeInTheDocument();
  });

  test('affiche un lien vers la page d\'accueil', () => {
    renderWithRouter();
    
    const homeLink = screen.getByRole('link', { name: 'Retourner à l\'accueil' });
    expect(homeLink).toBeInTheDocument();
    expect(homeLink).toHaveAttribute('href', paths.root);
  });
});
