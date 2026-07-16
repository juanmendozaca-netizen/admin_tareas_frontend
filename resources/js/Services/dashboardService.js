// resources/js/Services/dashboardService.js

export default {
    getMetrics() {
        return axios.get('/dashboard');
    },
};