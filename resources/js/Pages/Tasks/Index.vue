<!-- resources/js/Pages/Tasks/Index.vue -->
<script setup>
import { onMounted, watch, ref } from 'vue';
import AppLayout from '@/Layouts/AppLayout.vue';
import { useTasks } from '@/Composables/useTasks';

const {
    tasks,
    isLoading,
    errorMessage,
    filters,
    fetchTasks,
    createTask,
    updateTask,
    updateTaskStatus,
    deleteTask,
} = useTasks();

onMounted(fetchTasks);

let debounceTimer = null;
watch(
    filters,
    () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(fetchTasks, 300);
    },
    { deep: true }
);

const statusLabels = {
    pending: 'Pendiente',
    in_progress: 'En progreso',
    done: 'Completada',
};

const priorityLabels = {
    low: 'Baja',
    medium: 'Media',
    high: 'Alta',
};

const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    in_progress: 'bg-blue-100 text-blue-800',
    done: 'bg-green-100 text-green-800',
};

const priorityColors = {
    low: 'bg-gray-100 text-gray-700',
    medium: 'bg-orange-100 text-orange-700',
    high: 'bg-red-100 text-red-700',
};

// --- Modal de detalle (solo lectura) ---
const isDetailModalOpen = ref(false);
const selectedTask = ref(null);

function openDetailModal(task) {
    selectedTask.value = task;
    isDetailModalOpen.value = true;
}

function closeDetailModal() {
    isDetailModalOpen.value = false;
    selectedTask.value = null;
}

// --- Formulario de creación/edición (modal simple) ---
const isModalOpen = ref(false);
const editingTaskId = ref(null);

const emptyForm = () => ({
    title: '',
    description: '',
    status: 'pending',
    priority: 'medium',
    due_date: '',
});

const form = ref(emptyForm());

function openCreateModal() {
    editingTaskId.value = null;
    form.value = emptyForm();
    isModalOpen.value = true;
}

function openEditModal(task) {
    if (task.status === 'done') {
        return; // el backend bloquea la edición de tareas "done"
    }

    editingTaskId.value = task.id;
    form.value = {
        title: task.title,
        description: task.description ?? '',
        status: task.status,
        priority: task.priority,
        due_date: task.due_date ?? '',
    };
    isModalOpen.value = true;
}

function closeModal() {
    isModalOpen.value = false;
}

async function handleSubmit() {
    const success = editingTaskId.value
        ? await updateTask(editingTaskId.value, form.value)
        : await createTask(form.value);

    if (success) {
        closeModal();
    }
}

async function handleDelete(task) {
    if (confirm(`¿Eliminar la tarea "${task.title}"?`)) {
        await deleteTask(task.id);
    }
}

async function handleStatusChange(task, event) {
    await updateTaskStatus(task.id, event.target.value);
}
</script>

