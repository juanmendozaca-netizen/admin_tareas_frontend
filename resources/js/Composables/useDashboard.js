// resources/js/Composables/useDashboard.js

import { ref } from 'vue';
import dashboardService from '@/Services/dashboardService';

export function useDashboard() {
    const metrics = ref({
        total: 0,
        pending: 0,
        in_progress: 0,
        done: 0,
    });

    const isLoading = ref(false);
    const errorMessage = ref('');

    async function fetchMetrics() {
        isLoading.value = true;
        errorMessage.value = '';

        try {
            const response = await dashboardService.getMetrics();
            metrics.value = response.data.data;
        } catch (error) {
            errorMessage.value = 'No se pudieron cargar las métricas del dashboard.';
        } finally {
            isLoading.value = false;
        }
    }

    return {
        metrics,
        isLoading,
        errorMessage,
        fetchMetrics,
    };
}