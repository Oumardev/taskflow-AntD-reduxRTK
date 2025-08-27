import { render, screen } from '@testing-library/react';
import * as dashboardHooks from '../../../redux/services/dashboardApi';
import HomePage from '../index';
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock du hook Redux
vi.mock('../../../redux/services/dashboardApi');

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

describe('HomePage', () => {
    const mockDashboardData = {
        totalProjects: 12,
        totalTasks: 45,
        completedTasksPercentage: 60,
        tasksByStatus: {
            todo: 15,
            inProgress: 10,
            done: 20
        }
    };

    beforeEach(() => {
        // Configuration du mock pour le hook
        vi.spyOn(dashboardHooks, 'useGetDashboardSummaryQuery').mockReturnValue({
            data: mockDashboardData,
            error: undefined,
            isLoading: false,
            refetch: vi.fn()
        } as any);
    });

    afterEach(() => {
        vi.clearAllMocks();
    });

    test('affiche le titre principal', () => {
        render(<HomePage />);
        expect(screen.getByText('Tableau de bord')).toBeInTheDocument();
    });

    test('affiche les statistiques principales avec les bonnes valeurs', () => {
        render(<HomePage />);

        // Vérification des titres et valeurs des statistiques
        expect(screen.getByText('Projets')).toBeInTheDocument();
        expect(screen.getByText('12')).toBeInTheDocument();

        expect(screen.getByText('Tâches')).toBeInTheDocument();
        expect(screen.getByText('45')).toBeInTheDocument();

        expect(screen.getByText('Progression')).toBeInTheDocument();
        expect(screen.getByText('60')).toBeInTheDocument();
    });

    test('affiche les statistiques par statut', () => {
        render(<HomePage />);

        expect(screen.getByText('Tâches par statut')).toBeInTheDocument();

        expect(screen.getByText('À faire')).toBeInTheDocument();
        expect(screen.getByText('15')).toBeInTheDocument();

        expect(screen.getByText('En cours')).toBeInTheDocument();
        expect(screen.getByText('10')).toBeInTheDocument();

        expect(screen.getByText('Terminées')).toBeInTheDocument();
        expect(screen.getByText('20')).toBeInTheDocument();
    });

    test('gère le cas où les données ne sont pas encore chargées', () => {
        // Modification du mock pour simuler l'absence de données
        vi.spyOn(dashboardHooks, 'useGetDashboardSummaryQuery').mockReturnValue({
            data: undefined,
            error: undefined,
            isLoading: true,
            refetch: vi.fn()
        } as any);

        render(<HomePage />);

        // Vérifier que le titre est toujours affiché
        expect(screen.getByText('Tableau de bord')).toBeInTheDocument();

        // Vérifier que les valeurs ne sont pas présentes
        expect(screen.queryByText('12')).not.toBeInTheDocument();
        expect(screen.queryByText('45')).not.toBeInTheDocument();
        expect(screen.queryByText('60')).not.toBeInTheDocument();
    });

    test('gère le cas d\'erreur lors du chargement des données', () => {
        // Modification du mock pour simuler une erreur
        vi.spyOn(dashboardHooks, 'useGetDashboardSummaryQuery').mockReturnValue({
            data: undefined,
            error: { status: 500 },
            isLoading: false,
            refetch: vi.fn()
        } as any);

        render(<HomePage />);

        // Vérifier que le titre est toujours affiché
        expect(screen.getByText('Tableau de bord')).toBeInTheDocument();
    });
});