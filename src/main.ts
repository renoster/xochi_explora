import { mount } from 'svelte';
import './app.css';
import App from './App.svelte';
import { initPwa } from './core/pwa.svelte';
import { initViewport } from './core/viewport';

initPwa();
initViewport();

export default mount(App, { target: document.getElementById('app')! });
