import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RegisterPage from '../index';
import { describe, test, expect, vi, beforeEach } from 'vitest';
import * as userApi from '../../../redux/services/userApi';
import * as reactRouterDom from 'react-router-dom';
import { paths } from '../../../routes/paths';
import { message } from 'antd';

// Mock des dépendances
vi.mock('../../../redux/services/userApi');
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: vi.fn(),
  };
});

// Mock d'Ant Design
vi.mock('antd', async () => {
  const actual = await vi.importActual('antd');
  return { 
    ...actual,
    message: {
      success: vi.fn(),
      error: vi.fn(),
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

describe('RegisterPage', () => {
  const mockRegisterResponse = {
    accessToken: 'mock-access-token',
    refreshToken: 'mock-refresh-token',
    user: {
      id: 1,
      name: 'Test User',
      email: 'test@example.com'
    }
  };

  const mockNavigate = vi.fn();
  const mockRegisterMutation = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    
    // Reset localStorage pour chaque test
    window.localStorage.clear();
    
    // Configuration des mocks
    mockNavigate.mockImplementation(() => {});
    vi.spyOn(reactRouterDom, 'useNavigate').mockReturnValue(mockNavigate);
    
    // Mock de useRegisterMutation
    mockRegisterMutation.mockImplementation(() => Promise.resolve(mockRegisterResponse));
    vi.spyOn(userApi, 'useRegisterMutation').mockReturnValue([
      mockRegisterMutation,
      { isLoading: false }
    ] as any);
  });

  test('affiche le formulaire d\'inscription avec les champs requis', () => {
    render(<RegisterPage />);
    
    // Vérifier que le titre et le texte d'introduction sont présents
    expect(screen.getByRole('heading', { name: 'S\'inscrire' })).toBeInTheDocument();
    expect(screen.getByText(/Bienvenue sur Taks Flow/i)).toBeInTheDocument();
    
    // Vérifier que tous les champs du formulaire sont présents
    expect(screen.getByPlaceholderText('Name')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Email')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Password')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Confirm Password')).toBeInTheDocument();
    
    // Vérifier que la checkbox "Se souvenir de moi" est présente et cochée par défaut
    const rememberCheckbox = screen.getByRole('checkbox', { name: /Se souvenir de moi/i });
    expect(rememberCheckbox).toBeInTheDocument();
    expect(rememberCheckbox).toBeChecked();
    
    // Vérifier que le bouton d'inscription est présent
    expect(screen.getByRole('button', { name: /S'inscrire/i })).toBeInTheDocument();
    
    // Vérifier que le lien vers la page de connexion est présent
    expect(screen.getByText(/Vous avez déjà un compte/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Se connecter/i })).toBeInTheDocument();
  });

  test('soumission du formulaire avec données valides', async () => {
    const unwrapMock = vi.fn().mockResolvedValue(mockRegisterResponse);
    mockRegisterMutation.mockReturnValue({ unwrap: unwrapMock });
    
    const user = userEvent.setup();
    render(<RegisterPage />);
    
    // Remplir le formulaire
    await user.type(screen.getByPlaceholderText('Name'), 'Test User');
    await user.type(screen.getByPlaceholderText('Email'), 'test@example.com');
    await user.type(screen.getByPlaceholderText('Password'), 'password123');
    await user.type(screen.getByPlaceholderText('Confirm Password'), 'password123');
    
    // Soumettre le formulaire
    await user.click(screen.getByRole('button', { name: /S'inscrire/i }));
    
    // Vérifier que la fonction d'inscription a été appelée avec les bons paramètres
    await waitFor(() => {
      expect(mockRegisterMutation).toHaveBeenCalledWith({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123'
      });
    });
    
    // Vérifier que les tokens sont stockés dans localStorage
    expect(window.localStorage.getItem('token')).toBe('mock-access-token');
    expect(window.localStorage.getItem('refreshToken')).toBe('mock-refresh-token');
    
    // Vérifier le message de succès et la navigation
    expect(vi.mocked(message.success)).toHaveBeenCalledWith('Inscription réussie!');
    expect(mockNavigate).toHaveBeenCalledWith(paths.root);
  });

  test('ne stocke pas les tokens si "Se souvenir de moi" est décoché', async () => {
    const unwrapMock = vi.fn().mockResolvedValue(mockRegisterResponse);
    mockRegisterMutation.mockReturnValue({ unwrap: unwrapMock });
    
    const user = userEvent.setup();
    render(<RegisterPage />);
    
    // Remplir le formulaire
    await user.type(screen.getByPlaceholderText('Name'), 'Test User');
    await user.type(screen.getByPlaceholderText('Email'), 'test@example.com');
    await user.type(screen.getByPlaceholderText('Password'), 'password123');
    await user.type(screen.getByPlaceholderText('Confirm Password'), 'password123');
    
    // Décocher la checkbox "Se souvenir de moi"
    await user.click(screen.getByRole('checkbox', { name: /Se souvenir de moi/i }));
    
    // Soumettre le formulaire
    await user.click(screen.getByRole('button', { name: /S'inscrire/i }));
    
    // Vérifier que la fonction d'inscription a été appelée
    await waitFor(() => {
      expect(mockRegisterMutation).toHaveBeenCalled();
    });
    
    // Vérifier que les tokens ne sont pas stockés
    expect(window.localStorage.getItem('token')).toBeNull();
    expect(window.localStorage.getItem('refreshToken')).toBeNull();
  });

  test('validation des mots de passe non correspondants', async () => {
    const user = userEvent.setup();
    render(<RegisterPage />);
    
    // Remplir le formulaire avec des mots de passe différents
    await user.type(screen.getByPlaceholderText('Name'), 'Test User');
    await user.type(screen.getByPlaceholderText('Email'), 'test@example.com');
    await user.type(screen.getByPlaceholderText('Password'), 'password123');
    await user.type(screen.getByPlaceholderText('Confirm Password'), 'password456');
    
    // Soumettre le formulaire
    await user.click(screen.getByRole('button', { name: /S'inscrire/i }));
    
    // Vérifier le message d'erreur de validation
    await waitFor(() => {
      expect(screen.getByText('Les mots de passe ne correspondent pas !')).toBeInTheDocument();
    });
    
    // Vérifier que la fonction d'inscription n'a pas été appelée
    expect(mockRegisterMutation).not.toHaveBeenCalled();
  });

  test('affiche un message d\'erreur en cas d\'échec d\'inscription', async () => {
    const errorResponse = {
      data: { message: 'Cet email est déjà utilisé' }
    };
    
    const unwrapMock = vi.fn().mockRejectedValue(errorResponse);
    mockRegisterMutation.mockReturnValue({ unwrap: unwrapMock });
    
    const user = userEvent.setup();
    render(<RegisterPage />);
    
    // Remplir et soumettre le formulaire
    await user.type(screen.getByPlaceholderText('Name'), 'Test User');
    await user.type(screen.getByPlaceholderText('Email'), 'existing@example.com');
    await user.type(screen.getByPlaceholderText('Password'), 'password123');
    await user.type(screen.getByPlaceholderText('Confirm Password'), 'password123');
    await user.click(screen.getByRole('button', { name: /S'inscrire/i }));
    
    // Vérifier le message d'erreur
    await waitFor(() => {
      expect(vi.mocked(message.error)).toHaveBeenCalledWith('Cet email est déjà utilisé');
    });
    
    // Vérifier que la navigation n'a pas eu lieu
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  test('affiche un message d\'erreur générique si pas de message spécifique', async () => {
    const errorResponse = { status: 500 };
    
    const unwrapMock = vi.fn().mockRejectedValue(errorResponse);
    mockRegisterMutation.mockReturnValue({ unwrap: unwrapMock });
    
    const user = userEvent.setup();
    render(<RegisterPage />);
    
    // Remplir et soumettre le formulaire
    await user.type(screen.getByPlaceholderText('Name'), 'Test User');
    await user.type(screen.getByPlaceholderText('Email'), 'test@example.com');
    await user.type(screen.getByPlaceholderText('Password'), 'password123');
    await user.type(screen.getByPlaceholderText('Confirm Password'), 'password123');
    await user.click(screen.getByRole('button', { name: /S'inscrire/i }));
    
    // Vérifier le message d'erreur générique
    await waitFor(() => {
      expect(vi.mocked(message.error)).toHaveBeenCalledWith('Erreur lors de l\'inscription');
    });
  });

  test('affiche un indicateur de chargement sur le bouton pendant l\'inscription', () => {
    // Mock isLoading à true
    vi.spyOn(userApi, 'useRegisterMutation').mockReturnValue([
      mockRegisterMutation,
      { isLoading: true }
    ] as any);
    
    render(<RegisterPage />);
    
    // Vérifier que le bouton a la propriété loading
    const submitButton = screen.getByRole('button', { name: /S'inscrire/i });
    expect(submitButton).toHaveClass('ant-btn-loading');
  });
});
