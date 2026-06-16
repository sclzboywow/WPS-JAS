(function () {
    function el(id) { return document.getElementById(id); }

    function setTitle(title) {
        var t = el("pane-title");
        if (t) t.textContent = title;
    }

    function setBody(html) {
        var b = el("pane-body");
        if (b) b.innerHTML = html;
    }

    function readMode() {
        return window.Application.PluginStorage.getItem("wps_jas_taskpane_mode") || "settings";
    }

    function readData() {
        try {
            var raw = window.Application.PluginStorage.getItem("wps_jas_taskpane_data");
            return raw ? JSON.parse(raw) : {};
        } catch (e) {
            return {};
        }
    }

    function renderTextClean() {
        setTitle("文本清理");
        setBody(
            '<div class="section">' +
            '<div class="checkbox-line"><input type="checkbox" id="opt-nonPrint" checked><label for="opt-nonPrint">清除不可见字符</label></div>' +
            '<div class="checkbox-line"><input type="checkbox" id="opt-extraSpaces" checked><label for="opt-extraSpaces">合并多余空格</label></div>' +
            '<div class="checkbox-line"><input type="checkbox" id="opt-extraTabs" checked><label for="opt-extraTabs">清除多余 Tab</label></div>' +
            '<div class="checkbox-line"><input type="checkbox" id="opt-manualBreaks" checked><label for="opt-manualBreaks">清除手动换行符</label></div>' +
            '<div class="checkbox-line"><input type="checkbox" id="opt-trimLines" checked><label for="opt-trimLines">修剪行首尾空格</label></div>' +
            '<div class="checkbox-line"><input type="checkbox" id="opt-useSelection"><label for="opt-useSelection">仅处理选区</label></div>' +
            '</div>' +
            '<div class="preview-box" id="preview-result">点击「预览」查看影响统计</div>' +
            '<div class="row" style="margin-top:10px">' +
            '<button class="btn btn-secondary" id="btn-preview">预览</button>' +
            '<button class="btn" id="btn-run-clean">执行清理</button>' +
            '</div>'
        );
        el("btn-preview").onclick = function () {
            var opts = getCleanOptions();
            var r = WpsJasTextReplace.previewClean(opts);
            var c = r.counts;
            el("preview-result").textContent =
                "不可见字符:" + c.nonPrint + " 多余空格:" + c.extraSpaces +
                " Tab:" + c.extraTabs + " 手动换行:" + c.manualBreaks +
                " | 字符数:" + r.totalChars;
        };
        el("btn-run-clean").onclick = function () {
            var r = WpsJasTextReplace.cleanText(getCleanOptions());
            alert(r.changed ? "清理完成" : "未发现需清理内容");
            render();
        };
    }

    function getCleanOptions() {
        return {
            nonPrint: el("opt-nonPrint").checked,
            extraSpaces: el("opt-extraSpaces").checked,
            extraTabs: el("opt-extraTabs").checked,
            manualBreaks: el("opt-manualBreaks").checked,
            trimLines: el("opt-trimLines").checked,
            useSelection: el("opt-useSelection").checked
        };
    }

    function renderPunctuation() {
        setTitle("标点与全半角统一");
        setBody(
            '<div class="section">' +
            '<label>选择预设</label>' +
            '<select id="punct-preset">' +
            '<option value="formal">中文正式文档</option>' +
            '<option value="resume">简历</option>' +
            '<option value="contract">合同</option>' +
            '</select>' +
            '<p class="hint">将英文标点替换为中文标点（或反向），适用于全文。</p>' +
            '</div>' +
            '<button class="btn" id="btn-punct-run">执行统一</button>'
        );
        var def = WpsJasSettings.get("defaultPunctuationPreset");
        if (def) el("punct-preset").value = def;
        el("btn-punct-run").onclick = function () {
            var preset = el("punct-preset").value;
            WpsJasSettings.set("defaultPunctuationPreset", preset);
            var r = WpsJasTextReplace.unifyPunctuation(preset);
            alert(r.ok ? "标点统一完成" : "执行失败");
        };
    }

    function renderHeadingFix(data) {
        setTitle("标题段落标准化");
        var headings = data.headings || WpsJasTemplateLayout.scanHeadings();
        var html = '<p class="hint">识别到 ' + headings.length + ' 个标题段落</p><ul class="heading-list">';
        for (var i = 0; i < headings.length; i++) {
            var h = headings[i];
            html += '<li><span class="tag">H' + h.level + '</span> ' + escapeHtml(h.text) + '</li>';
        }
        html += '</ul><button class="btn" id="btn-heading-fix">应用标题样式修正</button>';
        setBody(html);
        el("btn-heading-fix").onclick = function () {
            var r = WpsJasTemplateLayout.normalizeHeadings();
            alert("已修正 " + (r.fixed || 0) + " 个标题");
            render();
        };
    }

    function renderLayout() {
        setTitle("页面版式助手");
        setBody(
            '<div class="section">' +
            '<button class="btn" style="width:100%;margin-bottom:8px" id="btn-layout-formal">正式文档版式</button>' +
            '<button class="btn" style="width:100%;margin-bottom:8px" id="btn-layout-official">公文 22行28字</button>' +
            '<button class="btn btn-secondary" style="width:100%" id="btn-layout-default">恢复默认</button>' +
            '</div>'
        );
        el("btn-layout-formal").onclick = function () { WpsJasTemplateLayout.applyPageSetup("formal"); alert("已应用正式文档版式"); };
        el("btn-layout-official").onclick = function () { WpsJasTemplateLayout.applyPageSetup("official"); alert("已应用公文版式"); };
        el("btn-layout-default").onclick = function () { WpsJasTemplateLayout.restoreDefault(); alert("已恢复默认版式"); };
    }

    function renderStructureDiag(data) {
        setTitle("结构诊断");
        var issues = data.issues || WpsJasTocStructure.diagnose();
        var html = '<p class="hint">发现 ' + issues.length + ' 项结构提示</p><ul class="issue-list" id="issue-list">';
        for (var i = 0; i < issues.length; i++) {
            var issue = issues[i];
            html += '<li data-idx="' + i + '"><span class="tag">' + issue.type + '</span> ' +
                escapeHtml(issue.message) +
                '<div class="row" style="margin-top:6px">' +
                '<button class="btn btn-secondary btn-goto" data-pos="' + issue.position + '">定位</button>' +
                (issue.type === "blank_paragraph" ?
                    '<button class="btn btn-danger btn-remove" data-index="' + issue.index + '">删除空段</button>' : '') +
                '</div></li>';
        }
        html += '</ul><button class="btn btn-secondary" id="btn-rediag">重新扫描</button>';
        setBody(html);
        var list = document.querySelectorAll(".btn-goto");
        for (var j = 0; j < list.length; j++) {
            list[j].onclick = function () {
                WpsJasStructureDiag.gotoIssue({ position: parseInt(this.getAttribute("data-pos"), 10) });
            };
        }
        var removes = document.querySelectorAll(".btn-remove");
        for (var k = 0; k < removes.length; k++) {
            removes[k].onclick = function () {
                WpsJasStructureDiag.removeBlankAt(parseInt(this.getAttribute("data-index"), 10));
                render();
            };
        }
        el("btn-rediag").onclick = function () {
            WpsJasUI.openTaskPane("structure-diag", { issues: WpsJasTocStructure.diagnose() });
            render();
        };
    }

    function renderTemplateContract() {
        setTitle("合同模板生成");
        setBody(
            '<div class="form-grid">' +
            field("contractNo", "合同编号") +
            field("partyA", "甲方") +
            field("partyB", "乙方") +
            field("subject", "合同标的", true) +
            field("amount", "金额（数字）") +
            field("amountWords", "金额（大写）") +
            field("startDate", "起始日期") +
            field("endDate", "结束日期") +
            field("obligations", "权利义务", true) +
            field("penalty", "违约责任", true) +
            field("signDate", "签署日期") +
            '</div>' +
            '<button class="btn" id="btn-gen-contract" style="margin-top:10px">生成到文档</button>'
        );
        el("btn-gen-contract").onclick = function () {
            WpsJasTemplates.generateContract(readFormData());
            alert("合同初稿已插入文档");
        };
    }

    function renderTemplateMinutes() {
        setTitle("会议纪要生成");
        setBody(
            '<div class="form-grid">' +
            field("topic", "会议主题") +
            field("time", "会议时间") +
            field("place", "会议地点") +
            field("host", "主持人") +
            field("recorder", "记录人") +
            field("attendees", "出席人员", true) +
            field("agenda", "会议议题", true) +
            field("discussion", "讨论内容", true) +
            field("resolutions", "决议事项", true) +
            field("todos", "待办事项", true) +
            field("date", "记录日期") +
            '</div>' +
            '<button class="btn" id="btn-gen-minutes" style="margin-top:10px">生成到文档</button>'
        );
        el("btn-gen-minutes").onclick = function () {
            WpsJasTemplates.generateMinutes(readFormData());
            alert("会议纪要已插入文档");
        };
    }

    function renderStandards() {
        setTitle("标准依据检索");
        setBody(
            '<input type="text" id="std-query" placeholder="输入标准号或名称，如 GB/T 9704">' +
            '<button class="btn" id="btn-std-search" style="margin-top:8px">搜索</button>' +
            '<ul class="standards-list" id="std-results" style="margin-top:10px"></ul>' +
            '<p class="hint">仅提供题录、摘要与来源链接，不含标准全文。</p>'
        );
        el("btn-std-search").onclick = doStdSearch;
        el("std-query").onkeydown = function (e) { if (e.key === "Enter") doStdSearch(); };
    }

    function doStdSearch() {
        var q = el("std-query").value;
        WpsJasStandards.search(q).then(function (items) {
            var html = "";
            for (var i = 0; i < items.length; i++) {
                var it = items[i];
                html += '<li><strong>' + escapeHtml(it.code) + '</strong><br>' +
                    escapeHtml(it.name) +
                    '<p class="hint">' + escapeHtml(it.summary || "") + '</p>' +
                    '<div class="row">' +
                    '<button class="btn btn-secondary btn-ins-body" data-i="' + i + '">插入正文</button>' +
                    '<button class="btn btn-secondary btn-ins-foot" data-i="' + i + '">插入脚注</button>' +
                    '</div></li>';
            }
            el("std-results").innerHTML = html || "<li>无匹配结果</li>";
            window._stdItems = items;
            bindStdButtons();
        });
    }

    function bindStdButtons() {
        document.querySelectorAll(".btn-ins-body").forEach(function (btn) {
            btn.onclick = function () {
                var idx = parseInt(this.getAttribute("data-i"), 10);
                WpsJasStandards.insertReference(window._stdItems[idx], false);
            };
        });
        document.querySelectorAll(".btn-ins-foot").forEach(function (btn) {
            btn.onclick = function () {
                var idx = parseInt(this.getAttribute("data-i"), 10);
                WpsJasStandards.insertReference(window._stdItems[idx], true);
            };
        });
    }

    function renderExportPdf() {
        setTitle("导出 PDF");
        var doc = WpsJasApi.getDoc();
        var path = doc ? WpsJasExport.defaultPdfPath(doc) : "";
        setBody(
            '<label>输出路径（完整路径含文件名）</label>' +
            '<input type="text" id="pdf-path" value="' + escapeHtml(path) + '">' +
            '<p class="hint">默认与当前文档同目录，扩展名为 .pdf</p>' +
            '<button class="btn" id="btn-export-pdf" style="margin-top:10px">导出 PDF</button>'
        );
        el("btn-export-pdf").onclick = function () {
            var r = WpsJasExport.exportPDF({ path: el("pdf-path").value });
            alert(r.ok ? "已导出：" + r.path : "导出失败：" + (r.message || ""));
        };
    }

    function renderSettings() {
        setTitle("设置中心");
        var env = WpsJasSettings.getEnvironmentInfo();
        var modHtml = "<ul class='issue-list'>";
        WpsJasModuleRegistry.getModules().forEach(function (m) {
            modHtml += "<li><span class='tag'>" + m.ribbonGroup + "</span> " + escapeHtml(m.name) + "</li>";
        });
        modHtml += "</ul>";
        setBody(
            '<div class="section preview-box">' +
            '<div>插件版本：' + env.pluginVersion + '</div>' +
            '<div>WPS 版本：' + escapeHtml(env.wpsVersion) + '</div>' +
            '</div>' +
            '<p class="hint">已注册模块（对齐文档八大模块）：</p>' + modHtml +
            '<div class="checkbox-line"><input type="checkbox" id="set-confirm">' +
            '<label for="set-confirm">清理前确认</label></div>' +
            '<div class="checkbox-line"><input type="checkbox" id="set-track">' +
            '<label for="set-track">启动时开启修订</label></div>' +
            '<button class="btn btn-secondary" id="btn-save-settings">保存设置</button>' +
            '<button class="btn btn-secondary" id="btn-run-smoke" style="margin-top:8px">运行 WPS 冒烟测试</button>' +
            '<button class="btn btn-secondary" id="btn-export-log" style="margin-top:8px">导出日志</button>' +
            '<button class="btn btn-secondary" id="btn-clear-log" style="margin-top:8px">清空日志</button>' +
            '<pre id="log-preview" class="preview-box" style="margin-top:10px;max-height:120px;overflow:auto"></pre>'
        );
        el("set-confirm").checked = WpsJasSettings.get("confirmBeforeClean");
        el("set-track").checked = WpsJasSettings.get("trackChangesOnLoad");
        el("log-preview").textContent = WpsJasLogger.exportText().slice(-2000);
        el("btn-save-settings").onclick = function () {
            WpsJasSettings.set("confirmBeforeClean", el("set-confirm").checked);
            WpsJasSettings.set("trackChangesOnLoad", el("set-track").checked);
            alert("设置已保存");
        };
        el("btn-run-smoke").onclick = function () {
            var r = WpsJasSmokeRun({ suite: "all" });
            var lines = ["冒烟测试 " + (r.passed || 0) + "/" + (r.total || 0)];
            (r.results || []).forEach(function (item) {
                lines.push((item.pass ? "✓" : "✗") + " " + item.name + ": " + item.detail);
            });
            alert(lines.join("\n"));
            el("log-preview").textContent = WpsJasLogger.exportText().slice(-2000);
        };
        el("btn-export-log").onclick = function () {
            var text = WpsJasLogger.exportText();
            try {
                var blob = new Blob([text], { type: "text/plain" });
                var a = document.createElement("a");
                a.href = URL.createObjectURL(blob);
                a.download = "wps-jas-log.txt";
                a.click();
            } catch (e) {
                alert(text);
            }
        };
        el("btn-clear-log").onclick = function () {
            WpsJasLogger.clear();
            el("log-preview").textContent = "";
        };
    }

    function field(name, label, textarea) {
        if (textarea) {
            return '<label>' + label + '</label><textarea id="f-' + name + '"></textarea>';
        }
        return '<label>' + label + '</label><input type="text" id="f-' + name + '">';
    }

    function readFormData() {
        var data = {};
        var inputs = document.querySelectorAll("[id^=f-]");
        for (var i = 0; i < inputs.length; i++) {
            var id = inputs[i].id.replace(/^f-/, "");
            data[id] = inputs[i].value;
        }
        return data;
    }

    function escapeHtml(s) {
        return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }

    function renderSceneTemplate() {
        setTitle("场景模板套用");
        setBody('<p class="hint">模块2：模板样式与版式</p><div id="scene-list"></div>');
        WpsJasTemplateLayout.loadSceneTemplates().then(function (data) {
            var html = "";
            (data.scenes || []).forEach(function (s) {
                html += '<button class="btn" style="width:100%;margin-bottom:6px" data-id="' + s.id + '">' + escapeHtml(s.name) + '</button>';
            });
            el("scene-list").innerHTML = html;
            document.querySelectorAll("#scene-list button").forEach(function (btn) {
                btn.onclick = function () {
                    WpsJasTemplateLayout.applySceneTemplate(btn.getAttribute("data-id")).then(function (r) {
                        alert(r.ok ? "模板已插入" : (r.message || "失败"));
                    });
                };
            });
        });
    }

    function renderBatchReplace() {
        setTitle("批量替换");
        setBody(
            '<p class="hint">模块1：文本清洗与替换 — 1.0 版本提供多文档批量替换与规则表。</p>' +
            '<button class="btn btn-secondary" id="btn-batch-info">了解规划</button>'
        );
        el("btn-batch-info").onclick = function () {
            alert(WpsJasTextReplace.batchReplacePlaceholder().message);
        };
    }

    function renderTableFormat() {
        setTitle("表格整理");
        setBody(
            '<p class="hint">模块6：数据、表格、图片</p>' +
            '<button class="btn" id="btn-fmt-table">统一全部表格样式</button>' +
            '<button class="btn btn-secondary" id="btn-conv-table" style="margin-top:8px">选区转表格(Tab分隔)</button>'
        );
        el("btn-fmt-table").onclick = function () {
            var r = WpsJasTableImage.formatAllTables();
            alert(r.ok ? "已整理 " + r.count + " 个表格" : (r.message || "失败"));
        };
        el("btn-conv-table").onclick = function () {
            var r = WpsJasTableImage.convertSelectionToTable("\t");
            alert(r.ok ? "已转换" : (r.message || "失败"));
        };
    }

    function renderCommentTemplate() {
        setTitle("批注模板");
        setBody('<p class="hint">模块4：审阅批注与合并 — 先选中文字再插入</p><div id="cmt-list"></div>');
        var html = "";
        WpsJasReviewMerge.getCommentTemplates().forEach(function (t) {
            html += '<button class="btn btn-secondary" style="width:100%;margin-bottom:6px" data-id="' + t.id + '">' + escapeHtml(t.label) + '</button>';
        });
        el("cmt-list").innerHTML = html;
        document.querySelectorAll("#cmt-list button").forEach(function (btn) {
            btn.onclick = function () {
                var r = WpsJasReviewMerge.insertCommentTemplate(btn.getAttribute("data-id"));
                alert(r.ok ? "批注已插入" : (r.message || "失败"));
            };
        });
    }

    function renderConsistencyCheck() {
        setTitle("一致性检查");
        setBody('<p class="hint">模块7：AI写作与审查（本地规则）</p><ul class="issue-list" id="ai-issues"></ul><button class="btn" id="btn-recheck">重新检查</button>');
        function runCheck() {
            var r = WpsJasAiWriting.checkConsistency();
            var html = "";
            (r.issues || []).forEach(function (issue) {
                html += '<li>' + escapeHtml(issue.message) + '</li>';
            });
            el("ai-issues").innerHTML = html || "<li>未发现明显问题</li>";
        }
        el("btn-recheck").onclick = runCheck;
        runCheck();
    }

    function render() {
        var mode = readMode();
        var data = readData();
        switch (mode) {
            case "text-clean": renderTextClean(); break;
            case "punctuation": renderPunctuation(); break;
            case "batch-replace": renderBatchReplace(); break;
            case "heading-fix": renderHeadingFix(data); break;
            case "layout": renderLayout(); break;
            case "scene-template": renderSceneTemplate(); break;
            case "table-format": renderTableFormat(); break;
            case "structure-diag": renderStructureDiag(data); break;
            case "comment-template": renderCommentTemplate(); break;
            case "template-contract": renderTemplateContract(); break;
            case "template-minutes": renderTemplateMinutes(); break;
            case "standards": renderStandards(); break;
            case "consistency-check": renderConsistencyCheck(); break;
            case "export-pdf": renderExportPdf(); break;
            default: renderSettings(); break;
        }
    }

    window.dispatchTaskPaneRefresh = render;
    window.onload = function () {
        WpsJasApi.loadJsonUrl(GetUrlPath() + "/content/presets.json").then(function (d) {
            if (d.punctuation) WpsJasTextReplace.PRESETS = d.punctuation;
            if (d.layout) WpsJasTemplateLayout.PRESETS = d.layout;
        }).catch(function () { /* ignore */ });
        render();
    };
})();
