import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LoginPage from '../index';
import { describe, test, expect, vi, beforeEach } from 'vitest';
import * as userApi from '../../../redux/services/userApi';
import * as reactRouterDom from 'react-router-dom';
import { paths } from '../../../routes/paths';

// Mock des dépendances
vi.mock('../../../redux/services/userApi');
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: vi.fn(),
  };
});

// Mock du App.useApp() d'Ant Design
const mockMessage = {
  success: vi.fn(),
  error: vi.fn(),
};

vi.mock('antd', async () => {
  const actual = await vi.importActual('antd');
  return {
    ...actual,
    App: {
      useApp: () => ({
        message: mockMessage,
      }),
    },
  };
});

// Mock de window.matchMedia pour Ant Design
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock de localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    clear: () => {
      store = {};
    }
  };
})();
Object.defineProperty(window, 'localStorage', { value: localStorageMock });

describe('LoginPage', () => {
  const mockLoginResponse = {
    accessToken: 'mock-access-token',
    refreshToken: 'mock-refresh-token',
    user: {
      id: 1,
      email: 'test@example.com'
    }
  };

  const mockNavigate = vi.fn();
  const mockLoginMutation = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    
    // Reset localStorage pour chaque test
    window.localStorage.clear();
    
    // Configuration des mocks
    mockNavigate.mockImplementation(() => {});
    vi.spyOn(reactRouterDom, 'useNavigate').mockReturnValue(mockNavigate);
    
    // Mock de useLoginMutation
    mockLoginMutation.mockImplementation(() => Promise.resolve(mockLoginResponse));
    vi.spyOn(userApi, 'useLoginMutation').mockReturnValue([
      mockLoginMutation,
      { isLoading: false }
    ] as any);
  });

  test('affiche le formulaire de connexion avec les champs requis', () => {
    render(<LoginPage />);
    
    // Utiliser getByRole pour le titre car il y a probablement plusieurs éléments avec ce texte
    expect(screen.getByRole('heading', { name: 'Se connecter' })).toBeInTheDocument();
    expect(screen.getByText(/Bienvenue sur Taks Flow/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Email')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Password')).toBeInTheDocument();
    expect(screen.getByText('Se souvenir de moi')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Se connecter/i })).toBeInTheDocument();
    expect(screen.getByText(/Pas encore de compte/i)).toBeInTheDocument();
    expect(screen.getByText("S'inscrire")).toBeInTheDocument();
  });

  test('soumission du formulaire avec credentials valides', async () => {
    const unwrapMock = vi.fn().mockResolvedValue(mockLoginResponse);
    mockLoginMutation.mockReturnValue({ unwrap: unwrapMock });
    
    render(<LoginPage />);
    
    // Remplir le formulaire
    await userEvent.type(screen.getByPlaceholderText('Email'), 'test@example.com');
    await userEvent.type(screen.getByPlaceholderText('Password'), 'password123');
    
    // Vérifier que la checkbox est cochée par défaut
    const rememberCheckbox = screen.getByRole('checkbox');
    expect(rememberCheckbox).toBeChecked();
    
    // Soumettre le formulaire
    await userEvent.click(screen.getByRole('button', { name: /Se connecter/i }));
    
    // Vérifier que la fonction de login a été appelée avec les bons paramètres
    await waitFor(() => {
      expect(mockLoginMutation).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123'
      });
    });
    
    // Vérifier que les tokens sont stockés dans localStorage
    expect(window.localStorage.getItem('token')).toBe('mock-access-token');
    expect(window.localStorage.getItem('refreshToken')).toBe('mock-refresh-token');
    
    // Vérifier le message de succès et la navigation
    expect(mockMessage.success).toHaveBeenCalledWith('Inscription réussie!');
    expect(mockNavigate).toHaveBeenCalledWith(paths.root);
  });

  test('ne stocke pas les tokens si "Se souvenir de moi" est décoché', async () => {
    const unwrapMock = vi.fn().mockResolvedValue(mockLoginResponse);
    mockLoginMutation.mockReturnValue({ unwrap: unwrapMock });
    
    render(<LoginPage />);
    
    // Remplir le formulaire
    await userEvent.type(screen.getByPlaceholderText('Email'), 'test@example.com');
    await userEvent.type(screen.getByPlaceholderText('Password'), 'password123');
    
    // Décocher la checkbox "Se souvenir de moi"
    const rememberCheckbox = screen.getByRole('checkbox');
    await userEvent.click(rememberCheckbox);
    expect(rememberCheckbox).not.toBeChecked();
    
    // Soumettre le formulaire
    await userEvent.click(screen.getByRole('button', { name: /Se connecter/i }));
    
    // Vérifier que la fonction de login a été appelée
    await waitFor(() => {
      expect(mockLoginMutation).toHaveBeenCalled();
    });
    
    // Vérifier que les tokens ne sont pas stockés
    expect(window.localStorage.getItem('token')).toBeNull();
    expect(window.localStorage.getItem('refreshToken')).toBeNull();
  });

  test('affiche un message d\'erreur en cas d\'échec de connexion', async () => {
    const errorResponse = {
      data: { message: 'Identifiants incorrects' }
    };
    
    const unwrapMock = vi.fn().mockRejectedValue(errorResponse);
    mockLoginMutation.mockReturnValue({ unwrap: unwrapMock });
    
    render(<LoginPage />);
    
    // Remplir et soumettre le formulaire
    await userEvent.type(screen.getByPlaceholderText('Email'), 'test@example.com');
    await userEvent.type(screen.getByPlaceholderText('Password'), 'wrongpassword');
    await userEvent.click(screen.getByRole('button', { name: /Se connecter/i }));
    
    // Vérifier le message d'erreur
    await waitFor(() => {
      expect(mockMessage.error).toHaveBeenCalledWith('Identifiants incorrects');
    });
    
    // Vérifier que la navigation n'a pas eu lieu
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  test('affiche un message d\'erreur générique si pas de message spécifique', async () => {
    const errorResponse = { status: 500 };
    
    const unwrapMock = vi.fn().mockRejectedValue(errorResponse);
    mockLoginMutation.mockReturnValue({ unwrap: unwrapMock });
    
    render(<LoginPage />);
    
    // Remplir et soumettre le formulaire
    await userEvent.type(screen.getByPlaceholderText('Email'), 'test@example.com');
    await userEvent.type(screen.getByPlaceholderText('Password'), 'password');
    await userEvent.click(screen.getByRole('button', { name: /Se connecter/i }));
    
    // Vérifier le message d'erreur générique
    await waitFor(() => {
      expect(mockMessage.error).toHaveBeenCalledWith('Erreur lors de l\'inscription');
    });
  });

  test('affiche un indicateur de chargement sur le bouton pendant le login', () => {
    // Mock isLoading à true
    vi.spyOn(userApi, 'useLoginMutation').mockReturnValue([
      mockLoginMutation,
      { isLoading: true }
    ] as any);
    
    render(<LoginPage />);
    
    // Vérifier que le bouton a la propriété loading
    const submitButton = screen.getByRole('button', { name: /Se connecter/i });
    // Ant Design utilise un attribut loading="true" pour les boutons
    expect(submitButton).toHaveClass('ant-btn-loading');
  });
});
