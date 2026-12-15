import {
  Bot, Boxes, Brain, Code2, Database, LibraryBig, LineChart, MessageSquareText, Mic, Network,
  PenLine, Rocket, Sparkles, Workflow, Wrench, Folder, type LucideIcon,
} from "lucide-react";

const icons: Record<string, LucideIcon> = {
  Bot, Boxes, Brain, Code2, Database, LibraryBig, LineChart, MessageSquareText, Mic, Network,
  PenLine, Rocket, Sparkles, Workflow, Wrench,
};

export const getIcon = (name: string): LucideIcon => icons[name] ?? Folder;
