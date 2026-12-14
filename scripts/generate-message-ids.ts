import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const poPath = join(root, 'src/locales/en/messages.po');
const outPath = join(root, 'src/locales/message-id.ts');

const po = readFileSync(poPath, 'utf8');
const ids = [
  ...new Set(
    [...po.matchAll(/^msgid "(.*)"$/gm)]
      .map((match) => match[1].replaceAll('\\"', '"').replaceAll('\\\\', '\\'))
      .filter((id) => id.length > 0),
  ),
].sort();

const serialized = ids.map((id) => `  ${JSON.stringify(id)},`).join('\n');

writeFileSync(
  outPath,
  `// Generated from src/locales/en/messages.po. Do not edit.
export const MESSAGE_IDS = [
${serialized}
] as const;

export type MessageId = (typeof MESSAGE_IDS)[number];

const messageIdSet = new Set<string>(MESSAGE_IDS);

export function isMessageId(value: string): value is MessageId {
  return messageIdSet.has(value);
}
`,
);

console.log(`Wrote ${ids.length} message IDs to src/locales/message-id.ts`);
