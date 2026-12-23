import { createApp } from 'vue'
import { Quasar } from 'quasar'
import 'quasar/dist/quasar.css'
import './styles/global.scss'
import App from './App.vue'

createApp(App).use(Quasar).mount('#app')
