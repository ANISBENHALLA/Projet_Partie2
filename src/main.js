import { createApp } from 'vue';
import App from './App.vue';
import router from './router';

// Bootstrap (CSS + JS pour le menu mobile)
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import './assets/main.css';

createApp(App).use(router).mount('#app');
