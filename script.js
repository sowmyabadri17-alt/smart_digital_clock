
// ===================================
// 1. NAVIGATION - SWITCH BETWEEN TABS
// ===================================

const tabButtons = document.querySelectorAll(".tab-btn");
const tabContents = document.querySelectorAll(".tab-content");

tabButtons.forEach(button => {
    button.addEventListener("click", () => {

        tabButtons.forEach(btn => btn.classList.remove("active"));
        tabContents.forEach(tab => tab.classList.remove("active"));

        button.classList.add("active");

        const selectedTab = button.dataset.tab;
        document.getElementById(selectedTab).classList.add("active");
    });
});


// ===================================
// 2. DIGITAL CLOCK
// ===================================

function updateClock() {

    const now = new Date();

    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");

    const ampm = hours >= 12 ? "PM" : "AM";

    hours = hours % 12 || 12;
    hours = String(hours).padStart(2, "0");

    document.getElementById("time").textContent =
        `${hours}:${minutes}:${seconds}`;

    document.getElementById("ampm").textContent = ampm;

    document.getElementById("date").textContent =
        now.toLocaleDateString("en-IN", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        });

    checkAlarm(now);
}

setInterval(updateClock, 1000);
updateClock();


// ===================================
// 3. ALARM
// ===================================

let alarmTime = null;
let alarmTriggered = false;
let alarmSoundInterval = null;
let audioContext = null;

const alarmInput = document.getElementById("alarmTime");
const alarmStatus = document.getElementById("alarmStatus");

document.getElementById("setAlarmBtn").addEventListener("click", () => {

    if (!alarmInput.value) {
        alarmStatus.textContent = "Please select alarm time!";
        return;
    }

    alarmTime = alarmInput.value;
    alarmTriggered = false;

    stopAlarmSound();

    alarmStatus.textContent = "Alarm set for " + alarmTime;
});

function checkAlarm(now) {

    if (!alarmTime || alarmTriggered) return;

    const currentHours = String(now.getHours()).padStart(2, "0");
    const currentMinutes = String(now.getMinutes()).padStart(2, "0");

    const currentTime = currentHours + ":" + currentMinutes;

    if (currentTime === alarmTime) {

        alarmTriggered = true;
        alarmStatus.textContent = "Wake up! Alarm is ringing!";

        startAlarmSound();
    }
}

function startAlarmSound() {

    try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();

        function beep() {
            if (!audioContext || audioContext.state === "closed") return;

            const oscillator = audioContext.createOscillator();
            const gain = audioContext.createGain();

            oscillator.connect(gain);
            gain.connect(audioContext.destination);

            oscillator.frequency.value = 800;
            gain.gain.value = 0.2;

            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.3);
        }

        beep();
        alarmSoundInterval = setInterval(beep, 700);

    } catch (error) {
        alarmStatus.textContent = "Alarm triggered. Check browser audio settings.";
    }
}

function stopAlarmSound() {

    clearInterval(alarmSoundInterval);
    alarmSoundInterval = null;

    if (audioContext && audioContext.state !== "closed") {
        audioContext.close();
    }

    audioContext = null;
}

document.getElementById("stopAlarmBtn").addEventListener("click", () => {

    stopAlarmSound();

    alarmTime = null;
    alarmInput.value = "";

    alarmStatus.textContent = "Alarm stopped or cancelled.";
});


// ===================================
// 4. STOPWATCH
// ===================================

let stopwatchInterval = null;
let stopwatchStartTime = 0;
let elapsedTime = 0;

const stopwatchDisplay =
    document.getElementById("stopwatchDisplay");

function updateStopwatch() {

    const totalMilliseconds =
        elapsedTime + (Date.now() - stopwatchStartTime);

    const totalSeconds = Math.floor(totalMilliseconds / 1000);

    const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");

    const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");

    const seconds = String(totalSeconds % 60).padStart(2, "0");

    stopwatchDisplay.textContent =
        `${hours}:${minutes}:${seconds}`;
}

document.getElementById("startBtn").addEventListener("click", () => {

    if (stopwatchInterval !== null) return;

    stopwatchStartTime = Date.now();

    stopwatchInterval = setInterval(updateStopwatch, 250);
});

document.getElementById("pauseBtn").addEventListener("click", () => {

    if (stopwatchInterval === null) return;

    elapsedTime += Date.now() - stopwatchStartTime;

    clearInterval(stopwatchInterval);
    stopwatchInterval = null;

    updateStopwatch();
});

document.getElementById("resetBtn").addEventListener("click", () => {

    clearInterval(stopwatchInterval);

    stopwatchInterval = null;
    elapsedTime = 0;
    stopwatchStartTime = 0;

    stopwatchDisplay.textContent = "00:00:00";
});


// ===================================
// 5. COUNTDOWN TIMER
// ===================================

let timerInterval = null;
let remainingSeconds = 0;
let timerEndTime = 0;

const timerDisplay = document.getElementById("timerDisplay");

function displayTimer() {

    const minutes = String(
        Math.floor(remainingSeconds / 60)
    ).padStart(2, "0");

    const seconds = String(
        remainingSeconds % 60
    ).padStart(2, "0");

    timerDisplay.textContent = `${minutes}:${seconds}`;
}

function updateTimer() {

    remainingSeconds = Math.max(
        0,
        Math.ceil((timerEndTime - Date.now()) / 1000)
    );

    displayTimer();

    if (remainingSeconds <= 0) {

        clearInterval(timerInterval);
        timerInterval = null;

        alert("Time is up! Your countdown is finished.");
    }
}

document.getElementById("startTimerBtn").addEventListener("click", () => {

    if (timerInterval !== null) return;

    if (remainingSeconds === 0) {

        const minutes = Number(
            document.getElementById("minutes").value
        ) || 0;

        const seconds = Number(
            document.getElementById("seconds").value
        ) || 0;

        if (
            minutes < 0 ||
            seconds < 0 ||
            seconds > 59 ||
            minutes + seconds === 0
        ) {
            alert("Enter a valid time!");
            return;
        }

        remainingSeconds = minutes * 60 + seconds;
    }

    timerEndTime = Date.now() + remainingSeconds * 1000;

    timerInterval = setInterval(updateTimer, 250);

    updateTimer();
});

document.getElementById("pauseTimerBtn").addEventListener("click", () => {

    if (timerInterval === null) return;

    clearInterval(timerInterval);
    timerInterval = null;

    remainingSeconds = Math.max(
        0,
        Math.ceil((timerEndTime - Date.now()) / 1000)
    );

    displayTimer();
});

document.getElementById("resetTimerBtn").addEventListener("click", () => {

    clearInterval(timerInterval);

    timerInterval = null;
    remainingSeconds = 0;

    document.getElementById("minutes").value = "";
    document.getElementById("seconds").value = "";

    timerDisplay.textContent = "00:00";
});
