import { balanceMinutes } from "../state/app-state";
import { formatMinutes } from "../state/types";

export function Balance() {
  const minutes = balanceMinutes.value;
  const sign = minutes >= 0 ? "+" : "-";
  const display = `${sign}${formatMinutes(minutes)}`;
  const className =
    minutes >= 0 ? "balance balance--positive" : "balance balance--negative";

  return (
    <section class={className}>
      <span class="balance__label">Guthaben</span>
      <span class="balance__value">{display}</span>
    </section>
  );
}
