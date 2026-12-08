// llm.mjs — OpenAI 兼容的 LLM 调用封装 + MOCK 模式
// 无 API Key 或 LLM_MOCK=1 时进入 MOCK 模式（无需联网、确定性脚本演示）。
import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

// 简易 .env 加载（不覆盖已有环境变量）
function loadDotEnv() {
  const p = resolve(__dirname, "..", ".env");
  if (!existsSync(p)) return;
  for (const line of readFileSync(p, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) {
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
}
loadDotEnv();

const cfg = {
  baseUrl: (process.env.LLM_BASE_URL || "https://api.deepseek.com").replace(/\/+$/, ""),
  apiKey: process.env.LLM_API_KEY || "",
  model: process.env.LLM_MODEL || "deepseek-chat",
};

export const isMock = () => process.env.LLM_MOCK === "1" || !cfg.apiKey;
export const llmInfo = () => ({ mock: isMock(), baseUrl: cfg.baseUrl, model: cfg.model });

/**
 * 调用 OpenAI 兼容的 /chat/completions 接口。
 * @param {Array<{role:string,content:string}>} messages
 * @param {{temperature?:number, maxTokens?:number}} [opts]
 * @returns {Promise<string>} 助手回复文本
 */
export async function chat(messages, { temperature = 0.8, maxTokens } = {}) {
  if (isMock()) return ""; // MOCK 模式不调用网络，由 orchestrator 走脚本台词
  const url = `${cfg.baseUrl}/chat/completions`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${cfg.apiKey}`,
    },
    body: JSON.stringify({
      model: cfg.model,
      messages,
      temperature,
      ...(maxTokens ? { max_tokens: maxTokens } : {}),
      stream: false,
    }),
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`LLM ${res.status}: ${t.slice(0, 400)}`);
  }
  const data = await res.json();
  return data?.choices?.[0]?.message?.content ?? "";
}
