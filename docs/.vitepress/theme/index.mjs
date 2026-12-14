import DefaultTheme from 'vitepress/theme'
import TokenDemo from './components/TokenDemo.vue'
import AttentionDemo from './components/AttentionDemo.vue'
import RagPipeline from './components/RagPipeline.vue'
import AgentLoopDemo from './components/AgentLoopDemo.vue'
import SamplingDemo from './components/SamplingDemo.vue'
import TransformerMap from './components/TransformerMap.vue'
import LoraDemo from './components/LoraDemo.vue'
import KvCacheDemo from './components/KvCacheDemo.vue'
import ContextBudget from './components/ContextBudget.vue'
import EvalDemo from './components/EvalDemo.vue'
import MultiAgentDemo from './components/MultiAgentDemo.vue'
import MultimodalDemo from './components/MultimodalDemo.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('TokenDemo', TokenDemo)
    app.component('AttentionDemo', AttentionDemo)
    app.component('RagPipeline', RagPipeline)
    app.component('AgentLoopDemo', AgentLoopDemo)
    app.component('SamplingDemo', SamplingDemo)
    app.component('TransformerMap', TransformerMap)
    app.component('LoraDemo', LoraDemo)
    app.component('KvCacheDemo', KvCacheDemo)
    app.component('ContextBudget', ContextBudget)
    app.component('EvalDemo', EvalDemo)
    app.component('MultiAgentDemo', MultiAgentDemo)
    app.component('MultimodalDemo', MultimodalDemo)
  }
}
