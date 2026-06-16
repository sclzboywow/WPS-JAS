function OnAddinLoad(ribbonUI) {
    if (typeof window.Application.ribbonUI !== "object") {
        window.Application.ribbonUI = ribbonUI;
    }
    WpsJasApi.ensureEnum();
    window.Application.PluginStorage.setItem("wps_jas_loaded", "true");
    if (WpsJasSettings.get("trackChangesOnLoad")) {
        WpsJasReviewMerge.toggleTrackChanges(true);
    }
    WpsJasLogger.info("WPS-JAS 加载完成", WpsJasSettings.getEnvironmentInfo().wpsVersion);
    WpsJasModuleRegistry.loadPresets();
    return true;
}

function OnAction(control) {
    try {
        WpsJasModuleRegistry.handleAction(control.Id);
    } catch (e) {
        WpsJasLogger.error("OnAction " + control.Id, e.message || String(e));
        alert("操作失败：" + (e.message || String(e)));
    }
    return true;
}

function GetImage(control) {
    var id = control.Id;
    if (id.indexOf("Export") >= 0 || id === "btnExportPDF") return "images/3.svg";
    if (id.indexOf("Text") >= 0 || id.indexOf("Punctuation") >= 0) return "images/1.svg";
    if (id.indexOf("Template") >= 0 || id.indexOf("Standards") >= 0 || id.indexOf("Scene") >= 0) return "images/2.svg";
    return "images/newFromTemp.svg";
}

function OnGetEnabled(control) { return true; }
function OnGetVisible(control) { return true; }

function OnGetLabel(control) {
    if (control.Id === "btnTrackChanges") {
        return WpsJasReviewMerge.isTracking() ? "关闭修订" : "修订模式";
    }
    return "";
}
