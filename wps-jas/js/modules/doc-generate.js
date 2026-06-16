/** 模块5：文档生成（合同/纪要等） */
var WpsJasDocGenerate = (function () {
    var MODULE = { id: "doc-generate", name: "文档生成与资料插入" };

    function buildContractText(data) {
        return [
            "合同编号：" + (data.contractNo || "【待填写】"),
            "", "甲方：" + (data.partyA || "【甲方名称】"),
            "乙方：" + (data.partyB || "【乙方名称】"),
            "", "一、合同标的", data.subject || "【合同标的描述】",
            "", "二、合同金额",
            "人民币 " + (data.amount || "【金额】") + " 元（大写：" + (data.amountWords || "【大写金额】") + "）。",
            "", "三、履行期限",
            "自 " + (data.startDate || "【起始日期】") + " 起至 " + (data.endDate || "【结束日期】") + "。",
            "", "四、双方权利义务", data.obligations || "【双方权利义务条款】",
            "", "五、违约责任", data.penalty || "【违约责任条款】",
            "", "六、争议解决",
            "因本合同引起的争议，双方应协商解决；协商不成的，提交【仲裁机构/人民法院】解决。",
            "", "七、其他", data.other || "本合同一式两份，甲乙双方各执一份，具有同等法律效力。",
            "", "甲方（盖章）：____________    乙方（盖章）：____________",
            "日期：" + (data.signDate || "【签署日期】")
        ].join("\r");
    }

    function buildMinutesText(data) {
        return [
            "会议纪要", "",
            "会议主题：" + (data.topic || "【会议主题】"),
            "会议时间：" + (data.time || "【会议时间】"),
            "会议地点：" + (data.place || "【会议地点】"),
            "主持人：" + (data.host || "【主持人】"),
            "记录人：" + (data.recorder || "【记录人】"),
            "出席人员：" + (data.attendees || "【出席人员】"),
            "", "一、会议议题", data.agenda || "【会议议题】",
            "", "二、讨论内容", data.discussion || "【讨论内容】",
            "", "三、决议事项", data.resolutions || "【决议事项】",
            "", "四、待办事项", data.todos || "【待办事项及责任人】",
            "", "记录人签字：____________    日期：" + (data.date || "【日期】")
        ].join("\r");
    }

    function insertAtCursor(text) {
        var doc = WpsJasApi.requireDoc();
        if (!doc) return { ok: false };
        var sel = WpsJasApi.getSelection();
        if (sel && sel.Range) sel.Range.Text = text + "\r";
        else doc.Range(0, 0).Text = text + "\r";
        WpsJasApi.refreshView();
        return { ok: true };
    }

    function generateContract(data) {
        return insertAtCursor(buildContractText(data || {}));
    }

    function generateMinutes(data) {
        return insertAtCursor(buildMinutesText(data || {}));
    }

    return {
        MODULE: MODULE,
        buildContractText: buildContractText,
        buildMinutesText: buildMinutesText,
        generateContract: generateContract,
        generateMinutes: generateMinutes
    };
})();
var WpsJasTemplates = WpsJasDocGenerate;
