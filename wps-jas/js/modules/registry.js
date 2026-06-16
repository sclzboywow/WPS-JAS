/**
 * 模块注册表 — 对齐 deep-research-report 八大模块与功能区分组
 */
var WpsJasModuleRegistry = (function () {
    var MODULES = [
        {
            id: "text-replace",
            name: "文本清洗与替换",
            ribbonGroup: "排版",
            file: "text-replace.js",
            features: ["非打印字符清理", "全半角标点统一", "Regex批量替换(1.0)", "多文档批量替换(1.0)"]
        },
        {
            id: "template-layout",
            name: "模板样式与版式",
            ribbonGroup: "排版",
            file: "template-layout.js",
            features: ["场景模板套用", "标题段落标准化", "页面版式助手", "样式库同步(2.0)"]
        },
        {
            id: "toc-structure",
            name: "目录页码与长文档结构",
            ribbonGroup: "结构",
            file: "toc-structure.js",
            features: ["目录生成与更新", "页眉页脚页码向导", "空白页分节符诊断", "题注交叉引用(2.0)"]
        },
        {
            id: "review-merge",
            name: "审阅批注与合并",
            ribbonGroup: "审阅",
            file: "review-merge.js",
            features: ["修订快捷动作", "双文档对比", "批注模板", "审阅摘要(1.0)"]
        },
        {
            id: "doc-generate",
            name: "文档生成",
            ribbonGroup: "生成",
            file: "doc-generate.js",
            features: ["合同纪要自动生成", "内容控件模板(1.0)", "批量生成(1.0)"]
        },
        {
            id: "material-insert",
            name: "资料插入",
            ribbonGroup: "资料",
            file: "material-insert.js",
            features: ["标准依据检索插入", "资料库检索(1.0)"]
        },
        {
            id: "table-image",
            name: "数据表格与图片",
            ribbonGroup: "排版",
            file: "table-image.js",
            features: ["文本表格互转", "ET粘贴优化", "OCR取字(1.0)", "图片批处理(2.0)"]
        },
        {
            id: "ai-writing",
            name: "AI写作与审查",
            ribbonGroup: "AI",
            file: "ai-writing.js",
            features: ["语病编号术语检查", "AI润色(1.0)", "规则审查(2.0)"]
        },
        {
            id: "export-settings",
            name: "导出打印与设置",
            ribbonGroup: "导出",
            file: "export-settings.js",
            features: ["多格式导出", "打印预设(1.0)", "设置中心与日志"]
        }
    ];

    function getModules() {
        return MODULES.slice();
    }

    function handleAction(buttonId) {
        switch (buttonId) {
            /* 排版 — 模块1 文本清洗与替换 + 模块2 模板版式 + 模块6 表格图片 */
            case "btnTextClean":
                WpsJasUI.openTaskPane("text-clean", { module: "text-replace" });
                break;
            case "btnPunctuation":
                WpsJasUI.openTaskPane("punctuation", { module: "text-replace" });
                break;
            case "btnBatchReplace":
                WpsJasUI.openTaskPane("batch-replace", { module: "text-replace", phase: "1.0" });
                break;
            case "btnHeadingFix":
                WpsJasUI.openTaskPane("heading-fix", {
                    module: "template-layout",
                    headings: WpsJasTemplateLayout.scanHeadings()
                });
                break;
            case "btnLayoutAssistant":
                WpsJasUI.openTaskPane("layout", { module: "template-layout" });
                break;
            case "btnSceneTemplate":
                WpsJasUI.openTaskPane("scene-template", { module: "template-layout" });
                break;
            case "btnTableFormat":
                WpsJasUI.openTaskPane("table-format", { module: "table-image" });
                break;
            /* 结构 — 模块3 */
            case "btnInsertTOC":
                var rTOC = WpsJasTocStructure.insertTOC();
                if (!rTOC.ok) alert("生成目录失败：" + (rTOC.message || ""));
                break;
            case "btnUpdateTOC":
                WpsJasTocStructure.updateTOC("all");
                break;
            case "btnUpdateTOCPages":
                WpsJasTocStructure.updateTOC("pages");
                break;
            case "btnPageWizard":
                WpsJasUI.showDialog("dialog.html", "页码向导", 520, 460);
                break;
            case "btnStructureDiag":
                WpsJasUI.openTaskPane("structure-diag", {
                    module: "toc-structure",
                    issues: WpsJasTocStructure.diagnose()
                });
                break;
            /* 审阅 — 模块4 */
            case "btnTrackChanges":
                var tr = WpsJasReviewMerge.toggleTrackChanges();
                alert(tr.enabled ? "已开启修订模式" : "已关闭修订模式");
                if (window.Application.ribbonUI) {
                    window.Application.ribbonUI.InvalidateControl("btnTrackChanges");
                }
                break;
            case "btnAcceptAll":
                WpsJasReviewMerge.acceptAll();
                break;
            case "btnRejectAll":
                if (confirm("确定拒绝全部修订？此操作不可撤销。")) {
                    WpsJasReviewMerge.rejectAll();
                }
                break;
            case "btnCompare":
                WpsJasReviewMerge.compareOldNew();
                break;
            case "btnCommentTemplate":
                WpsJasUI.openTaskPane("comment-template", { module: "review-merge" });
                break;
            /* 生成 — 模块5 */
            case "btnTemplateContract":
                WpsJasUI.openTaskPane("template-contract", { module: "doc-generate" });
                break;
            case "btnTemplateMinutes":
                WpsJasUI.openTaskPane("template-minutes", { module: "doc-generate" });
                break;
            /* 资料 — 模块5 资料子能力 */
            case "btnStandards":
                WpsJasUI.openTaskPane("standards", { module: "material-insert" });
                break;
            /* 导出 — 模块8 */
            case "btnExportPDF":
                WpsJasUI.openTaskPane("export-pdf", { module: "export-settings" });
                break;
            /* AI — 模块7 */
            case "btnConsistencyCheck":
                WpsJasUI.openTaskPane("consistency-check", { module: "ai-writing" });
                break;
            case "btnAiPolish":
                alert("AI 润色将在 1.0 版本提供（需云端 API）。当前可使用「一致性检查」。");
                break;
            /* 设置 — 模块8 */
            case "btnSettings":
                WpsJasUI.openTaskPane("settings", { module: "export-settings" });
                break;
            default:
                WpsJasLogger.warn("未注册按钮", buttonId);
                break;
        }
    }

    function loadPresets() {
        var base = GetUrlPath() + "/content/presets.json";
        return WpsJasApi.loadJsonUrl(base).then(function (data) {
            if (data.punctuation && WpsJasTextReplace) {
                WpsJasTextReplace.PRESETS = data.punctuation;
            }
            if (data.layout && WpsJasTemplateLayout) {
                WpsJasTemplateLayout.PRESETS = data.layout;
            }
        }).catch(function () {
            WpsJasLogger.warn("预设文件加载失败，使用内置默认值");
        });
    }

    return { MODULES: MODULES, getModules: getModules, handleAction: handleAction, loadPresets: loadPresets };
})();
