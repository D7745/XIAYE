// demo.mjs — 终端交互演示（MOCK 模式零依赖即可运行）
import { createInterface } from "node:readline";
import { Game } from "./orchestrator.mjs";
import { llmInfo } from "./llm.mjs";

const game = new Game();
const useColor = process.stdout.isTTY;

const C = {
  reset: "\x1b[0m",
  dim: "\x1b[2m",
  cyan: "\x1b[36m",
  yellow: "\x1b[33m",
  green: "\x1b[32m",
  magenta: "\x1b[35m",
};
const paint = (t, c) => (useColor ? `${c}${t}${C.reset}` : t);

function printMsg(m) {
  if (m.kind === "system") console.log(paint(m.text, C.dim));
  else if (m.kind === "clue") console.log(paint(`🧩 ${m.text}`, C.yellow));
  else if (m.kind === "user") console.log(paint(`🧑 你：${m.text}`, C.green));
  else if (m.kind === "moderator") console.log(paint(`🎙 ${m.name}：${m.text}`, C.cyan));
  else console.log(paint(`💬 ${m.name}：${m.text}`, C.magenta));
}

function help() {
  console.log(paint("命令：/next 进入下一环节 | /clues 查看线索 | /help 帮助 | /quit 退出", C.dim));
}

async function main() {
  console.log(paint(`\n=== ${game.script.title} ===\n`, C.yellow));
  const info = llmInfo();
  console.log(
    paint(
      `模式：${info.mock ? "MOCK（无需 API Key，脚本演示）" : `LIVE（${info.model} @ ${info.baseUrl}）`}`,
      C.dim
    )
  );
  console.log(paint("在群聊里输入文字发言；输入 /next 推进环节。\n", C.dim));

  const begin = await game.begin();
  begin.messages.forEach(printMsg);
  help();

  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const ask = (q) => new Promise((res) => rl.question(q, res));

  while (true) {
    const input = (await ask("\n> ")).trim();
    if (!input) continue;
    if (input === "/quit" || input === "/exit") break;
    if (input === "/help") {
      help();
      continue;
    }
    if (input === "/clues") {
      const clues = game.clues();
      if (clues.length) clues.forEach((c) => console.log(paint(`🧩 ${c.title}：${c.content}`, C.yellow)));
      else console.log(paint("本环节暂无新线索。", C.dim));
      continue;
    }
    if (input === "/next") {
      const r = await game.advance();
      r.messages.forEach(printMsg);
      if (r.finished) break;
      if (game.phase.id === "vote") console.log(paint("（投票环节：输入 /next 进入复盘揭晓真相）", C.dim));
      continue;
    }
    const r = await game.userInput(input);
    r.messages.forEach(printMsg);
    if (game.phase.id === "vote") console.log(paint("（投票环节：输入 /next 进入复盘揭晓真相）", C.dim));
  }

  rl.close();
  console.log(paint("\n（演示结束）\n", C.dim));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
