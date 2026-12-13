import {
  Boxes,
  CircuitBoard,
  Cpu,
  HardDrive,
  Laptop,
  type LucideIcon,
  MemoryStick,
  Monitor,
  Mouse,
  PcCase,
} from "lucide-react";

// First keyword found in the category slug wins; anything unknown gets the generic box.
const icons: Array<[string, LucideIcon]> = [
  ["processor", Cpu],
  ["cpu", Cpu],
  ["motherboard", CircuitBoard],
  ["ram", MemoryStick],
  ["memory", MemoryStick],
  ["storage", HardDrive],
  ["ssd", HardDrive],
  ["laptop", Laptop],
  ["monitor", Monitor],
  ["desktop", PcCase],
  ["accessor", Mouse],
  ["component", Cpu],
];

export function categoryIcon(slug: string): LucideIcon {
  return icons.find(([keyword]) => slug.includes(keyword))?.[1] ?? Boxes;
}
