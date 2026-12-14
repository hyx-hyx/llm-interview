<div align="center">

# LLM Interview Visualized

**Explaining LLM interview topics down to first principles — with interactive animations**

No rote memorization. Every mechanism gets an interactive demo; every topic gets a full follow-up question chain.

**[Read Online](https://hyx-hyx.github.io/llm-interview/)** · **[中文 README](README.md)**

</div>

## Why this project

Most LLM interview material has two problems:

- **Answers without mechanisms** — you memorize it, forget it, and fall apart at the first follow-up question.
- **Conclusions without trade-offs** — it says "use RAG" but never when *not* to use it.

This project uses VitePress with hand-written Vue animation components to turn every high-frequency interview topic into an **interactive demo + follow-up chain**: build intuition by playing first, then get grilled down to boundary conditions, and finish with a one-sentence interview-ready answer.

## Chapters

| Chapter | Topic | Status |
| --- | --- | --- |
| 1 | [Token & Context Window](docs/chapters/token.md) | Done |
| 2 | [Attention](docs/chapters/attention.md) · [Transformer Anatomy](docs/chapters/transformer.md) · [Mixture of Experts](docs/chapters/moe.md) · [Long Context & RoPE Extrapolation](docs/chapters/long-context.md) | Done |
| 3 | [Prompt Engineering](docs/chapters/prompt-engineering.md) · [Embeddings & Retrieval](docs/chapters/embedding-retrieval.md) · [RAG Pipeline](docs/chapters/rag.md) · [Agents & MCP](docs/chapters/agent-mcp.md) · [Multi-Agent](docs/chapters/multi-agent.md) · [Multimodal](docs/chapters/multimodal.md) | Done |
| 4 | [Sampling & Decoding](docs/chapters/sampling.md) · [Fine-tuning & LoRA](docs/chapters/finetune.md) · [Inference Optimization](docs/chapters/inference.md) · [Context Engineering](docs/chapters/context-engineering.md) · [Evaluation & Observability](docs/chapters/evaluation.md) | Done |
| 5 | [Pretraining & Scaling Laws](docs/chapters/pretraining.md) · [Alignment: RLHF/DPO/GRPO](docs/chapters/alignment.md) · [Reasoning Models & Test-time Compute](docs/chapters/reasoning-models.md) · [Safety & Alignment](docs/chapters/security.md) | Done |

20 chapters × 20 interactive components, covering the full path from fundamentals to production.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # output in docs/.vitepress/dist
```

## Writing a new chapter

1. Create a Markdown file in `docs/chapters/`;
2. For interactive demos, write a self-contained `.vue` component in `docs/.vitepress/theme/components/` (`<style scoped>`, use VitePress CSS variables to support light/dark), register it in `theme/index.mjs`, then use it directly in Markdown;
3. Register the page in the sidebar of `docs/.vitepress/config.mjs`.

Animation component rule: **interaction beats autoplay** — let readers tweak parameters and see results change, instead of passively watching an animation.

## License

MIT
