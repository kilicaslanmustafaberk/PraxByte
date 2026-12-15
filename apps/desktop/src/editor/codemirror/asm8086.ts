import { foldService, type StreamParser } from "@codemirror/language";
import { Tag } from "@lezer/highlight";
import { ASM_NUMBER, ASM_WORD, classifyAsmWord } from "../asm8086";

/** 8086 sözcük sınıfları için özel vurgulama etiketleri. */
export const asmTags = {
  mnemonic: Tag.define(),
  register: Tag.define(),
  directive: Tag.define(),
  not8086: Tag.define(),
};

const TOKEN_NAME = {
  mnemonic: "mnemonic",
  register: "register",
  directive: "directive",
  not8086: "not8086",
  identifier: "variableName",
} as const;

export const asm8086Parser: StreamParser<null> = {
  name: "asm8086",
  token(stream) {
    if (stream.eatSpace()) return null;
    if (stream.match(/^;.*/)) return "comment";
    if (stream.match(/^'[^']*'?/) || stream.match(/^"[^"]*"?/)) return "string";
    const atLineStart = stream.string.slice(0, stream.start).trim() === "";
    if (atLineStart && stream.match(/^[A-Za-z_?@$][\w?@$]*:/))
      return "labelName";
    if (stream.match(ASM_NUMBER)) return "number";
    const word = stream.match(ASM_WORD);
    if (word && typeof word !== "boolean") {
      const kind = classifyAsmWord(word[0]);
      return kind in TOKEN_NAME
        ? TOKEN_NAME[kind as keyof typeof TOKEN_NAME]
        : null;
    }
    const ch = stream.next();
    return ch && /[,[\]+\-*:]/.test(ch) ? "operator" : null;
  },
  languageData: { commentTokens: { line: ";" } },
  tokenTable: {
    mnemonic: asmTags.mnemonic,
    register: asmTags.register,
    directive: asmTags.directive,
    not8086: asmTags.not8086,
  },
};

const indentOf = (text: string) => /^\s*/.exec(text)?.[0].length ?? 0;

/** Sözdizimi ağacı olmayan dil için girintiye dayalı katlama (Monaco'nun varsayılanına denk). */
export const indentFolding = foldService.of((state, lineStart, lineEnd) => {
  const first = state.doc.lineAt(lineStart);
  if (!first.text.trim()) return null;
  const base = indentOf(first.text);
  let last = first;
  for (let n = first.number + 1; n <= state.doc.lines; n++) {
    const line = state.doc.line(n);
    if (!line.text.trim()) continue;
    if (indentOf(line.text) <= base) break;
    last = line;
  }
  return last.number > first.number ? { from: lineEnd, to: last.to } : null;
});
