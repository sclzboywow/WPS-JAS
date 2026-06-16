(function () {
    var step = 1;
    var maxStep = 4;

    function showStep(n) {
        for (var i = 1; i <= maxStep; i++) {
            var el = document.getElementById("step-" + i);
            if (el) el.classList.toggle("hidden", i !== n);
        }
        document.getElementById("btn-prev").classList.toggle("hidden", n === 1);
        document.getElementById("btn-next").classList.toggle("hidden", n === maxStep);
        document.getElementById("btn-apply").classList.toggle("hidden", n !== maxStep);
    }

    function applyWizard() {
        var options = {
            coverNoNumber: document.getElementById("coverNoNumber").checked,
            startSectionIndex: parseInt(document.getElementById("startSection").value, 10) || 2,
            startNumber: parseInt(document.getElementById("startNumber").value, 10) || 1,
            numberFormat: parseInt(document.getElementById("numberFormat").value, 10) || 0,
            restartEachSection: false
        };
        var r = WpsJasTocPage.applyPageNumberWizard(options);
        alert(r.ok ? "页码设置已应用" : "应用失败：" + (r.message || ""));
    }

    window.onload = function () {
        document.getElementById("btn-prev").onclick = function () {
            if (step > 1) { step--; showStep(step); }
        };
        document.getElementById("btn-next").onclick = function () {
            if (step < maxStep) { step++; showStep(step); }
        };
        document.getElementById("btn-apply").onclick = applyWizard;
        showStep(step);
    };
})();
