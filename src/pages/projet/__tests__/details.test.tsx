import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, test, expect, vi, beforeEach } from 'vitest';
import * as projectApi from '../../../redux/services/projectApi';
import * as reactRouterDom from 'react-router-dom';
import ProjetDetails from '../details';

// Mock des dépendances
vi.mock('../../../redux/services/projectApi');
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: vi.fn(),
    useParams: vi.fn(),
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

// Mock du message d'Ant Design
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

// Mock de TableTasks
vi.mock('../../../components/TableTasks', () => ({
  default: vi.fn().mockImplementation(({ data }) => (
    <div data-testid="table-tasks">
      <div>Tâches: {data.length}</div>
    </div>
  ))
}));

// Mock de TaskModal
vi.mock('../../../components/dialog/TaskModal', () => ({
  default: vi.fn().mockImplementation(() => (
    <div data-testid="task-modal">Modal de tâche</div>
  ))
}));

describe('ProjetDetails', () => {
  const mockProject = {
    id: '1',
    name: 'Projet Test',
    description: 'Description du projet test',
    createdAt: '2023-01-15T12:30:45.000Z'
  };

  const mockTasks = [
    { id: '1', title: 'Tâche 1', description: 'Description de la tâche 1', status: 'todo', projectId: '1' },
    { id: '2', title: 'Tâche 2', description: 'Description de la tâche 2', status: 'in_progress', projectId: '1' },
  ];

  const mockNavigate = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    
    // Mock de useParams pour simuler l'ID du projet dans l'URL
    vi.spyOn(reactRouterDom, 'useParams').mockReturnValue({ id: '1' });
    
    // Mock de useNavigate
    vi.spyOn(reactRouterDom, 'useNavigate').mockReturnValue(mockNavigate);
    
    // Mock des hooks de l'API
    vi.spyOn(projectApi, 'useGetProjectByIdQuery').mockReturnValue({
      data: mockProject,
      isLoading: false,
      error: undefined
    } as any);
    
    vi.spyOn(projectApi, 'useGetTaskByProjectIdQuery').mockReturnValue({
      data: mockTasks
    } as any);
  });

  test('affiche les informations du projet', () => {
    render(<ProjetDetails />);
    
    // Vérifier que les informations du projet sont affichées
    expect(screen.getByText('Projet Test')).toBeInTheDocument();
    expect(screen.getByText('Description du projet test')).toBeInTheDocument();
    expect(screen.getByText('2023-01-15')).toBeInTheDocument();
  });

  test('affiche la liste des tâches', () => {
    render(<ProjetDetails />);
    
    // Vérifier que le composant TableTasks est rendu avec les bonnes données
    const tableComponent = screen.getByTestId('table-tasks');
    expect(tableComponent).toBeInTheDocument();
    expect(screen.getByText('Tâches: 2')).toBeInTheDocument();
  });

  test('affiche un skeleton pendant le chargement', () => {
    // Modifier le mock pour simuler un chargement
    vi.spyOn(projectApi, 'useGetProjectByIdQuery').mockReturnValue({
      data: undefined,
      isLoading: true,
      error: undefined
    } as any);
    
    render(<ProjetDetails />);
    
    // Vérifier qu'un skeleton est affiché
    const skeleton = document.querySelector('.ant-skeleton');
    expect(skeleton).toBeInTheDocument();
    
    // Vérifier que le contenu principal n'est pas affiché
    expect(screen.queryByText('Projet Test')).not.toBeInTheDocument();
  });

  test('affiche un message d\'erreur si le projet n\'existe pas', () => {
    // Modifier le mock pour simuler une erreur
    vi.spyOn(projectApi, 'useGetProjectByIdQuery').mockReturnValue({
      data: undefined,
      isLoading: false,
      error: { status: 404 }
    } as any);
    
    render(<ProjetDetails />);
    
    // Vérifier que le message d'erreur est affiché
    expect(screen.getByText('Erreur')).toBeInTheDocument();
    expect(screen.getByText('Le projet n\'a pas pu être chargé ou n\'existe pas.')).toBeInTheDocument();
    
    // Vérifier que le bouton de retour est présent
    const backButton = screen.getByRole('button', { name: /retour à la liste des projets/i });
    expect(backButton).toBeInTheDocument();
  });

  test('navigue vers la liste des projets au clic sur le bouton de retour', async () => {
    // Modifier le mock pour simuler une erreur
    vi.spyOn(projectApi, 'useGetProjectByIdQuery').mockReturnValue({
      data: undefined,
      isLoading: false,
      error: { status: 404 }
    } as any);
    
    const user = userEvent.setup();
    render(<ProjetDetails />);
    
    // Cliquer sur le bouton de retour
    const backButton = screen.getByRole('button', { name: /retour à la liste des projets/i });
    await user.click(backButton);
    
    // Vérifier que la navigation est appelée avec le bon chemin
    expect(mockNavigate).toHaveBeenCalledWith('/projet');
  });

  test('ouvre la modal d\'ajout de tâche au clic sur le bouton flottant', async () => {
    const user = userEvent.setup();
    render(<ProjetDetails />);
    
    // Vérifier que la modal n'est pas affichée initialement
    expect(screen.queryByTestId('task-modal')).not.toBeInTheDocument();
    
    // Cliquer sur le bouton flottant
    const floatButton = screen.getByRole('button');
    await user.click(floatButton);
    
    // Vérifier que la modal est maintenant affichée
    expect(screen.getByTestId('task-modal')).toBeInTheDocument();
  });
});
