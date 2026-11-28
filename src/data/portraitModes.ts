import headphones from "../assets/portrait-props/headphones.png";
import laptop from "../assets/portrait-props/laptop.png";
import cigarette from "../assets/portrait-props/cigarette.png";
import alcohol from "../assets/portrait-props/alcohol.png";
import sleep from "../assets/portrait-props/sleep.png";
import base from "../assets/portrait-props/base.svg";

export const portraitModes = [
  { id: "headphones", name: "Headphones", icon: headphones, size: 86 },
  { id: "laptop", name: "Laptop", icon: laptop, size: 84 },
  { id: "cigarette", name: "Cigarette", icon: cigarette, size: 87 },
  { id: "alcohol", name: "Alcohol", icon: alcohol, size: 83 },
  { id: "sleep", name: "Sleep", icon: sleep, size: 88 },
  { id: "base", name: "Base portrait", icon: base, size: 76 },
] as const;

export type PortraitMode = typeof portraitModes[number]["id"];

const variants = import.meta.glob<string>([
  "../assets/portraits/variants/*/*.webp",
  "!../assets/portraits/variants/animesh-datta-jaiswal/*.webp",
], {
  eager: true, import: "default", query: "?url",
});

export function getPortraitVariant(memberId: string, mode: PortraitMode) {
  if (mode !== "base") return variants[`../assets/portraits/variants/${memberId}/${mode}.webp`];
}
