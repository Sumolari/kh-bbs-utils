import { type ChangeEvent, useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, buttonClassName } from "@/app/ui/button";
import { Checkbox } from "@/app/ui/checkbox";
import { cx } from "@/app/ui/class-names";
import { Muted } from "@/app/ui/muted";
import shapes from "@/app/ui/shapes.module.css";
import { Stack } from "@/app/ui/stack";
import { TextInput } from "@/app/ui/text-input";
import { VisuallyHidden, visuallyHidden } from "@/app/ui/visually-hidden";
import { UNTRACKED_CATEGORIES } from "@/data/ability-levels";
import {
  ALL_COMMAND_CATEGORIES,
  ALL_SKILL_INGREDIENT_IDS,
  type CommandCategory,
} from "@/data/types";
import {
  changeCommandCount,
  inventoryToHash,
  parseInventory,
} from "@/meld/inventory";
import { setInventory, useInventory } from "@/meld/inventory-store";
import { useInventoryView } from "@/meld/view-state";
import { CategoryIcon, CategoryName, categoryOf } from "./badges";
import { Combobox } from "./combobox";
import { CommandLabel, CrystalInventoryPill } from "./command-label";
import styles from "./inventory-tab.module.css";
import { useMeld, useNames } from "./meld-context";

export function InventoryTab() {
  const { t } = useTranslation("ui");
  const { t: tCharacter } = useTranslation("character");
  const { character, data, inventory, updateInventory } = useMeld();
  const allInventories = useInventory();
  const names = useNames();
  const id = useId();
  const [view, updateView] = useInventoryView(character);
  const { search: filter, onlyOwned, category: typeFilter } = view;
  const setFilter = (search: string) => updateView({ search });
  const setOnlyOwned = (checked: boolean) => updateView({ onlyOwned: checked });
  const setTypeFilter = (category: CommandCategory | null) =>
    updateView({ category });
  const [status, setStatus] = useState<string | null>(null);
  const [linkToCopy, setLinkToCopy] = useState<string | null>(null);

  const sortedCommands = data.commands
    .filter((id) => !UNTRACKED_CATEGORIES.has(categoryOf(id)))
    .map((id) => ({ id, label: names.command(id), category: categoryOf(id) }))
    .sort((a, b) => a.label.localeCompare(b.label, names.lang));
  const needle = filter.trim().toLowerCase();
  const visibleCommands = sortedCommands.filter(
    ({ id, label }) =>
      (!onlyOwned || (inventory.commands[id] ?? 0) > 0) &&
      label.toLowerCase().includes(needle),
  );
  const typeTabs = ALL_COMMAND_CATEGORIES.filter((category) =>
    sortedCommands.some((command) => command.category === category),
  );
  const groups = ALL_COMMAND_CATEGORIES.filter(
    (category) => typeFilter === null || category === typeFilter,
  )
    .map((category) => ({
      category,
      commands: visibleCommands.filter(({ category: c }) => c === category),
    }))
    .filter(({ commands }) => commands.length > 0);

  function exportFile() {
    const blob = new Blob([JSON.stringify(allInventories, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "kh-bbs-inventory.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    let parsed: ReturnType<typeof parseInventory> = null;
    try {
      parsed = parseInventory(JSON.parse(await file.text()));
    } catch {
      parsed = null;
    }
    if (!parsed) {
      setStatus(t(($) => $.importError));
      return;
    }
    if (!window.confirm(t(($) => $.importConfirm))) return;
    const imported = parsed;
    setInventory(() => imported);
    setStatus(t(($) => $.importDone));
  }

  async function copyLink() {
    const { origin, pathname, search } = window.location;
    const link = `${origin}${pathname}${search}${inventoryToHash(allInventories)}`;
    try {
      await navigator.clipboard.writeText(link);
      setLinkToCopy(null);
      setStatus(t(($) => $.linkCopied));
    } catch {
      setLinkToCopy(link);
      setStatus(t(($) => $.copyFailed));
    }
  }

  function clear() {
    const message = t(($) => $.clearConfirm, {
      character: tCharacter(($) => $[character]),
    });
    if (window.confirm(message)) {
      updateInventory(() => ({ commands: {}, crystals: {} }));
    }
  }

  return (
    <Stack>
      <section className={styles.framed} aria-labelledby={`${id}-crystals`}>
        <h3
          id={`${id}-crystals`}
          className={cx(styles.frameTitle, shapes.cutBefore)}
        >
          {t(($) => $.crystals)}
        </h3>
        <div className={cx(styles.frame, shapes.chamferBox)}>
          <ul className={styles.inventoryList}>
            {ALL_SKILL_INGREDIENT_IDS.map((crystal) => (
              <li key={crystal} className={styles.inventoryRow}>
                <CrystalInventoryPill crystal={crystal} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={styles.framed} aria-labelledby={`${id}-commands`}>
        {/* The type tabs only filter the list below; they are toggle buttons, not tabs with panels. */}
        <fieldset
          aria-label={t(($) => $.commandTypeTabs)}
          className={styles.frameTabs}
        >
          <h3 id={`${id}-commands`} className={styles.frameTitleTab}>
            <button
              type="button"
              className={cx(styles.frameTab, shapes.cutBefore)}
              aria-pressed={typeFilter === null}
              title={t(($) => $.allCommandsTitle)}
              onClick={() => setTypeFilter(null)}
            >
              {t(($) => $.commands)}
            </button>
          </h3>
          {typeTabs.map((category) => (
            <button
              key={category}
              type="button"
              className={cx(styles.frameTab, styles.iconTab, shapes.cutBefore)}
              aria-pressed={typeFilter === category}
              title={names.category(category)}
              onClick={() => setTypeFilter(category)}
            >
              <CategoryIcon category={category} />
              <VisuallyHidden>
                <CategoryName category={category} />
              </VisuallyHidden>
            </button>
          ))}
        </fieldset>
        <div className={cx(styles.frame, shapes.chamferBox)}>
          {/* Limited to the type of the selected tab. */}
          <Combobox
            label={t(($) => $.addCommand)}
            placeholder={t(($) => $.searchCommand)}
            options={
              typeFilter === null
                ? sortedCommands
                : sortedCommands.filter(
                    ({ category }) => category === typeFilter,
                  )
            }
            onSelect={(id) =>
              updateInventory((current) => changeCommandCount(current, id, 1))
            }
            columns
            alphabetical
          />
          <div className={styles.filterRow}>
            <TextInput
              type="search"
              aria-label={t(($) => $.filterCommands)}
              placeholder={t(($) => $.filterCommands)}
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            />
            <Checkbox checked={onlyOwned} onChange={setOnlyOwned}>
              {t(($) => $.onlyOwned)}
            </Checkbox>
          </div>
          {groups.map(({ category, commands }) => (
            <section
              key={category}
              className={styles.categoryGroup}
              data-category={category}
              aria-labelledby={`${id}-${category}`}
            >
              <h4 id={`${id}-${category}`} className={styles.categoryHeading}>
                <CategoryIcon category={category} />
                <CategoryName category={category} />
                <Muted>({commands.length})</Muted>
              </h4>
              <ul className={styles.inventoryList}>
                {commands.map(({ id: command }) => (
                  <li key={command} className={styles.inventoryRow}>
                    <CommandLabel command={command} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {groups.length === 0 && <Muted as="p">{t(($) => $.noResults)}</Muted>}
        </div>
      </section>

      <section className={styles.actions}>
        <Button onClick={exportFile}>{t(($) => $.exportFile)}</Button>
        <label className={buttonClassName}>
          {t(($) => $.importFile)}
          <input
            type="file"
            accept="application/json,.json"
            className={visuallyHidden}
            onChange={importFile}
          />
        </label>
        <Button onClick={copyLink}>{t(($) => $.copyLink)}</Button>
        <Button tint="danger" onClick={clear}>
          {t(($) => $.clearInventory)}
        </Button>
      </section>
      <div aria-live="polite">
        {status && <Muted as="p">{status}</Muted>}
        {linkToCopy && (
          <TextInput
            readOnly
            value={linkToCopy}
            aria-label={t(($) => $.copyLink)}
            onFocus={(event) => event.target.select()}
          />
        )}
      </div>
    </Stack>
  );
}
