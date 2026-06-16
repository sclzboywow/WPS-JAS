/** 模块3：目录页码与长文档结构 */
var WpsJasTocStructure = (function () {
    var MODULE = { id: "toc-structure", name: "目录页码与长文档结构" };

    function insertTOC() {
        var doc = WpsJasApi.requireDoc();
        if (!doc) return { ok: false };
        WpsJasApi.ensureEnum();
        try {
            var range = doc.Range(0, 0);
            range.Collapse(1);
            doc.TablesOfContents.Add(range, true, 1, 3, true, "", true, true, "", true, true, 1);
            WpsJasApi.refreshView();
            return { ok: true };
        } catch (e) {
            try {
                doc.Fields.Add(doc.Range(0, 0), WPS_Enum.wdFieldTOC, "TOC \\o \"1-3\" \\h \\z \\u", false);
                WpsJasApi.refreshView();
                return { ok: true, fallback: true };
            } catch (e2) {
                return { ok: false, message: e2.message || String(e2) };
            }
        }
    }

    function updateTOC(mode) {
        var doc = WpsJasApi.requireDoc();
        if (!doc) return { ok: false };
        var updated = 0;
        try {
            for (var i = 1; i <= doc.Fields.Count; i++) {
                var f = doc.Fields.Item(i);
                if (f.Type === WPS_Enum.wdFieldTOC || (f.Code && f.Code.Text && f.Code.Text.indexOf("TOC") >= 0)) {
                    if (mode === "pages") {
                        try { f.UpdatePageNumbers(); } catch (e) { f.Update(); }
                    } else { f.Update(); }
                    updated++;
                }
            }
            if (doc.TablesOfContents && doc.TablesOfContents.Count > 0) {
                for (var j = 1; j <= doc.TablesOfContents.Count; j++) {
                    doc.TablesOfContents.Item(j).Update();
                    updated++;
                }
            }
        } catch (e) {
            return { ok: false, message: e.message || String(e) };
        }
        WpsJasApi.refreshView();
        return { ok: true, updated: updated };
    }

    function applyPageNumberWizard(options) {
        var doc = WpsJasApi.requireDoc();
        if (!doc) return { ok: false };
        try {
            for (var i = 1; i <= doc.Sections.Count; i++) {
                var sec = doc.Sections.Item(i);
                var footer = sec.Footers.Item(1);
                if (i === 1 && options.coverNoNumber) {
                    try { sec.PageSetup.DifferentFirstPageHeaderFooter = true; } catch (e) { /* ignore */ }
                }
                if (i === options.startSectionIndex && options.startNumber) {
                    footer.PageNumbers.StartingNumber = parseInt(options.startNumber, 10) || 1;
                }
                footer.PageNumbers.Add(1, options.numberFormat || 0);
            }
            WpsJasApi.refreshView();
            return { ok: true };
        } catch (e) {
            return { ok: false, message: e.message || String(e) };
        }
    }

    function isParagraphEmpty(p) {
        return (p.Range.Text || "").replace(/\r/g, "").replace(/\x07/g, "").trim().length === 0;
    }

    function diagnose() {
        var doc = WpsJasApi.requireDoc();
        if (!doc) return [];
        var issues = [];
        for (var i = 1; i <= doc.Paragraphs.Count; i++) {
            var p = doc.Paragraphs.Item(i);
            if (isParagraphEmpty(p)) {
                issues.push({
                    type: "blank_paragraph", index: i,
                    message: "第 " + i + " 段为空段落，可能导致空白页",
                    position: p.Range.Start
                });
            }
            if ((p.Range.Text || "").indexOf("\x0C") >= 0) {
                issues.push({
                    type: "page_break", index: i,
                    message: "第 " + i + " 段包含分页符",
                    position: p.Range.Start
                });
            }
        }
        try {
            for (var s = 1; s <= doc.Sections.Count; s++) {
                var sec = doc.Sections.Item(s);
                issues.push({
                    type: "section", index: s,
                    message: "第 " + s + " 节，起始位置 " + sec.Range.Start,
                    position: sec.Range.Start
                });
            }
        } catch (e) { /* ignore */ }
        return issues;
    }

    function gotoIssue(issue) {
        var doc = WpsJasApi.getDoc();
        if (!doc || !issue) return false;
        try {
            doc.Range(issue.position, issue.position).Select();
            return true;
        } catch (e) { return false; }
    }

    function removeBlankAt(index) {
        var doc = WpsJasApi.requireDoc();
        if (!doc) return false;
        try {
            var p = doc.Paragraphs.Item(index);
            if (isParagraphEmpty(p)) {
                p.Range.Delete();
                WpsJasApi.refreshView();
                return true;
            }
        } catch (e) { /* ignore */ }
        return false;
    }

    return {
        MODULE: MODULE,
        insertTOC: insertTOC,
        updateTOC: updateTOC,
        applyPageNumberWizard: applyPageNumberWizard,
        diagnose: diagnose,
        gotoIssue: gotoIssue,
        removeBlankAt: removeBlankAt
    };
})();
var WpsJasTocPage = WpsJasTocStructure;
var WpsJasStructureDiag = WpsJasTocStructure;
