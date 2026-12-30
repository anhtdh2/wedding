import { createDefaultWeddingContent, DEFAULT_THEME_CODE, THEME_REGISTRY } from "@happywed/themes";
import { BuilderWorkspace } from "@/components/builder/BuilderWorkspace";

export default async function BuilderPage(props: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ theme?: string }>;
}) {
  const { id } = await props.params;
  const { theme } = await props.searchParams;

  const selectedThemeCode =
    theme && theme in THEME_REGISTRY ? theme : DEFAULT_THEME_CODE;

  const initialContent = createDefaultWeddingContent({
    groomName: "Tuấn Kiệt",
    brideName: "Minh Anh",
    astrologyBadge: "Sư Tử (Hỏa) × Song Ngư (Thủy)",
  });

  return (
    <BuilderWorkspace
      weddingId={id}
      initialThemeCode={selectedThemeCode}
      initialContent={initialContent}
    />
  );
}
