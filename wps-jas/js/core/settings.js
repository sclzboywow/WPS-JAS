var WpsJasSettings = (function () {
    var PREFIX = "wps_jas_setting_";
    var DEFAULTS = {
        confirmBeforeClean: true,
        defaultPunctuationPreset: "formal",
        defaultLayoutPreset: "formal",
        trackChangesOnLoad: false,
        pluginVersion: "1.0.0"
    };

    function get(key) {
        var k = PREFIX + key;
        try {
            var raw = localStorage.getItem(k);
            if (raw === null || raw === undefined) {
                return DEFAULTS[key];
            }
            return JSON.parse(raw);
        } catch (e) {
            return DEFAULTS[key];
        }
    }

    function set(key, value) {
        var k = PREFIX + key;
        try {
            localStorage.setItem(k, JSON.stringify(value));
            return true;
        } catch (e) {
            return false;
        }
    }

    function getAll() {
        var result = {};
        for (var key in DEFAULTS) {
            if (DEFAULTS.hasOwnProperty(key)) {
                result[key] = get(key);
            }
        }
        return result;
    }

    function getEnvironmentInfo() {
        var app = null;
        try {
            app = window.Application;
        } catch (e) { /* ignore */ }
        return {
            pluginVersion: DEFAULTS.pluginVersion,
            wpsVersion: app && app.Version ? app.Version : "未知",
            wpsName: app && app.Name ? app.Name : "未知",
            userAgent: navigator.userAgent
        };
    }

    return { get: get, set: set, getAll: getAll, getEnvironmentInfo: getEnvironmentInfo, DEFAULTS: DEFAULTS };
})();
