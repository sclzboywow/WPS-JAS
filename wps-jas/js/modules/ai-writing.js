/** 模块7：AI写作与审查 */
var WpsJasAiWriting = (function () {
    var MODULE = { id: "ai-writing", name: "AI写作与审查" };

    function checkConsistency() {
        var doc = WpsJasApi.requireDoc();
        if (!doc) return { ok: false, issues: [] };
        var issues = [];
        var headingNums = [];
        for (var i = 1; i <= doc.Paragraphs.Count; i++) {
            var text = (doc.Paragraphs.Item(i).Range.Text || "").replace(/\r/g, "");
            var m = text.match(/^(\d+)[\.、\s]/);
            if (m) headingNums.push({ index: i, num: parseInt(m[1], 10), text: text.substring(0, 40) });
            if (/[a-zA-Z]{2,}/.test(text) && /[，。；]/.test(text)) {
                issues.push({
                    type: "mixed_punct", index: i,
                    message: "第 " + i + " 段可能存在中英文标点混用",
                    position: doc.Paragraphs.Item(i).Range.Start
                });
            }
        }
        for (var j = 1; j < headingNums.length; j++) {
            if (headingNums[j].num !== headingNums[j - 1].num + 1) {
                issues.push({
                    type: "numbering", index: headingNums[j].index,
                    message: "编号可能不连续：前 " + headingNums[j - 1].num + " 后 " + headingNums[j].num,
                    position: doc.Paragraphs.Item(j).Range.Start
                });
            }
        }
        return { ok: true, issues: issues };
    }

    function aiPolishPlaceholder() {
        return { ok: false, message: "AI 润色将在 1.0 版本提供", phase: "1.0" };
    }

    return {
        MODULE: MODULE,
        checkConsistency: checkConsistency,
        aiPolishPlaceholder: aiPolishPlaceholder
    };
})();
