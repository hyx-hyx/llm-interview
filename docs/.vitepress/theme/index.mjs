import DefaultTheme from 'vitepress/theme'
import TokenDemo from './components/TokenDemo.vue'
import AttentionDemo from './components/AttentionDemo.vue'
import RagPipeline from './components/RagPipeline.vue'
import AgentLoopDemo from './components/AgentLoopDemo.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('TokenDemo', TokenDemo)
    app.component('AttentionDemo', AttentionDemo)
    app.component('RagPipeline', RagPipeline)
    app.component('AgentLoopDemo', AgentLoopDemo)
  }
}
