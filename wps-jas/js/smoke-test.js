/**
 * 供 WpsInvoke.InvokeAsHttp 调用的冒烟测试入口
 * @param {string|object} param JSON 参数，可选 { suite: "all" | "quick" }
 * @returns {object} 测试结果
 */
function WpsJasSmokeRun(param) {
    var opts = {};
    try {
        opts = typeof param === "string" ? JSON.parse(param) : (param || {});
    } catch (e) {
        opts = {};
    }
    return WpsJasSmokeTest.run(opts.suite || "all");
}

var WpsJasSmokeTest = (function () {
    function assert(name, fn) {
        try {
            var result = fn();
            if (result && result.ok === false) {
                return { name: name, pass: false, detail: result.message || "failed" };
            }
            return { name: name, pass: true, detail: result && result.detail ? result.detail : "ok" };
        } catch (e) {
            return { name: name, pass: false, detail: e.message || String(e) };
        }
    }

    function ensureDocument() {
        var app = window.Application;
        if (!app.ActiveDocument) {
            app.Documents.Add();
        }
        return app.ActiveDocument;
    }

    function run(suite) {
        var results = [];
        var doc = null;
        try {
            doc = ensureDocument();
        } catch (e) {
            return {
                ok: false,
                message: "无法创建或获取文档: " + (e.message || String(e)),
                results: []
            };
        }

        results.push(assert("Application.ActiveDocument", function () {
            return { ok: !!doc, detail: doc.Name };
        }));

        results.push(assert("插入测试文本", function () {
            var range = doc.Range(0, 0);
            range.Text = "WPS-JAS测试  ,  多余空格\x0B不可见\r标题1测试\r";
            return { ok: true, detail: "inserted" };
        }));

        results.push(assert("文本清理", function () {
            var r = WpsJasTextCleanup.cleanText({
                nonPrint: true, extraSpaces: true, extraTabs: true,
                manualBreaks: true, trimLines: true, useSelection: false
            });
            return { ok: r.ok, detail: "changed=" + r.changed };
        }));

        results.push(assert("标点统一", function () {
            var r = WpsJasTextCleanup.unifyPunctuation("formal");
            return { ok: r.ok, detail: r.preset || "" };
        }));

        results.push(assert("标题扫描", function () {
            var items = WpsJasLayout.scanHeadings();
            return { ok: true, detail: "count=" + items.length };
        }));

        results.push(assert("版式助手-正式", function () {
            var r = WpsJasLayout.applyPageSetup("formal");
            return { ok: r.ok, detail: r.preset || "" };
        }));

        results.push(assert("结构诊断", function () {
            var issues = WpsJasStructureDiag.diagnose();
            return { ok: true, detail: "issues=" + issues.length };
        }));

        if (suite === "all") {
            results.push(assert("修订模式切换", function () {
                var r1 = WpsJasReview.toggleTrackChanges(true);
                var r2 = WpsJasReview.toggleTrackChanges(false);
                return { ok: r1.ok && r2.ok, detail: "toggle" };
            }));

            results.push(assert("标准检索", function () {
                var cache = [];
                try {
                    var xhr = new XMLHttpRequest();
                    xhr.open("GET", GetUrlPath() + "/content/standards.json", false);
                    xhr.send(null);
                    if (xhr.status === 200) {
                        var data = JSON.parse(xhr.responseText);
                        cache = data.items || [];
                    }
                } catch (e) { /* ignore */ }
                var hits = cache.filter(function (item) {
                    return (item.code + " " + item.name).indexOf("9704") >= 0;
                });
                return { ok: hits.length > 0, detail: "hits=" + hits.length };
            }));

            results.push(assert("合同生成", function () {
                var r = WpsJasTemplates.generateContract({
                    partyA: "测试甲方", partyB: "测试乙方", subject: "冒烟测试标的"
                });
                return { ok: r.ok, detail: "contract" };
            }));

            results.push(assert("目录生成", function () {
                var r = WpsJasTocPage.insertTOC();
                return { ok: r.ok, detail: r.fallback ? "fallback" : "toc" };
            }));

            results.push(assert("PDF导出", function () {
                var tmp = (doc.Path && doc.Path.length > 0)
                    ? doc.Path + "\\wps-jas-smoke-test.pdf"
                    : "wps-jas-smoke-test.pdf";
                var r = WpsJasExport.exportPDF({ path: tmp });
                return { ok: r.ok, detail: r.path || r.message };
            }));
        }

        return finalize(results);
    }

    function finalize(results) {
        var flat = results.filter(function (r) { return r && !r.then; });
        var passed = flat.filter(function (r) { return r.pass; }).length;
        var failed = flat.filter(function (r) { return !r.pass; });
        var summary = {
            ok: failed.length === 0,
            passed: passed,
            total: flat.length,
            failed: failed.length,
            wpsVersion: window.Application.Version || "",
            pluginVersion: WpsJasSettings.getEnvironmentInfo().pluginVersion,
            results: flat
        };
        WpsJasLogger.info("冒烟测试", JSON.stringify({ passed: passed, total: flat.length }));
        return summary;
    }

    return { run: run };
})();
