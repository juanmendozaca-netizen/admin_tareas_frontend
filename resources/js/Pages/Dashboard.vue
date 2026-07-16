<!-- resources/js/Pages/Dashboard.vue -->
<script setup>
import { onMounted } from 'vue';
import AppLayout from '@/Layouts/AppLayout.vue';
import { useDashboard } from '@/Composables/useDashboard';

const { metrics, isLoading, errorMessage, fetchMetrics } = useDashboard();

onMounted(fetchMetrics);

const cards = [
    { key: 'total', label: 'Total de tareas', color: 'bg-indigo-50 text-indigo-700' },
    { key: 'pending', label: 'Pendientes', color: 'bg-yellow-50 text-yellow-700' },
    { key: 'in_progress', label: 'En progreso', color: 'bg-blue-50 text-blue-700' },
    { key: 'done', label: 'Completadas', color: 'bg-green-50 text-green-700' },
];
</script>

<template>
    <AppLayout>
        <h1 class="mb-6 text-2xl font-bold text-gray-800">Dashboard</h1>

        <p v-if="errorMessage" class="mb-4 text-sm text-red-600">
            {{ errorMessage }}
        </p>

        <p v-if="isLoading" class="text-gray-500">Cargando métricas...</p>

        <div v-else class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div
                v-for="card in cards"
                :key="card.key"
                :class="card.color"
                class="rounded-lg p-6 shadow-sm"
            >
                <p class="text-sm font-medium opacity-80">{{ card.label }}</p>
                <p class="mt-2 text-3xl font-bold">{{ metrics[card.key] }}</p>
            </div>
        </div>
    </AppLayout>
</template>