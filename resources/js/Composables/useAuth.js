// resources/js/Composables/useAuth.js

import { ref } from 'vue';
import { router } from '@inertiajs/vue3';
import authService from '@/Services/authService';

export function useAuth() {
    const isSubmitting = ref(false);
    const errorMessage = ref('');

    // Lee el usuario ya guardado en LocalStorage (sesión actual)
    //que nesecitamos para el; navbar
    const storedUser = localStorage.getItem('auth_user');
    const user = ref(storedUser ? JSON.parse(storedUser) : null);

    function persistSession({ user, token }) {
        localStorage.setItem('jwt_token', token);
        localStorage.setItem('auth_user', JSON.stringify(user));
        router.visit('/dashboard');
    }

    async function register(data) {
        errorMessage.value = '';
        isSubmitting.value = true;

        try {
            const response = await authService.register(data);
            persistSession(response.data.data);
        } catch (error) {
            errorMessage.value = error.response?.data?.message
                ?? 'No se pudo completar el registro. Verifica los datos ingresados.';
        } finally {
            isSubmitting.value = false;
        }
    }

    async function login(credentials) {
        errorMessage.value = '';
        isSubmitting.value = true;

        try {
            const response = await authService.login(credentials);
            persistSession(response.data.data);
        } catch (error) {
            errorMessage.value = error.response?.data?.message
                ?? 'No se pudo iniciar sesión. Verifica tus credenciales.';
        } finally {
            isSubmitting.value = false;
        }
    }

    async function logout() {
        try {
            await authService.logout();
        } finally {
            localStorage.removeItem('jwt_token');
            localStorage.removeItem('auth_user');
            router.visit('/login');
        }
    }

    return {
        user,
        register,
        login,
        logout,
        isSubmitting,
        errorMessage,
    };
}