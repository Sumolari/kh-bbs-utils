import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/app/ui/button";
import { Dialog, DialogActions, DialogTitle } from "@/app/ui/dialog";
import { type Inventory, inventoryFromHash } from "@/meld/inventory";
import { setInventory } from "@/meld/inventory-store";

// Asks once if an inventory in the URL hash must replace the saved inventory (R20b).
export function LinkImport() {
  const { t } = useTranslation("ui");
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [pending, setPending] = useState<Inventory | null>(null);

  useEffect(() => {
    const inventory = inventoryFromHash(window.location.hash);
    if (!inventory) return;
    const { pathname, search } = window.location;
    window.history.replaceState(window.history.state, "", pathname + search);
    setPending(inventory);
  }, []);

  useEffect(() => {
    if (pending) ref.current?.showModal();
  }, [pending]);

  return (
    <Dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={() => setPending(null)}
    >
      <form method="dialog">
        <DialogTitle id={titleId}>{t(($) => $.linkImportTitle)}</DialogTitle>
        <p>{t(($) => $.linkImportText)}</p>
        <DialogActions>
          <Button type="submit">{t(($) => $.keepMine)}</Button>
          <Button
            type="submit"
            onClick={() => {
              if (pending) setInventory(() => pending);
            }}
          >
            {t(($) => $.replace)}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
