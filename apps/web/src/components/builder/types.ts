import type { WeddingStatus } from "@happywed/database";
import type { WeddingContent } from "@happywed/themes";
import type { ThemeColorTag, ThemeFamily } from "@happywed/themes/registry";
import type { ThemeDefaults } from "@/lib/theme-defaults";

export interface BuilderTheme {
  id: string;
  code: string;
  name: string;
  tier: string;
  family: ThemeFamily;
  colorTag: ThemeColorTag;
  blurb: string;
  /** The wedding song this theme comes with. */
  songUrl: string;
  styleTags: string[];
  defaults: ThemeDefaults;
}

export interface BuilderWedding {
  id: string;
  slug: string;
  status: WeddingStatus;
  packageTier: string;
}

/** Fields stored next to the content. An empty text means "use the default". */
export interface WeddingSettings {
  ogTitle: string;
  ogDescription: string;
  ogImage: string | null;
  moderateWishes: boolean;
}

export type UpdateContent = (update: (previous: WeddingContent) => WeddingContent) => void;
export type UpdateSettings = (patch: Partial<WeddingSettings>) => void;

export interface ContentPanelProps {
  content: WeddingContent;
  onChange: UpdateContent;
}
