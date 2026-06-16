/** 模块6：数据、表格、图片 */
var WpsJasTableImage = (function () {
    var MODULE = { id: "table-image", name: "数据、表格、图片" };

    function formatAllTables() {
        var doc = WpsJasApi.requireDoc();
        if (!doc) return { ok: false };
        var count = 0;
        try {
            for (var i = 1; i <= doc.Tables.Count; i++) {
                var tbl = doc.Tables.Item(i);
                tbl.Borders.Enable = 1;
                tbl.Range.Font.Name = "宋体";
                tbl.Range.Font.Size = 10.5;
                count++;
            }
            WpsJasApi.refreshView();
            return { ok: true, count: count };
        } catch (e) {
            return { ok: false, message: e.message || String(e) };
        }
    }

    function convertSelectionToTable(separator) {
        var doc = WpsJasApi.requireDoc();
        if (!doc) return { ok: false };
        var sel = WpsJasApi.getSelection();
        if (!sel || !sel.Range || !sel.Range.Text) {
            return { ok: false, message: "请先选中要转换的文本" };
        }
        try {
            var sep = separator || "\t";
            sel.Range.ConvertToTable(1, 1, 1, 1, sep);
            WpsJasApi.refreshView();
            return { ok: true };
        } catch (e) {
            return { ok: false, message: e.message || String(e) };
        }
    }

    function ocrPlaceholder() {
        return { ok: false, message: "OCR 取字将在 1.0 版本提供（需云端 OCR）", phase: "1.0" };
    }

    return {
        MODULE: MODULE,
        formatAllTables: formatAllTables,
        convertSelectionToTable: convertSelectionToTable,
        ocrPlaceholder: ocrPlaceholder
    };
})();
