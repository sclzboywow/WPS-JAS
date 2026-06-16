/** 模块8：导出、打印、设置与离线 */
var WpsJasExportSettings = (function () {
    var MODULE = { id: "export-settings", name: "导出、打印、设置与离线" };

    function defaultPdfPath(doc) {
        var name = doc.Name || "document";
        if (/\.(doc|docx|wps)$/i.test(name)) name = name.replace(/\.[^.]+$/, "");
        try {
            if (doc.Path && doc.Path.length > 0) return doc.Path + "\\" + name + ".pdf";
        } catch (e) { /* ignore */ }
        return name + ".pdf";
    }

    function exportPDF(options) {
        var doc = WpsJasApi.requireDoc();
        if (!doc) return { ok: false };
        WpsJasApi.ensureEnum();
        options = options || {};
        var outPath = options.path || defaultPdfPath(doc);
        try {
            doc.ExportAsFixedFormat(
                outPath, WPS_Enum.wdExportFormatPDF, false,
                WPS_Enum.wdExportOptimizeForPrint, WPS_Enum.wdExportAllDocument,
                0, 0, 0, 0, 0, 0, 0, 0, false, false, 0, false
            );
            WpsJasLogger.info(MODULE.name + " PDF", outPath);
            return { ok: true, path: outPath };
        } catch (e) {
            return { ok: false, message: e.message || String(e) };
        }
    }

    function printPresetPlaceholder() {
        return { ok: false, message: "打印预设将在 1.0 版本提供", phase: "1.0" };
    }

    return {
        MODULE: MODULE,
        exportPDF: exportPDF,
        defaultPdfPath: defaultPdfPath,
        printPresetPlaceholder: printPresetPlaceholder
    };
})();
var WpsJasExport = WpsJasExportSettings;
