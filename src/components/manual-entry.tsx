import { useState } from "preact/hooks";
import { addEntry, notify } from "../state/app-state";
import { parseDuration, TimerMode } from "../state/types";

/** Get today's date as YYYY-MM-DD string. */
function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

export function ManualEntry() {
  const [duration, setDuration] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(todayStr());

  async function handleSubmit(type: TimerMode) {
    const minutes = parseDuration(duration);
    if (minutes === null || minutes <= 0) {
      notify("Bitte gültige Dauer eingeben (z.B. 1h30m, 45m, 2h)", "warning");
      return;
    }
    // Build timestamp from selected date (noon to avoid timezone issues)
    const timestamp = new Date(`${date}T12:00:00`).toISOString();
    await addEntry(type, minutes, note || undefined, timestamp);
    setDuration("");
    setNote("");
    setDate(todayStr());
  }

  return (
    <section class="manual-entry">
      <h3 class="manual-entry__title">Manueller Eintrag</h3>
      <input
        class="manual-entry__duration"
        type="text"
        placeholder="Dauer (z.B. 1h30m)"
        value={duration}
        onInput={(e) => setDuration((e.target as HTMLInputElement).value)}
      />
      <input
        class="manual-entry__date"
        type="date"
        value={date}
        max={todayStr()}
        onInput={(e) => setDate((e.target as HTMLInputElement).value)}
      />
      <input
        class="manual-entry__note"
        type="text"
        placeholder="Notiz (optional)"
        value={note}
        onInput={(e) => setNote((e.target as HTMLInputElement).value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") handleSubmit("bank");
        }}
      />
      <div class="manual-entry__actions">
        <button class="btn btn--bank" onClick={() => handleSubmit("bank")}>
          + Gutschreiben
        </button>
        <button class="btn btn--redeem" onClick={() => handleSubmit("redeem")}>
          − Einlösen
        </button>
      </div>
    </section>
  );
}
