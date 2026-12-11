import PublicChrome from "@/features/public/ui/PublicChrome"
import AssistantPanel from "@/features/assistant/AssistantPanel"

export default function AssistantPage() {
  return <PublicChrome active="assistant" role={null}><AssistantPanel /></PublicChrome>
}
