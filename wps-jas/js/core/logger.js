var WpsJasLogger = (function () {
    var MAX_ENTRIES = 200;
    var entries = [];

    function now() {
        var d = new Date();
        return d.toISOString();
    }

    function log(level, message, detail) {
        entries.push({
            time: now(),
            level: level,
            message: message,
            detail: detail || ""
        });
        if (entries.length > MAX_ENTRIES) {
            entries.shift();
        }
        try {
            if (window.Application && window.Application.PluginStorage) {
                window.Application.PluginStorage.setItem(
                    "wps_jas_logs",
                    JSON.stringify(entries)
                );
            }
        } catch (e) { /* ignore */ }
    }

    function info(msg, detail) { log("INFO", msg, detail); }
    function warn(msg, detail) { log("WARN", msg, detail); }
    function error(msg, detail) { log("ERROR", msg, detail); }

    function getEntries() {
        try {
            var stored = window.Application.PluginStorage.getItem("wps_jas_logs");
            if (stored) {
                entries = JSON.parse(stored);
            }
        } catch (e) { /* ignore */ }
        return entries.slice();
    }

    function exportText() {
        var lines = getEntries().map(function (e) {
            return "[" + e.time + "] " + e.level + " " + e.message +
                (e.detail ? " | " + e.detail : "");
        });
        return lines.join("\n");
    }

    function clear() {
        entries = [];
        try {
            window.Application.PluginStorage.setItem("wps_jas_logs", "[]");
        } catch (e) { /* ignore */ }
    }

    return { info: info, warn: warn, error: error, getEntries: getEntries, exportText: exportText, clear: clear };
})();
