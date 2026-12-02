import { mount } from 'svelte';
import './app.css';
import App from './App.svelte';
import { initPwa } from './core/pwa.svelte';

initPwa();

export default mount(App, { target: document.getElementById('app')! });
