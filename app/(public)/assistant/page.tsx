// No deferral needed: this route is the only importer of AssistantPanel;
// PublicChrome renders only a Link to /assistant, so no public shell loads it eagerly.
import AssistantPanel from "@/features/assistant/AssistantPanel"


export default function AssistantPage() {
  return <AssistantPanel />
}
