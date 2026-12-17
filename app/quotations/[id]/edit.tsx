import { useLocalSearchParams } from "expo-router";
import { QuoteEditorScreen } from "@/features/quote-editor/QuoteEditorScreen";

export default function EditQuotation() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <QuoteEditorScreen editId={id} />;
}
