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
import PromptDemo from './components/PromptDemo.vue'
import ScalingDemo from './components/ScalingDemo.vue'
import MoeDemo from './components/MoeDemo.vue'
import TestTimeDemo from './components/TestTimeDemo.vue'
import SecurityDemo from './components/SecurityDemo.vue'
import EmbeddingDemo from './components/EmbeddingDemo.vue'
import LongContextDemo from './components/LongContextDemo.vue'
import AlignmentDemo from './components/AlignmentDemo.vue'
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
    app.component('PromptDemo', PromptDemo)
    app.component('ScalingDemo', ScalingDemo)
    app.component('MoeDemo', MoeDemo)
    app.component('TestTimeDemo', TestTimeDemo)
    app.component('SecurityDemo', SecurityDemo)
    app.component('EmbeddingDemo', EmbeddingDemo)
    app.component('LongContextDemo', LongContextDemo)
    app.component('AlignmentDemo', AlignmentDemo)
  }
}
