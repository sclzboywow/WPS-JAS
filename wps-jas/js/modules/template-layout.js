/** 模块2：模板样式与版式 */
var WpsJasTemplateLayout = (function () {
    var MODULE = { id: "template-layout", name: "模板样式与版式" };
    var HEADING_STYLE_MAP = {
        "标题 1": 1, "标题1": 1, "Heading 1": 1,
        "标题 2": 2, "标题2": 2, "Heading 2": 2,
        "标题 3": 3, "标题3": 3, "Heading 3": 3
    };

    function scanHeadings() {
        var doc = WpsJasApi.requireDoc();
        if (!doc) return [];
        var items = [];
        for (var i = 1; i <= doc.Paragraphs.Count; i++) {
            var p = doc.Paragraphs.Item(i);
            var styleName = "";
            try { styleName = p.Style.NameLocal || p.Style.Name || ""; } catch (e) { continue; }
            var level = HEADING_STYLE_MAP[styleName];
            if (!level) {
                var text = (p.Range.Text || "").trim();
                if (/^#{1,3}\s/.test(text)) level = text.match(/^#+/)[0].length;
            }
            if (level) {
                items.push({
                    index: i, level: level, style: styleName,
                    text: (p.Range.Text || "").replace(/\r/g, "").substring(0, 80)
                });
            }
        }
        return items;
    }

    function normalizeHeadings() {
        var doc = WpsJasApi.requireDoc();
        if (!doc) return { ok: false };
        var items = scanHeadings();
        var fixed = 0;
        items.forEach(function (item) {
            try {
                var p = doc.Paragraphs.Item(item.index);
                try { p.Style = doc.Styles.Item("标题 " + item.level); }
                catch (e1) { p.Style = doc.Styles.Item("Heading " + item.level); }
                p.Range.ParagraphFormat.SpaceBefore = 12;
                p.Range.ParagraphFormat.SpaceAfter = 6;
                fixed++;
            } catch (e2) { WpsJasLogger.warn("标题修正失败", String(item.index)); }
        });
        WpsJasApi.refreshView();
        return { ok: true, fixed: fixed, items: items };
    }

    function applyPageSetup(presetId) {
        var doc = WpsJasApi.requireDoc();
        if (!doc) return { ok: false };
        var preset = (WpsJasTemplateLayout.PRESETS && WpsJasTemplateLayout.PRESETS[presetId]) ||
            (WpsJasTemplateLayout.FALLBACK_PRESETS && WpsJasTemplateLayout.FALLBACK_PRESETS[presetId]);
        if (!preset) return { ok: false, message: "预设不存在" };
        var ps = doc.PageSetup;
        if (preset.marginTop) ps.TopMargin = preset.marginTop;
        if (preset.marginBottom) ps.BottomMargin = preset.marginBottom;
        if (preset.marginLeft) ps.LeftMargin = preset.marginLeft;
        if (preset.marginRight) ps.RightMargin = preset.marginRight;
        for (var i = 1; i <= doc.Paragraphs.Count; i++) {
            var pf = doc.Paragraphs.Item(i).Range.ParagraphFormat;
            if (preset.lineSpacing) pf.LineSpacing = preset.lineSpacing;
            if (preset.lineSpacingRule) pf.LineSpacingRule = preset.lineSpacingRule;
            if (preset.firstLineIndent) pf.FirstLineIndent = preset.firstLineIndent;
        }
        if (preset.fontName) {
            doc.Content.Font.Name = preset.fontName;
            doc.Content.Font.NameFarEast = preset.fontName;
        }
        if (preset.fontSize) doc.Content.Font.Size = preset.fontSize;
        WpsJasApi.refreshView();
        return { ok: true, preset: presetId };
    }

    function restoreDefault() { return applyPageSetup("default"); }

    function loadSceneTemplates() {
        return WpsJasApi.loadJsonUrl(GetUrlPath() + "/content/templates/scenes.json");
    }

    function applySceneTemplate(sceneId) {
        return loadSceneTemplates().then(function (data) {
            var scene = (data.scenes || []).filter(function (s) { return s.id === sceneId; })[0];
            if (!scene) return { ok: false, message: "模板不存在" };
            var doc = WpsJasApi.requireDoc();
            if (!doc) return { ok: false };
            var sel = WpsJasApi.getSelection();
            var text = (scene.lines || []).join("\r");
            if (sel && sel.Range) sel.Range.Text = text + "\r";
            else doc.Range(0, 0).Text = text + "\r";
            WpsJasApi.refreshView();
            WpsJasLogger.info(MODULE.name + " 场景模板", sceneId);
            return { ok: true, scene: sceneId };
        });
    }

    return {
        MODULE: MODULE,
        scanHeadings: scanHeadings,
        normalizeHeadings: normalizeHeadings,
        applyPageSetup: applyPageSetup,
        restoreDefault: restoreDefault,
        loadSceneTemplates: loadSceneTemplates,
        applySceneTemplate: applySceneTemplate,
        FALLBACK_PRESETS: {
            formal: {
                marginTop: 72, marginBottom: 72, marginLeft: 90, marginRight: 90,
                lineSpacing: 18, lineSpacingRule: 0, firstLineIndent: 24,
                fontName: "宋体", fontSize: 12
            },
            official: {
                marginTop: 104.9, marginBottom: 99.2, marginLeft: 79.4, marginRight: 73.7,
                lineSpacing: 28.95, lineSpacingRule: 0, firstLineIndent: 32,
                fontName: "仿宋", fontSize: 16
            },
            default: {
                marginTop: 72, marginBottom: 72, marginLeft: 90, marginRight: 90,
                lineSpacing: 12, lineSpacingRule: 0, firstLineIndent: 0,
                fontName: "宋体", fontSize: 12
            }
        }
    };
})();
var WpsJasLayout = WpsJasTemplateLayout;
