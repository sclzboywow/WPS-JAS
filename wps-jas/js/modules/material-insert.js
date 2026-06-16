/** 模块5（资料子能力）：标准依据与资料插入 */
var WpsJasMaterialInsert = (function () {
    var MODULE = { id: "material-insert", name: "资料库与标准依据" };
    var cache = null;

    function loadStandards() {
        if (cache) return Promise.resolve(cache);
        return WpsJasApi.loadJsonUrl(GetUrlPath() + "/content/standards.json").then(function (data) {
            cache = data.items || [];
            return cache;
        }).catch(function () {
            cache = [];
            return cache;
        });
    }

    function search(query) {
        query = (query || "").trim().toLowerCase();
        return loadStandards().then(function (items) {
            if (!query) return items.slice(0, 20);
            return items.filter(function (item) {
                var hay = (item.code + " " + item.name + " " + (item.summary || "")).toLowerCase();
                return hay.indexOf(query) >= 0;
            }).slice(0, 30);
        });
    }

    function formatCitation(item) {
        return "依据《" + item.name + "》（" + item.code + "）：" + (item.summary || "") +
            "。来源：" + (item.url || "国家标准全文公开系统");
    }

    function insertReference(item, asFootnote) {
        var doc = WpsJasApi.requireDoc();
        if (!doc || !item) return { ok: false };
        var text = formatCitation(item);
        var sel = WpsJasApi.getSelection();
        try {
            if (asFootnote && doc.Footnotes) {
                var range = sel && sel.Range ? sel.Range : doc.Range(doc.Content.End - 1, doc.Content.End - 1);
                doc.Footnotes.Add(range, text);
            } else if (sel && sel.Range) {
                sel.Range.Text = text + "\r";
            } else {
                doc.Range(doc.Content.End - 1, doc.Content.End - 1).InsertAfter("\r" + text + "\r");
            }
            WpsJasApi.refreshView();
            return { ok: true };
        } catch (e) {
            return { ok: false, message: e.message || String(e) };
        }
    }

    return {
        MODULE: MODULE,
        loadStandards: loadStandards,
        search: search,
        formatCitation: formatCitation,
        insertReference: insertReference
    };
})();
var WpsJasStandards = WpsJasMaterialInsert;
