/** 模块4：审阅批注与合并 */
var WpsJasReviewMerge = (function () {
    var MODULE = { id: "review-merge", name: "审阅批注与合并" };
    var COMMENT_TEMPLATES = [
        { id: "agree", label: "同意", text: "同意。" },
        { id: "supplement", label: "建议补证", text: "建议补充相关材料。" },
        { id: "format", label: "格式调整", text: "请按格式要求调整。" }
    ];

    function isTracking() {
        var doc = WpsJasApi.getDoc();
        if (!doc) return false;
        try { return doc.TrackRevisions; } catch (e) { return false; }
    }

    function toggleTrackChanges(forceOn) {
        var doc = WpsJasApi.requireDoc();
        if (!doc) return { ok: false };
        try {
            var next = typeof forceOn === "boolean" ? forceOn : !doc.TrackRevisions;
            doc.TrackRevisions = next;
            doc.ShowRevisions = true;
            return { ok: true, enabled: next };
        } catch (e) {
            return { ok: false, message: e.message || String(e) };
        }
    }

    function acceptAll() {
        var doc = WpsJasApi.requireDoc();
        if (!doc) return { ok: false };
        try {
            doc.AcceptAllRevisions();
            WpsJasApi.refreshView();
            return { ok: true };
        } catch (e) {
            return { ok: false, message: e.message || String(e) };
        }
    }

    function rejectAll() {
        var doc = WpsJasApi.requireDoc();
        if (!doc) return { ok: false };
        try {
            if (doc.RejectAllRevisions) doc.RejectAllRevisions();
            else {
                for (var i = doc.Revisions.Count; i >= 1; i--) doc.Revisions.Item(i).Reject();
            }
            WpsJasApi.refreshView();
            return { ok: true };
        } catch (e) {
            return { ok: false, message: e.message || String(e) };
        }
    }

    function compareOldNew() {
        var oldPath = WpsJasApi.pickFileDialog("选择旧版文档");
        if (!oldPath) return { ok: false };
        var newPath = WpsJasApi.pickFileDialog("选择新版文档");
        if (!newPath) return { ok: false };
        try {
            var app = WpsJasApi.getApp();
            var result = app.CompareDocuments(
                app.Documents.Open(oldPath, false, true),
                app.Documents.Open(newPath, false, true)
            );
            if (result) result.Activate();
            return { ok: true };
        } catch (e) {
            return { ok: false, message: e.message || String(e) };
        }
    }

    function getCommentTemplates() { return COMMENT_TEMPLATES.slice(); }

    function insertCommentTemplate(templateId) {
        var doc = WpsJasApi.requireDoc();
        if (!doc) return { ok: false };
        var tpl = COMMENT_TEMPLATES.filter(function (t) { return t.id === templateId; })[0];
        if (!tpl) return { ok: false, message: "模板不存在" };
        var sel = WpsJasApi.getSelection();
        if (!sel || !sel.Range) return { ok: false, message: "请先选中要批注的文本" };
        try {
            doc.Comments.Add(sel.Range, tpl.text);
            return { ok: true, template: templateId };
        } catch (e) {
            return { ok: false, message: e.message || String(e) };
        }
    }

    return {
        MODULE: MODULE,
        isTracking: isTracking,
        toggleTrackChanges: toggleTrackChanges,
        acceptAll: acceptAll,
        rejectAll: rejectAll,
        compareOldNew: compareOldNew,
        getCommentTemplates: getCommentTemplates,
        insertCommentTemplate: insertCommentTemplate
    };
})();
var WpsJasReview = WpsJasReviewMerge;
var WpsJasCompare = WpsJasReviewMerge;
