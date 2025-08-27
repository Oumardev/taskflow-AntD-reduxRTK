import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, test, expect, vi, beforeEach } from 'vitest';
import TableTasks from '../TableTasks';
import * as projectApi from '../../redux/services/projectApi';
import { TaskPriority, TaskStatus } from '../../models';
import type { Task } from '../../models';

// Mock des dépendances
vi.mock('../../redux/services/projectApi');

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

describe('TableTasks', () => {
  // Données de test
  const mockTasks: Task[] = [
    {
      id: '1',
      title: 'Tâche 1',
      description: 'Description de la tâche 1',
      status: TaskStatus.TODO,
      priority: TaskPriority.LOW,
      // Suppression de projectId qui ne fait pas partie du type Task
    },
    {
      id: '2',
      title: 'Tâche 2',
      description: 'Description de la tâche 2',
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.MEDIUM,
      // Suppression de projectId qui ne fait pas partie du type Task
    },
    {
      id: '3',
      title: 'Tâche 3',
      description: 'Description de la tâche 3',
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      // Suppression de projectId qui ne fait pas partie du type Task
    },
  ];

  // Mocks de fonctions
  const mockSetEditedItem = vi.fn();
  const mockSetIsModalOpen = vi.fn();
  const mockDeleteTaskMutation = vi.fn();
  const mockUnwrap = vi.fn().mockResolvedValue({});

  beforeEach(() => {
    vi.clearAllMocks();
    
    // Configuration des mocks
    mockDeleteTaskMutation.mockReturnValue({ unwrap: mockUnwrap });
    vi.spyOn(projectApi, 'useDeleteTaskMutation').mockReturnValue([
      mockDeleteTaskMutation,
      { isLoading: false }
    ] as any);
  });

  test('affiche les données des tâches dans le tableau', () => {
    render(
      <TableTasks 
        data={mockTasks} 
        setEditedItem={mockSetEditedItem} 
        setIsModalOpen={mockSetIsModalOpen} 
      />
    );
    
    // Vérifier les titres de colonnes
    expect(screen.getByText('Titre')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
    expect(screen.getByText('Priority')).toBeInTheDocument();
    expect(screen.getByText('Action')).toBeInTheDocument();
    
    // Vérifier les données des tâches
    expect(screen.getByText('Tâche 1')).toBeInTheDocument();
    expect(screen.getByText('Tâche 2')).toBeInTheDocument();
    expect(screen.getByText('Tâche 3')).toBeInTheDocument();
    
    // Vérifier les tags de statut
    const statuses = screen.getAllByText(status => 
      [TaskStatus.TODO, TaskStatus.IN_PROGRESS, TaskStatus.DONE].includes(status as TaskStatus)
    );
    expect(statuses).toHaveLength(3);
    
    // Vérifier les tags de priorité
    const priorities = screen.getAllByText(priority =>
      [TaskPriority.LOW, TaskPriority.MEDIUM, TaskPriority.HIGH].includes(priority as TaskPriority)
    );
    expect(priorities).toHaveLength(3);
  });

  test('déclenche l\'édition d\'une tâche au clic sur l\'icône d\'édition', async () => {
    render(
      <TableTasks 
        data={mockTasks} 
        setEditedItem={mockSetEditedItem} 
        setIsModalOpen={mockSetIsModalOpen} 
      />
    );
    
    // Trouver les icônes d'édition et cliquer sur la première
    const editIcons = document.querySelectorAll('.anticon-edit');
    expect(editIcons.length).toBeGreaterThan(0);
    
    await userEvent.click(editIcons[0]);
    
    // Vérifier que les fonctions ont été appelées avec les bons paramètres
    expect(mockSetEditedItem).toHaveBeenCalledWith(mockTasks[0]);
    expect(mockSetIsModalOpen).toHaveBeenCalledWith(true);
  });

  test('déclenche la suppression d\'une tâche au clic sur l\'icône de suppression', async () => {
    render(
      <TableTasks 
        data={mockTasks} 
        setEditedItem={mockSetEditedItem} 
        setIsModalOpen={mockSetIsModalOpen} 
      />
    );
    
    // Trouver les icônes de suppression et cliquer sur la première
    const deleteIcons = document.querySelectorAll('.anticon-delete');
    expect(deleteIcons.length).toBeGreaterThan(0);
    
    await userEvent.click(deleteIcons[0]);
    
    // Vérifier que la fonction de suppression a été appelée avec le bon id
    expect(mockDeleteTaskMutation).toHaveBeenCalledWith('1');
    
    // Vérifier que unwrap a été appelé
    await waitFor(() => {
      expect(mockUnwrap).toHaveBeenCalled();
    });
    
    // Vérifier que le message de succès est affiché
    await waitFor(() => {
      expect(mockMessage.success).toHaveBeenCalledWith('Tâche supprimée avec succès');
    });
  });

  test('affiche un tableau vide quand il n\'y a pas de données', () => {
    render(
      <TableTasks 
        data={[]} 
        setEditedItem={mockSetEditedItem} 
        setIsModalOpen={mockSetIsModalOpen} 
      />
    );
    
    // Vérifier que le tableau est affiché mais sans données
    // Utiliser getAllByText et vérifier qu'au moins un élément contient 'No data'
    const noDataElements = screen.getAllByText('No data');
    expect(noDataElements.length).toBeGreaterThan(0);
  });
});
