import type { Project, Task } from '../../models';
import { apiSlice } from './apiSlice';

interface CreateProjectRequest {
  name: string;
  description?: string;
}

interface UpdateProjectRequest {
  id: string;
  name?: string;
  description?: string;
}

interface UpdateTaskRequest extends Task {
  projectId: string;
}

interface CreateTaskRequest extends Task {
  projectId: string;
}

// Extension de l'API slice pour les endpoints relatifs aux tâches
export const taskApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Récupérer tout les projets
    getProjects: builder.query<Project[], void>({
      query: () => '/projects',
      providesTags: ['Project'],
    }),

    // Récupérer un projet par son ID
    getProjectById: builder.query<Project, string>({
      query: (id) => `/projects/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Project', id }],
    }),

    // Récupérer toutes les tâches d'un projet
    getTaskByProjectId: builder.query<Task[], string>({
      query: (id) => `/projects/${id}/tasks`,
      providesTags: (_result, _error, id) => [{ type: 'Task', id }],
    }),

    // Créer un nouveau projet
    createProject: builder.mutation<Project, CreateProjectRequest>({
      query: (newTask) => ({
        url: '/projects',
        method: 'POST',
        body: newTask,
      }),
      invalidatesTags: ['Project', 'statistic'],
    }),

    // Créer une nouvelle tâche
    createTask: builder.mutation<Task, CreateTaskRequest>({
      query: (newTask) => ({
        url: `/projects/${newTask.projectId}/tasks`,
        method: 'POST',
        body: { ...newTask, projectId: undefined },
      }),
      invalidatesTags: ['Task', 'statistic'],
    }),

    // Supprimer une tâche
    deleteTask: builder.mutation<void, string>({
      query: (id) => ({
        url: `/tasks/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'Task', id },
        'Task',
        'statistic'
      ],
    }),

    // Mettre à jour une tâche existante
    updateTask: builder.mutation<Task, Partial<UpdateTaskRequest>>({
      query: ({ id, ...patch }) => ({
        url: `/tasks/${id}`,
        method: 'PUT',
        body: { ...patch, projectId: undefined }
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Task', id },
        'Task',
        'statistic'
      ],
    }),

    // Mettre à jour un projet existant
    updateProject: builder.mutation<Project, UpdateProjectRequest>({
      query: ({ id, ...patch }) => ({
        url: `/projects/${id}`,
        method: 'PUT',
        body: patch,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Project', id },
        'Project',
        'statistic'
      ],
    }),

    // Supprimer un projet
    deleteProject: builder.mutation<void, string>({
      query: (id) => ({
        url: `/projects/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'Project', id },
        'Project',
        'statistic'
      ],
    }),
  }),
});

// Export des hooks générés automatiquement
export const {
  useGetProjectsQuery,
  useGetProjectByIdQuery,
  useCreateProjectMutation,
  useUpdateProjectMutation,
  useDeleteProjectMutation,
  useGetTaskByProjectIdQuery,
  useCreateTaskMutation,
  useUpdateTaskMutation,
  useDeleteTaskMutation
} = taskApi;
