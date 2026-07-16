// resources/js/Composables/useTasks.js

import { ref } from 'vue';
import taskService from '@/Services/taskService';

export function useTasks() {
    const tasks = ref([]);
    const isLoading = ref(false);
    const errorMessage = ref('');

    const filters = ref({
        status: '',
        priority: '',
        search: '',
    });

    async function fetchTasks() {
        isLoading.value = true;
        errorMessage.value = '';

        try {
            const response = await taskService.getAll(cleanFilters());
            tasks.value = response.data.data;
        } catch (error) {
            errorMessage.value = 'No se pudieron cargar las tareas.';
        } finally {
            isLoading.value = false;
        }
    }

    async function createTask(data) {
        errorMessage.value = '';

        try {
            await taskService.create(data);
            await fetchTasks();
            return true;
        } catch (error) {
            errorMessage.value = error.response?.data?.message
                ?? 'No se pudo crear la tarea.';
            return false;
        }
    }

    async function updateTask(id, data) {
        errorMessage.value = '';

        try {
            await taskService.update(id, data);
            await fetchTasks();
            return true;
        } catch (error) {
            errorMessage.value = error.response?.data?.message
                ?? 'No se pudo editar la tarea.';
            return false;
        }
    }

    async function updateTaskStatus(id, status) {
        errorMessage.value = '';

        try {
            await taskService.updateStatus(id, status);
            await fetchTasks();
        } catch (error) {
            errorMessage.value = error.response?.data?.message
                ?? 'No se pudo cambiar el estado de la tarea.';
        }
    }

    async function deleteTask(id) {
        errorMessage.value = '';

        try {
            await taskService.delete(id);
            await fetchTasks();
        } catch (error) {
            errorMessage.value = error.response?.data?.message
                ?? 'No se pudo eliminar la tarea.';
        }
    }

    function cleanFilters() {
        return Object.fromEntries(
            Object.entries(filters.value).filter(([, value]) => value !== '')
        );
    }

    return {
        tasks,
        isLoading,
        errorMessage,
        filters,
        fetchTasks,
        createTask,
        updateTask,
        updateTaskStatus,
        deleteTask,
    };
}