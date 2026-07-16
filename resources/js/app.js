// resources/js/app.js
import './bootstrap';
import '../css/app.css';

import { createApp, h } from 'vue';
import { createInertiaApp, router } from '@inertiajs/vue3';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';

// Rutas que NO requieren token JWT
const PUBLIC_ROUTES = ['/login', '/register'];

router.on('before', (event) => {
    const path = new URL(event.detail.visit.url, window.location.origin).pathname;
    const hasToken = Boolean(localStorage.getItem('jwt_token'));

    if (!PUBLIC_ROUTES.includes(path) && !hasToken) {
        event.preventDefault();
        router.visit('/login');
    }
});

createInertiaApp({
    resolve: (name) =>
        resolvePageComponent(`./Pages/${name}.vue`, import.meta.glob('./Pages/**/*.vue')),
    setup({ el, App, props, plugin }) {
        createApp({ render: () => h(App, props) })
            .use(plugin)
            .mount(el);
    },});