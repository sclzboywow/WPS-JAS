/** 模块1：文本清洗与替换 */
var WpsJasTextReplace = (function () {
    var MODULE = { id: "text-replace", name: "文本清洗与替换" };
    var NON_PRINT_PATTERN = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F\u200B-\u200D\uFEFF]/g;

    function countMatches(text, pattern) {
        var m = text.match(pattern);
        return m ? m.length : 0;
    }

    function previewClean(options) {
        var doc = WpsJasApi.requireDoc();
        if (!doc) return { counts: {}, totalChars: 0 };
        var range = WpsJasApi.getWorkingRange(doc, options.useSelection);
        var text = range.Text || "";
        return {
            counts: {
                nonPrint: options.nonPrint ? countMatches(text, NON_PRINT_PATTERN) : 0,
                extraSpaces: options.extraSpaces ? (text.match(/ {2,}/g) || []).length : 0,
                extraTabs: options.extraTabs ? (text.match(/\t+/g) || []).length : 0,
                manualBreaks: options.manualBreaks ? (text.match(/\x0B/g) || []).length : 0
            },
            totalChars: text.length
        };
    }

    function cleanText(options) {
        var doc = WpsJasApi.requireDoc();
        if (!doc) return { ok: false, message: "无文档" };
        var range = WpsJasApi.getWorkingRange(doc, options.useSelection);
        var text = range.Text || "";
        var original = text;
        if (options.nonPrint) text = text.replace(NON_PRINT_PATTERN, "");
        if (options.extraSpaces) text = text.replace(/ {2,}/g, " ");
        if (options.extraTabs) text = text.replace(/\t+/g, " ");
        if (options.manualBreaks) text = text.replace(/\x0B/g, "");
        if (options.trimLines) {
            text = text.split("\r").map(function (line) {
                return line.replace(/^\s+|\s+$/g, "");
            }).join("\r");
        }
        if (text !== original) {
            range.Text = text;
            WpsJasApi.refreshView();
        }
        WpsJasLogger.info(MODULE.name + " 清理", "changed=" + (text !== original));
        return { ok: true, changed: text !== original };
    }

    function unifyPunctuation(presetId) {
        var doc = WpsJasApi.requireDoc();
        if (!doc) return { ok: false };
        var presets = WpsJasTextReplace.PRESETS || WpsJasTextReplace.FALLBACK_PRESETS || {};
        var preset = presets[presetId] || presets.formal;
        if (!preset) return { ok: false, message: "预设不存在" };
        var range = WpsJasApi.getWorkingRange(doc, false);
        var text = range.Text || "";
        (preset.rules || []).forEach(function (rule) {
            if (rule.find && rule.replace) text = text.split(rule.find).join(rule.replace);
        });
        if (text !== range.Text) range.Text = text;
        try {
            if (preset.fullWidth) range.TCSCConverter(0, true);
        } catch (e) { /* ignore */ }
        WpsJasApi.refreshView();
        return { ok: true, preset: presetId };
    }

    function batchReplacePlaceholder() {
        return { ok: false, message: "多文档批量替换计划在 1.0 版本提供", phase: "1.0" };
    }

    return {
        MODULE: MODULE,
        previewClean: previewClean,
        cleanText: cleanText,
        unifyPunctuation: unifyPunctuation,
        batchReplacePlaceholder: batchReplacePlaceholder,
        FALLBACK_PRESETS: {
            formal: {
                label: "中文正式文档",
                fullWidth: false,
                rules: [
                    { find: ",", replace: "，" },
                    { find: ".", replace: "。" },
                    { find: ":", replace: "：" }
                ]
            }
        }
    };
})();
var WpsJasTextCleanup = WpsJasTextReplace;
