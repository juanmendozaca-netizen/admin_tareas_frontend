<!-- resources/js/Layouts/AppLayout.vue -->
<script setup>
import { Link } from '@inertiajs/vue3';
import { useAuth } from '@/Composables/useAuth';

const { user, logout } = useAuth();
</script>

<template>
    <div class="min-h-screen bg-gray-100">
        <nav class="border-b border-indigo-700 bg-indigo-600 shadow-sm">
            <div class="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
                <div class="flex items-center gap-6">
                    <span class="text-lg font-bold text-white">Task Manager</span>

                    <Link
                        href="/dashboard"
                        class="text-sm font-medium text-indigo-100 hover:text-white"
                    >
                        Dashboard
                    </Link>
                    <Link
                        href="/tasks"
                        class="text-sm font-medium text-indigo-100 hover:text-white"
                    >
                        Tareas
                    </Link>
                </div>

                <div class="flex items-center gap-4">
                    <span v-if="user" class="text-sm text-indigo-100">
                        {{ user.name }}
                    </span>

                    <button
                        @click="logout"
                        class="rounded-md bg-indigo-500 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-red-500"
                    >
                        Cerrar sesión
                    </button>
                </div>
            </div>
        </nav>

        <main class="mx-auto max-w-6xl px-6 py-8">
            <slot />
        </main>
    </div>
</template>