// 1回の測定結果（Java の TypingResult 相当）
class TypingMeasurement {
    constructor(timeStr, text) {
        this.timeSeconds = TypingMeasurement.parseTimeToSeconds(timeStr);
        this.charCount = TypingMeasurement.countChars(text);
    }

    // "m:ss" を秒に変換（例: "1:30" -> 90）
    static parseTimeToSeconds(timeStr) {
        const trimmed = timeStr.trim();
        const pattern = /^\d{1,2}:[0-5]\d$/;
        if (!pattern.test(trimmed)) {
            throw new Error("Time format must be min:sec (例: 1:30)");
        }
        const [minStr, secStr] = trimmed.split(":");
        const min = Number(minStr);
        const sec = Number(secStr);
        return min * 60 + sec;
        
    }

    // 改行を除いて文字数を数える（Java の replaceAll("[\\r\\n]", "") 相当）
    static countChars(text) {
        return text.replace(/[\r\n]/g, "").trim().length;
    }

    getCharsPerSec() {
        return this.charCount / this.timeSeconds;
    }

    getCharsPerThreeMin() {
        return this.getCharsPerSec() * 180;
    }
}

// セッション内の履歴（ブラウザ閉じたら消える）
const measurements = [];

// DOM 要素を取得
const timeInput = document.getElementById("timeInput");
const textInput = document.getElementById("textInput");
const calcButton = document.getElementById("calcButton");
const resultBox = document.getElementById("resultBox");
const historyTableBody = document.querySelector("#historyTable tbody");

// ボタンにクリックイベントを登録
calcButton.addEventListener("click", () => {
    try {
        const timeStr = timeInput.value;
        const text = textInput.value;

        if (!timeStr.trim() || !text.trim()) {
            alert("Time と Text を両方入力してください。");
            return;
        }

        // 測定結果を作成（Java の TypingResult と同じ概念）
        const measurement = new TypingMeasurement(timeStr, text);

        // セッション履歴に追加
        measurements.push({
            dateTime: new Date(),
            measurement
        });

        // 結果表示を更新
        updateResultBox(measurement);

        // 履歴テーブルを更新
        renderHistoryTable();

        // 入力欄を少し整える（時間は残してもいいし、消してもいい）
        textInput.value = "";
    } catch (e) {
        alert(e.message);
    }
});

// 結果表示
function updateResultBox(measurement) {
    const charsPerSec = measurement.getCharsPerSec();
    const charsPerThree = measurement.getCharsPerThreeMin();

    resultBox.innerHTML = `
        <p>Time (seconds): <strong>${measurement.timeSeconds.toFixed(0)}</strong></p>
        <p>Character count: <strong>${measurement.charCount}</strong></p>
        <p>Chars/sec: <strong>${charsPerSec.toFixed(2)}</strong></p>
        <p>Chars/3min: <strong>${charsPerThree.toFixed(2)}</strong></p>
    `;
}

// 履歴テーブルの描画
function renderHistoryTable() {
    // 一旦クリア
    historyTableBody.innerHTML = "";

    measurements.forEach((entry, index) => {
        const { dateTime, measurement } = entry;
        const tr = document.createElement("tr");

        const dateStr = formatDateTime(dateTime);
        const charsPerSec = measurement.getCharsPerSec();
        const charsPerThree = measurement.getCharsPerThreeMin();

        tr.innerHTML = `
            <td>${index + 1}</td>
            <td>${dateStr}</td>
            <td>${measurement.charCount}</td>
            <td>${measurement.timeSeconds.toFixed(0)}</td>
            <td>${charsPerSec.toFixed(2)}</td>
            <td>${charsPerThree.toFixed(2)}</td>
        `;

        historyTableBody.appendChild(tr);
    });
}

// 日付・時刻フォーマット（簡易版）
function formatDateTime(date) {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    const hh = String(date.getHours()).padStart(2, "0");
    const mi = String(date.getMinutes()).padStart(2, "0");
    const ss = String(date.getSeconds()).padStart(2, "0");
    return `${yyyy}/${mm}/${dd} ${hh}:${mi}:${ss}`;
}

// // 平均（3min）の計算
// function calcAverageThreeMin(){
//     if 
// }