import { useState } from "preact/hooks";
import {
  timerRunning,
  timerMode,
  elapsedSeconds,
  balanceMinutes,
  startTimer,
  stopTimer,
  addEntry,
  notify,
} from "../state/app-state";
import { formatElapsed, TimerMode } from "../state/types";

export function Timer() {
  const [pendingMinutes, setPendingMinutes] = useState(0);
  const [showConfirm, setShowConfirm] = useState(false);
  const [note, setNote] = useState("");

  const running = timerRunning.value;
  const mode = timerMode.value;
  const elapsed = elapsedSeconds.value;

  // In redeem mode, show balance counting down
  const balanceSeconds = balanceMinutes.value * 60;
  const remainingSeconds = balanceSeconds - elapsed;

  function handleStart(m: TimerMode) {
    startTimer(m);
  }

  function handleStop() {
    const minutes = stopTimer();
    if (minutes <= 0) {
      notify("Dauer zu kurz (weniger als 1 Minute).", "warning");
      return;
    }
    setPendingMinutes(minutes);
    setShowConfirm(true);
  }

  async function handleConfirm() {
    await addEntry(mode, pendingMinutes, note || undefined);
    setShowConfirm(false);
    setNote("");
    setPendingMinutes(0);
  }

  function handleCancel() {
    setShowConfirm(false);
    setNote("");
    setPendingMinutes(0);
  }

  if (showConfirm) {
    return (
      <section class="timer">
        <h3 class="timer__title">Eintrag bestätigen</h3>
        <p class="timer__confirm-info">
          {mode === "bank" ? "Gutschreiben" : "Einlösen"}: {pendingMinutes}m
        </p>
        <input
          class="timer__note-input"
          type="text"
          placeholder="Notiz (optional)"
          value={note}
          onInput={(e) => setNote((e.target as HTMLInputElement).value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleConfirm();
          }}
        />
        <div class="timer__actions">
          <button class="btn btn--primary" onClick={handleConfirm}>
            Speichern
          </button>
          <button class="btn btn--secondary" onClick={handleCancel}>
            Verwerfen
          </button>
        </div>
      </section>
    );
  }

  return (
    <section class="timer">
      <h3 class="timer__title">Stoppuhr</h3>
      {!running && (
        <div class="timer__mode-select">
          <button
            class="btn btn--bank"
            onClick={() => handleStart("bank")}
          >
            Gutschreiben
          </button>
          <button
            class="btn btn--redeem"
            onClick={() => handleStart("redeem")}
          >
            Einlösen
          </button>
        </div>
      )}
      {running && (
        <div class="timer__running">
          <span class="timer__mode-badge">
            {mode === "bank" ? "Gutschreiben" : "Einlösen"}
          </span>
          <span class="timer__elapsed">{formatElapsed(elapsed)}</span>
          {mode === "redeem" && (
            <span
              class={`timer__remaining ${remainingSeconds <= 0 ? "timer__remaining--negative" : ""}`}
            >
              {remainingSeconds > 0
                ? `${formatElapsed(remainingSeconds)} verbleibend`
                : "Guthaben überschritten"}
            </span>
          )}
          <button class="btn btn--stop" onClick={handleStop}>
            Stopp
          </button>
        </div>
      )}
    </section>
  );
}
