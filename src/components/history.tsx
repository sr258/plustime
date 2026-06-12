import { entries, deleteEntry } from "../state/app-state";
import { formatMinutes } from "../state/types";

export function History() {
  const items = entries.value;

  if (items.length === 0) {
    return (
      <section class="history">
        <h3 class="history__title">Verlauf</h3>
        <p class="history__empty">
          Noch keine Einträge. Schreibe Zeit gut oder löse sie ein.
        </p>
      </section>
    );
  }

  return (
    <section class="history">
      <h3 class="history__title">Verlauf</h3>
      <ul class="history__list">
        {items.map((entry) => {
          const date = new Date(entry.timestamp);
          const dateStr = date.toLocaleDateString("de-DE", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
          });
          const timeStr = date.toLocaleTimeString("de-DE", {
            hour: "2-digit",
            minute: "2-digit",
          });
          const sign = entry.type === "bank" ? "+" : "-";
          const typeClass =
            entry.type === "bank"
              ? "history__type--bank"
              : "history__type--redeem";
          const typeLabel =
            entry.type === "bank" ? "Gutschrift" : "Einlösung";

          return (
            <li key={entry.id} class="history__item">
              <span class="history__date">
                {dateStr} {timeStr}
              </span>
              <span class={`history__type ${typeClass}`}>{typeLabel}</span>
              <span class="history__duration">
                {sign}{formatMinutes(entry.minutes)}
              </span>
              {entry.note && (
                <span class="history__note">{entry.note}</span>
              )}
              <button
                class="history__delete"
                title="Eintrag löschen"
                onClick={() => deleteEntry(entry.id)}
              >
                &times;
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
