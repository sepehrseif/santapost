/** Christmas chocolate money: one reusable symbol for balances and stamp prices. */
import { Art } from "@/components/Art";
import { COIN_ART, MARKET_COPY } from "@/content/market";
export function CoinAmount({ amount, large = false }: { amount: number; large?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-2 align-middle ${large ? "font-display text-4xl font-black" : "font-semibold"}`}
    >
      <Art
        name={COIN_ART}
        alt=""
        className={`${large ? "h-16 w-16" : "h-8 w-8"} shrink-0 object-contain`}
      />
      <span>
        {amount}
        <span className="sr-only"> {MARKET_COPY.coins}</span>
      </span>
    </span>
  );
}