<template>
    <AppLayout>
        <div class="mb-6 flex items-center justify-between">
            <h1 class="text-2xl font-bold text-gray-800">Tareas</h1>
            <button
                @click="openCreateModal"
                class="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
                + Nueva tarea
            </button>
        </div>

        <!-- Filtros -->
        <div class="mb-6 flex flex-wrap gap-4 rounded-lg bg-white p-4 shadow-sm">
            <div class="flex-1 min-w-[200px]">
                <label class="mb-1 block text-sm font-medium text-gray-700">Buscar por título</label>
                <input
                    v-model="filters.search"
                    type="text"
                    placeholder="Ej: laravel"
                    class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
            </div>

            <div class="min-w-[160px]">
                <label class="mb-1 block text-sm font-medium text-gray-700">Estado</label>
                <select
                    v-model="filters.status"
                    class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                    <option value="">Todos</option>
                    <option value="pending">Pendiente</option>
                    <option value="in_progress">En progreso</option>
                    <option value="done">Completada</option>
                </select>
            </div>

            <div class="min-w-[160px]">
                <label class="mb-1 block text-sm font-medium text-gray-700">Prioridad</label>
                <select
                    v-model="filters.priority"
                    class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                    <option value="">Todas</option>
                    <option value="low">Baja</option>
                    <option value="medium">Media</option>
                    <option value="high">Alta</option>
                </select>
            </div>
        </div>

        <p v-if="errorMessage" class="mb-4 text-sm text-red-600">{{ errorMessage }}</p>
        <p v-if="isLoading" class="text-gray-500">Cargando tareas...</p>
        <p v-else-if="tasks.length === 0" class="text-gray-500">
            No se encontraron tareas con los filtros seleccionados.
        </p>

        <div v-else class="overflow-hidden rounded-lg bg-white shadow-sm">
            <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                    <tr>
                        <th class="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Título</th>
                        <th class="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Estado</th>
                        <th class="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Prioridad</th>
                        <th class="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Fecha límite</th>
                        <th class="px-4 py-3 text-right text-xs font-medium uppercase text-gray-500">Acciones</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-gray-200">
                    <tr
                        v-for="task in tasks"
                        :key="task.id"
                        @click="openDetailModal(task)"
                        class="cursor-pointer hover:bg-gray-50"
                    >
                        <td class="px-4 py-3 text-sm text-gray-800">{{ task.title }}</td>
                        <td class="px-4 py-3">
                            <select
                                :value="task.status"
                                @click.stop
                                @change="handleStatusChange(task, $event)"
                                :class="statusColors[task.status]"
                                class="rounded-full border-none px-2.6 py-1 text-xs font-medium"
                            >
                                <option value="pending">Pendiente</option>
                                <option value="in_progress">En progreso</option>
                                <option value="done">Completada</option>
                            </select>
                        </td>
                        <td class="px-4 py-3">
                            <span :class="priorityColors[task.priority]" class="rounded-full px-2.5 py-1 text-xs font-medium">
                                {{ priorityLabels[task.priority] }}
                            </span>
                        </td>
                        <td class="px-4 py-3 text-sm text-gray-600">{{ task.due_date ?? '—' }}</td>
                        <td class="px-4 py-3 text-right text-sm">
                            <button
                                @click.stop="openEditModal(task)"
                                :disabled="task.status === 'done'"
                                class="mr-3 font-medium text-indigo-600 hover:underline disabled:cursor-not-allowed disabled:text-gray-400 disabled:no-underline"
                                :title="task.status === 'done' ? 'No se puede editar una tarea completada' : 'Editar'"
                            >
                                Editar
                            </button>
                            <button
                                @click.stop="handleDelete(task)"
                                class="font-medium text-red-600 hover:underline"
                            >
                                Eliminar
                            </button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <!-- Modal de detalle (solo lectura) -->
        <div
            v-if="isDetailModalOpen"
            @click.self="closeDetailModal"
            class="fixed inset-0 flex items-center justify-center bg-black/40 px-4"
        >
            <div class="w-full max-w-md rounded-lg bg-white p-6 shadow-lg">
                <div class="mb-4 flex items-start justify-between">
                    <h2 class="text-lg font-bold text-gray-800">{{ selectedTask.title }}</h2>
                    <button @click="closeDetailModal" class="text-gray-400 hover:text-gray-600">
                        ✕
                    </button>
                </div>

                <div class="space-y-3 text-sm">
                    <div>
                        <p class="font-medium text-gray-500">Descripción</p>
                        <p class="mt-1 text-gray-800">
                            {{ selectedTask.description || 'Sin descripción.' }}
                        </p>
                    </div>

                    <div class="flex gap-6">
                        <div>
                            <p class="font-medium text-gray-500">Estado</p>
                            <span
                                :class="statusColors[selectedTask.status]"
                                class="mt-1 inline-block rounded-full px-2.5 py-1 text-xs font-medium"
                            >
                                {{ statusLabels[selectedTask.status] }}
                            </span>
                        </div>

                        <div>
                            <p class="font-medium text-gray-500">Prioridad</p>
                            <span
                                :class="priorityColors[selectedTask.priority]"
                                class="mt-1 inline-block rounded-full px-2.5 py-1 text-xs font-medium"
                            >
                                {{ priorityLabels[selectedTask.priority] }}
                            </span>
                        </div>
                    </div>

                    <div>
                        <p class="font-medium text-gray-500">Fecha límite</p>
                        <p class="mt-1 text-gray-800">{{ selectedTask.due_date ?? 'Sin fecha límite' }}</p>
                    </div>
                </div>

                <div class="mt-6 flex justify-end gap-3">
                    <button
                        @click="openEditModal(selectedTask); closeDetailModal()"
                        :disabled="selectedTask.status === 'done'"
                        class="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Editar
                    </button>
                    <button
                        @click="closeDetailModal"
                        class="rounded-md px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100"
                    >
                        Cerrar
                    </button>
                </div>
            </div>
        </div>

        <!-- Modal de creación/edición -->
        <div
            v-if="isModalOpen"
            class="fixed inset-0 flex items-center justify-center bg-black/40 px-4"
        >
            <div class="w-full max-w-md rounded-lg bg-white p-6 shadow-lg">
                <h2 class="mb-4 text-lg font-bold text-gray-800">
                    {{ editingTaskId ? 'Editar tarea' : 'Nueva tarea' }}
                </h2>

                <form @submit.prevent="handleSubmit" class="space-y-4">
                    <div>
                        <label class="mb-1 block text-sm font-medium text-gray-700">Título</label>
                        <input
                            v-model="form.title"
                            type="text"
                            required
                            class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        />
                    </div>

                    <div>
                        <label class="mb-1 block text-sm font-medium text-gray-700">Descripción</label>
                        <textarea
                            v-model="form.description"
                            rows="3"
                            class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        ></textarea>
                    </div>

                    <div class="flex gap-4">
                        <div class="flex-1">
                            <label class="mb-1 block text-sm font-medium text-gray-700">Prioridad</label>
                            <select
                                v-model="form.priority"
                                class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            >
                                <option value="low">Baja</option>
                                <option value="medium">Media</option>
                                <option value="high">Alta</option>
                            </select>
                        </div>

                        <div class="flex-1">
                            <label class="mb-1 block text-sm font-medium text-gray-700">Fecha límite</label>
                            <input
                                v-model="form.due_date"
                                type="date"
                                class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            />
                        </div>
                    </div>

                    <div class="flex justify-end gap-3 pt-2">
                        <button
                            type="button"
                            @click="closeModal"
                            class="rounded-md px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            class="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                        >
                            Guardar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </AppLayout>
</template>