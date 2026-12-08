// smoke.mjs — 无交互冒烟测试：跑通完整流程（MOCK 模式）
import { Game } from "../src/orchestrator.mjs";
import { llmInfo } from "../src/llm.mjs";

const g = new Game();
const info = llmInfo();
console.log("mode:", info.mock ? "MOCK" : "LIVE");

let r = await g.begin();
console.log("begin:", r.phase, "| msgs:", r.messages.length);
for (const m of r.messages.slice(0, 4)) console.log("   ", m.kind, m.name, "→", m.text.slice(0, 36));

r = await g.userInput("大家好，我是来查案的。");
console.log("userInput:", r.phase, "| msgs:", r.messages.length);

for (let i = 0; i < 4; i++) {
  r = await g.advance();
  console.log("advance:", r.phase, "| finished:", r.finished || false, "| msgs:", r.messages.length);
  for (const m of r.messages) console.log("   ", m.kind, m.name, "→", m.text.slice(0, 40));
}

console.log("clues@", g.phase.id, ":", g.clues().map((c) => c.title).join(", ") || "(none)");
console.log("SMOKE OK");
