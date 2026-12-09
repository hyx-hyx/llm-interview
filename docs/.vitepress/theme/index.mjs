import DefaultTheme from 'vitepress/theme'
import TokenDemo from './components/TokenDemo.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('TokenDemo', TokenDemo)
  }
}
