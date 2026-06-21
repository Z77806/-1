import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { setTimeout as delay } from "node:timers/promises";

const chromePath = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const port = 9333;
const output = "recovery/local-final.png";

const chrome = spawn(
  chromePath,
  [
    "--headless=new",
    "--enable-unsafe-swiftshader",
    "--no-first-run",
    "--disable-background-networking",
    `--remote-debugging-port=${port}`,
    "--user-data-dir=/tmp/spellverse-cdp-qa",
    "--window-size=1440,900",
    "http://127.0.0.1:4173/"
  ],
  { stdio: "ignore" }
);

let targets;
for (let attempt = 0; attempt < 50; attempt += 1) {
  try {
    targets = await fetch(`http://127.0.0.1:${port}/json/list`).then((response) => response.json());
    if (targets.length) break;
  } catch {}
  await delay(200);
}

if (!targets?.length) {
  chrome.kill();
  throw new Error("Chrome DevTools endpoint did not become ready.");
}

const target = targets.find((item) => item.type === "page") || targets[0];
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener("open", resolve, { once: true });
  socket.addEventListener("error", reject, { once: true });
});

let id = 0;
const pending = new Map();
const failures = [];
const consoleErrors = [];

socket.addEventListener("message", (event) => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    message.error ? reject(new Error(message.error.message)) : resolve(message.result);
  }
  if (message.method === "Network.loadingFailed") failures.push(message.params.errorText);
  if (message.method === "Runtime.exceptionThrown") {
    consoleErrors.push(message.params.exceptionDetails.text);
  }
  if (message.method === "Runtime.consoleAPICalled" && message.params.type === "error") {
    consoleErrors.push(message.params.args.map((arg) => arg.value || arg.description).join(" "));
  }
});

function send(method, params = {}) {
  id += 1;
  socket.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}

await send("Network.enable");
await send("Runtime.enable");
await send("Page.enable");
await delay(20000);

const state = await send("Runtime.evaluate", {
  expression: `JSON.stringify({
    appChildren: document.querySelector("#app")?.children.length,
    htmlClasses: document.documentElement.className,
    preloaderClasses: document.querySelector("#preloader")?.className,
    canvasCount: document.querySelectorAll("canvas").length,
    bodyText: document.body.innerText.slice(0, 500)
  })`,
  returnByValue: true
});

const screenshot = await send("Page.captureScreenshot", { format: "png" });
writeFileSync(output, Buffer.from(screenshot.data, "base64"));

await send("Runtime.evaluate", {
  expression: `[...document.querySelectorAll("button")].find((button) => button.innerText.trim() === "ENTER")?.click()`
});
await delay(5000);
const enteredScreenshot = await send("Page.captureScreenshot", { format: "png" });
writeFileSync("recovery/local-entered.png", Buffer.from(enteredScreenshot.data, "base64"));

console.log(state.result.value);
console.log(`Network failures: ${failures.length}`);
console.log(`Console errors: ${consoleErrors.length}`);
for (const error of [...new Set([...failures, ...consoleErrors])]) console.log(error);
console.log(`Screenshot: ${output}`);
console.log("Entered screenshot: recovery/local-entered.png");

socket.close();
chrome.kill();
