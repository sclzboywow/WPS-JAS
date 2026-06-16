var WpsJasUI = (function () {
    var TASKPANE_KEY = "wps_jas_taskpane_id";
    var MODE_KEY = "wps_jas_taskpane_mode";
    var DATA_KEY = "wps_jas_taskpane_data";

    function setMode(mode, data) {
        var app = window.Application;
        app.PluginStorage.setItem(MODE_KEY, mode || "");
        app.PluginStorage.setItem(DATA_KEY, JSON.stringify(data || {}));
    }

    function getMode() {
        return window.Application.PluginStorage.getItem(MODE_KEY) || "";
    }

    function getData() {
        try {
            var raw = window.Application.PluginStorage.getItem(DATA_KEY);
            return raw ? JSON.parse(raw) : {};
        } catch (e) {
            return {};
        }
    }

    function openTaskPane(mode, data) {
        setMode(mode, data);
        var app = window.Application;
        var tsId = app.PluginStorage.getItem(TASKPANE_KEY);
        var url = GetUrlPath() + "/ui/taskpane.html";
        if (!tsId) {
            var pane = app.CreateTaskPane(url);
            var id = pane.ID;
            app.PluginStorage.setItem(TASKPANE_KEY, id);
            pane.Visible = true;
        } else {
            var existing = app.GetTaskPane(tsId);
            existing.Visible = true;
        }
        try {
            if (typeof window.dispatchTaskPaneRefresh === "function") {
                window.dispatchTaskPaneRefresh();
            }
        } catch (e) { /* taskpane not loaded yet */ }
    }

    function showDialog(page, title, width, height) {
        var url = GetUrlPath() + "/ui/" + page;
        window.Application.ShowDialog(
            url,
            title || "对话框",
            width || 480,
            height || 400,
            false
        );
    }

    function toggleTaskPane() {
        var app = window.Application;
        var tsId = app.PluginStorage.getItem(TASKPANE_KEY);
        if (!tsId) {
            openTaskPane("settings", {});
            return;
        }
        var pane = app.GetTaskPane(tsId);
        pane.Visible = !pane.Visible;
    }

    return {
        setMode: setMode,
        getMode: getMode,
        getData: getData,
        openTaskPane: openTaskPane,
        showDialog: showDialog,
        toggleTaskPane: toggleTaskPane,
        TASKPANE_KEY: TASKPANE_KEY
    };
})();
