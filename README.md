# AI 群聊剧本杀（AI Group Mystery）

真人玩家 + 多个 AI 角色混居的**群聊式探案**原型：进一个像微信群的界面，里面有 5 个各怀秘密的 AI 角色，他们会互相接话、质问、隐瞒，你可以随时插话，逐步搜证、投票、复盘找出真相。

> **参赛方向**：AI 娱乐与创意 —— 多人 AI 群聊 / 剧本杀。
> **差异点**：现有产品（星野 / 猫箱 / Character.AI / Saylo）以 1 对 1 陪伴为主，本项目主打 **多人混居 + 剧情状态机 + 秘密信息机制**。

---

## 快速开始

### 零配置（MOCK 模式，无需任何 API Key）

```bash
# 终端演示
node src/demo.mjs

# 网页群聊界面
node src/server.mjs
# 浏览器打开 http://localhost:3000
```

MOCK 模式使用剧本内置的脚本台词，完全离线、确定性运行，适合比赛 Demo 兜底。

### 接入真实大模型（LIVE 模式）

复制 `.env.example` 为 `.env`，填入任意 OpenAI 兼容接口：

```
LLM_BASE_URL=https://api.deepseek.com
LLM_API_KEY=sk-xxxx
LLM_MODEL=deepseek-chat
```

支持 **DeepSeek / 智谱 GLM / 豆包（火山方舟）/ 通义** 等兼容 `/chat/completions` 的接口。不配置则自动回落到 MOCK。

---

## 玩法

1. **开场**：主持人交代案情，5 个角色自报身份。
2. **搜证**：主持人放出线索，角色解释 / 反驳。
3. **圆桌讨论**：互相质证，真人可随时插话。
4. **投票**：投出最可疑的人。
5. **复盘**：揭晓真相与每个人的秘密。

终端命令：`/next` 推进环节 · `/clues` 查看线索 · `/help` 帮助 · `/quit` 退出。

---

## 目录结构

```
ai-group-mystery/
├── README.md
├── docs/
│   └── PRD.md               # 产品需求文档
├── data/
│   └── script-01.json       # 剧本数据（角色/秘密/线索/环节）
├── public/
│   └── index.html           # 网页群聊 UI
├── src/
│   ├── llm.mjs              # OpenAI 兼容 LLM 封装 + MOCK 模式
│   ├── orchestrator.mjs     # 主持人 Agent + 状态机 + 多角色调度
│   ├── demo.mjs             # 终端交互演示
│   └── server.mjs           # 极简 HTTP 服务
├── .env.example
├── package.json
└── .gitignore
```

---

## 技术架构

```
真人玩家 / 网页群聊 UI / 终端
            │
            ▼
      【主持人 Agent】小A
      控场 · 发放线索 · 推进环节 · 决定谁发言
            │
            ├──────────┬──────────┬──────────┐
            ▼          ▼          ▼          ▼
      【角色 Agent】× 5（各自独立人设/秘密/目标）
            │
            ▼
      【剧情状态机】opening → search → debate → vote → reveal
            │
            ▼
      【记忆层】短期 = 群聊历史上下文（可扩展向量库做长期记忆）
```

**核心设计**
- **秘密信息机制**：每个角色的 system prompt 里藏有「公开人设 + 私有秘密 + 目标 + 风格」，凶手会撒谎、会误导，这是"烧脑感"的来源。
- **发言调度**：主持人统一控场、按轮次点名，避免多人 AI 抢话或冷场。
- **状态机**：五个环节各配一套主持人提示词，剧情不跑偏。

---

## 路线图

- **MVP（本仓库）**：预设 1 个剧本 + 终端 / 网页演示 + MOCK / LIVE 双模式。
- **V1**：自定义剧本生成（输入主题 → AI 生成角色 + 剧情 + 线索）；长期记忆；结局分支。
- **V2**：多模态（头像 / 语音 / 线索图，用即梦、可灵等）；真人 + AI 混合开本；UGC 剧本工坊。

---

## License

MIT
