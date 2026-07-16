// resources/js/Services/taskService.js

export default {
    getAll(filters = {}) {
        return axios.get('/tasks', { params: filters });
    },

    create(data) {
        return axios.post('/tasks', data);
    },

    update(id, data) {
        return axios.put(`/tasks/${id}`, data);
    },

    updateStatus(id, status) {
        return axios.patch(`/tasks/${id}/status`, { status });
    },

    delete(id) {
        return axios.delete(`/tasks/${id}`);
    },
};