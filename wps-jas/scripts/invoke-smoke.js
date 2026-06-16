/**
 * 通过 WPS 本地服务 (58890) 调用 WpsJasSmokeRun — 无需浏览器
 */
const http = require("http");

const WPS_INVOKE = "http://127.0.0.1:58890";

function invokeSmoke() {
  const startInfo = {
    name: "wps-jas",
    function: "WpsJasSmokeRun",
    info: { suite: "all" },
    jsPluginsXml: ""
  };
  const payload =
    "ksowebstartupwps://" +
    Buffer.from(JSON.stringify(startInfo), "utf8").toString("base64");
  const url = `${WPS_INVOKE}/wps/runParams`;

  return new Promise((resolve, reject) => {
    const req = http.request(
      url,
      { method: "POST", headers: { "Content-Type": "text/plain" } },
      (res) => {
        let body = "";
        res.on("data", (c) => (body += c));
        res.on("end", () => {
          resolve({ status: res.statusCode, body });
        });
      }
    );
    req.on("error", reject);
    req.setTimeout(120000, () => {
      req.destroy(new Error("WPS invoke timeout"));
    });
    req.write(payload);
    req.end();
  });
}

async function main() {
  console.log("调用 WPS 本地服务执行冒烟测试…");
  console.log("URL:", `${WPS_INVOKE}/wps/runParams`);
  try {
    const r = await invokeSmoke();
    console.log("HTTP", r.status);
    console.log(r.body);
    try {
      const data = JSON.parse(r.body);
      if (data.data) {
        const inner = JSON.parse(data.data);
        console.log("\n=== 测试结果 ===");
        console.log("通过:", inner.passed + "/" + inner.total);
        (inner.results || []).forEach((item) => {
          console.log((item.pass ? "[PASS]" : "[FAIL]"), item.name, item.detail);
        });
      }
    } catch (e) {
      /* raw body already printed */
    }
  } catch (e) {
    console.error("调用失败:", e.message);
    console.log("\n请确认：1) WPS 已安装并至少启动过一次 2) npm run dev 正在运行");
    process.exit(1);
  }
}

main();
