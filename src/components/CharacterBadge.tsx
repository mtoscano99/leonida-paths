import { useTranslations } from "next-intl";
import type { Character } from "@/lib/data/types";

const styles: Record<Character, string> = {
  jason: "border-neon-cyan text-neon-cyan",
  lucia: "border-neon-pink text-neon-pink",
  both: "border-sunset-orange text-sunset-orange"
};

export default function CharacterBadge({ character }: { character: Character }) {
  const t = useTranslations("common");
  return (
    <span className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-hud uppercase tracking-wider ${styles[character]}`}>
      {t(`characters.${character}`)}
    </span>
  );
}
