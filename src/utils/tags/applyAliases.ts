import { TagAlias } from "@/models/TagAlias";

/**
 * Находит алиас по тегу.
 * 
 * @param tag тег.
 * @param aliases обьект алиасов.
 * @returns возрвщает найденый алиас.
 */
export function resolveTagAlias(tag: string, aliases: TagAlias[]): string {
  return aliases.find(item => item.tags.includes(tag))?.alias ?? tag
}


/**
 * 
 * @param tags 
 * @param aliases 
 * @returns 
 */
export function applyAliases(tags: string[], aliases: TagAlias[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];

  for (const tag of tags) {
    const resolved = resolveTagAlias(tag, aliases);
    if (!seen.has(resolved)) {
      seen.add(resolved);
      out.push(resolved);
    }
  }

  return out;
}

