var WPS_Enum = {
    msoCTPDockPositionLeft: 0,
    msoCTPDockPositionRight: 2,
    wdCollapseStart: 1,
    wdFieldPage: 33,
    wdFieldNumPages: 26,
    wdFieldTOC: 13,
    wdFieldStyleRef: 37,
    wdGoToPage: 1,
    wdGoToAbsolute: 1,
    wdCharacter: 1,
    wdReplaceAll: 2,
    wdFindContinue: 0,
    wdCollapseEnd: 0,
    wdExportFormatPDF: 17,
    wdExportOptimizeForPrint: 0,
    wdExportAllDocument: 0,
    wdCompareDocument: 0,
    wdRevisionsViewFinal: 0,
    wdTCSCConverterDirectionSimplified: 0,
    wdTCSCConverterDirectionTraditional: 1,
    wdFullWidth: 7,
    wdHalfWidth: 6
};

function GetUrlPath() {
    var e = document.location.toString();
    e = decodeURI(e);
    if (e.indexOf("/") !== -1) {
        e = e.substring(0, e.lastIndexOf("/"));
    }
    return e;
}

function shellExecuteByOAAssist(param) {
    if (typeof wps !== "undefined" && wps && wps.OAAssist) {
        wps.OAAssist.ShellExecute(param);
    }
}
