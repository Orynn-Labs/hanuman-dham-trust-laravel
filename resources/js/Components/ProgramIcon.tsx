import {
  BookOpen,
  Flame,
  HeartHandshake,
  Sparkles,
  Stethoscope,
  UtensilsCrossed,
} from "lucide-react";
import type { ProgramItem } from "@/data/programs";

interface ProgramIconProps {
  name: ProgramItem["iconName"];
  className?: string;
}

export function ProgramIcon({
  name,
  className = "w-6 h-6 text-primary",
}: ProgramIconProps) {
  switch (name) {
    case "flame":
      return <Flame className={className} aria-hidden="true" />;
    case "utensils":
      return <UtensilsCrossed className={className} aria-hidden="true" />;
    case "heart":
      return <HeartHandshake className={className} aria-hidden="true" />;
    case "book":
      return <BookOpen className={className} aria-hidden="true" />;
    case "stethoscope":
      return <Stethoscope className={className} aria-hidden="true" />;
    case "sparkles":
      return <Sparkles className={className} aria-hidden="true" />;
  }
}
