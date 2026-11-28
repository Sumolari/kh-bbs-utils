import { ABILITY_MAX_LEVEL } from "@/data/ability-levels";
import { CommandId, type SkillId } from "@/data/types";

export function maxCount(command: CommandId): number {
  return (
    (ABILITY_MAX_LEVEL as Partial<Record<CommandId, number>>)[command] ??
    Number.POSITIVE_INFINITY
  );
}

const COMMAND_IDS = new Map<string, CommandId>(
  Object.values(CommandId).map((id) => [id, id]),
);

/** The ability command that gives a skill: each skill is also an ability command with the same id. */
export function abilityCommand(skill: SkillId): CommandId {
  const command = COMMAND_IDS.get(skill);
  if (!command) throw new Error(`No ability command for skill ${skill}`);
  return command;
}
