/**
 * 本地编排：检查 dev 服务 + publish.xml，并提示打开冒烟测试页
 */
const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const PORT = process.env.WPS_JAS_PORT || 3889;
const BASE = `http://127.0.0.1:${PORT}`;
const PUBLISH_XML = path.join(
  process.env.APPDATA || "",
  "kingsoft/wps/jsaddons/publish.xml"
);

function checkUrl(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let body = "";
      res.on("data", (c) => (body += c));
      res.on("end", () => resolve({ status: res.statusCode, body }));
    }).on("error", reject);
  });
}

async function main() {
  console.log("=== WPS-JAS 环境检查 ===\n");

  const checks = [
    `${BASE}/ribbon.xml`,
    `${BASE}/main.js`,
    `${BASE}/js/smoke-test.js`,
    `${BASE}/content/standards.json`
  ];

  for (const url of checks) {
    try {
      const r = await checkUrl(url);
      console.log(r.status === 200 ? "[OK]" : "[FAIL]", url, r.status);
    } catch (e) {
      console.log("[FAIL]", url, e.message);
      console.log("\n请先运行: npm run dev");
      process.exit(1);
    }
  }

  if (fs.existsSync(PUBLISH_XML)) {
    const xml = fs.readFileSync(PUBLISH_XML, "utf8");
    if (xml.includes("wps-jas") && xml.includes(BASE)) {
      console.log("[OK] publish.xml 已注册 wps-jas ->", BASE);
    } else {
      console.log("[WARN] publish.xml 存在但未指向当前 dev 服务");
    }
  } else {
    console.log("[WARN] 未找到 publish.xml，请先 npm run dev");
  }

  const smokePage = path.join(ROOT, "test", "smoke-runner.html");
  const smokeUrl = `${BASE}/test/smoke-runner.html`;
  console.log("\n=== 真实 WPS 测试步骤 ===");
  console.log("1. 确保 npm run dev 正在运行");
  console.log("2. 在浏览器打开:", smokeUrl);
  console.log("3. 点击「运行测试」— 将唤起 WPS 并执行 WpsJasSmokeRun");
  console.log("4. 或在 WPS 功能区查看「文档效率」标签页\n");

  // 尝试用默认浏览器打开测试页（Windows）
  if (process.platform === "win32") {
    spawn("cmd", ["/c", "start", "", smokeUrl], { detached: true, stdio: "ignore" });
    console.log("已尝试打开浏览器测试页…");
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
