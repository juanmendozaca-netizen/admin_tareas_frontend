// resources/js/Services/authService.js

export default {
    register(data) {
        return axios.post('/auth/register', data);
    },

    login(credentials) {
        return axios.post('/auth/login', credentials);
    },

    logout() {
        return axios.post('/auth/logout');
    },

    me() {
        return axios.get('/auth/me');
    },
};