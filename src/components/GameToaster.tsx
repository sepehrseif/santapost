/** Small illustrated postal notes shared by every game notification. */
import { Toaster, toast as notify } from "sonner";
import { Art } from "./Art";

export function GameToaster() {
  return <Toaster position="bottom-right" closeButton toastOptions={{
    unstyled: true,
    classNames: {
      toast: "game-notice",
      content: "min-w-0 flex-1",
      title: "font-display text-base font-semibold leading-snug",
      description: "mt-1 text-sm text-muted-foreground",
      closeButton: "game-notice-close",
      actionButton: "btn btn-green btn-sm",
      cancelButton: "btn btn-paper btn-sm",
    },
  }} />;
}

/** Apply the postal illustration without changing notification meaning or actions. */
export const gameToast = (message: Parameters<typeof notify>[0], options?: Parameters<typeof notify>[1]) => notify(message, {
  icon: <Art name="orn-envelope" className="h-12 w-12 shrink-0 object-contain" />,
  ...options,
});
