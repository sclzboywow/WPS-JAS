var WpsJasApi = (function () {
    function getApp() {
        return window.Application;
    }

    function getDoc() {
        var app = getApp();
        if (!app) return null;
        try {
            return app.ActiveDocument;
        } catch (e) {
            return null;
        }
    }

    function requireDoc(message) {
        var doc = getDoc();
        if (!doc) {
            alert(message || "请先打开或创建一个文档。");
            return null;
        }
        return doc;
    }

    function getSelection() {
        var app = getApp();
        if (!app) return null;
        try {
            return app.Selection;
        } catch (e) {
            return null;
        }
    }

    function ensureEnum() {
        if (typeof window.Application.Enum !== "object") {
            window.Application.Enum = WPS_Enum;
        }
    }

    function refreshView() {
        try {
            var sel = getSelection();
            if (sel && sel.Range) {
                sel.Range.Select();
            }
        } catch (e) { /* ignore */ }
    }

    function alertMsg(msg) {
        alert(msg);
    }

    function getWorkingRange(doc, useSelection) {
        if (useSelection) {
            var sel = getSelection();
            if (sel && sel.Range && sel.Range.Text && sel.Range.Text.length > 0) {
                return sel.Range;
            }
        }
        return doc.Range(0, doc.Content.End - 1);
    }

    function loadJsonUrl(path) {
        return new Promise(function (resolve, reject) {
            var xhr = new XMLHttpRequest();
            xhr.open("GET", path, true);
            xhr.onload = function () {
                if (xhr.status >= 200 && xhr.status < 300) {
                    try {
                        resolve(JSON.parse(xhr.responseText));
                    } catch (e) {
                        reject(e);
                    }
                } else {
                    reject(new Error("HTTP " + xhr.status));
                }
            };
            xhr.onerror = function () { reject(new Error("Network error")); };
            xhr.send();
        });
    }

    function pickFileDialog(title) {
        try {
            var dlg = getApp().FileDialog(1);
            dlg.Title = title || "选择文件";
            dlg.AllowMultiSelect = false;
            if (dlg.Show() === -1) {
                return dlg.SelectedItems.Item(1);
            }
        } catch (e) {
            WpsJasLogger.warn("FileDialog failed", e.message || String(e));
        }
        return null;
    }

    return {
        getApp: getApp,
        getDoc: getDoc,
        requireDoc: requireDoc,
        getSelection: getSelection,
        ensureEnum: ensureEnum,
        refreshView: refreshView,
        alertMsg: alertMsg,
        getWorkingRange: getWorkingRange,
        loadJsonUrl: loadJsonUrl,
        pickFileDialog: pickFileDialog,
        getUrlPath: GetUrlPath
    };
})();
