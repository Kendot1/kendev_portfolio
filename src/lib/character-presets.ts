export type CharacterConfig = {
  id: string; // outfit archetype: 'cyber', 'retro', 'casual', 'wizard', 'ninja', 'bot'
  name: string;
  hair: string;
  headwear: string;
  hairColor: string;
  skinColor: string;
  outfitColor: string;
  accentColor: string;
  detailColor: string;
  accessory: string;
};

export const CHARACTER_OUTFITS: CharacterConfig[] = [
  {
    id: "cyber",
    name: "Cyber Netrunner",
    hair: "spiky",
    headwear: "visor",
    hairColor: "#172126",
    skinColor: "#f3cbb2",
    outfitColor: "#167c70",
    accentColor: "#45c7b6",
    detailColor: "#97cdbf",
    accessory: "cyber-visor",
  },
  {
    id: "retro",
    name: "Arcade Retro",
    hair: "curly",
    headwear: "headphones",
    hairColor: "#8b4513",
    skinColor: "#ffd6ba",
    outfitColor: "#e67e22",
    accentColor: "#f39c12",
    detailColor: "#f1c40f",
    accessory: "headphones",
  },
  {
    id: "casual",
    name: "Dev Hoodie",
    hair: "messy",
    headwear: "cap",
    hairColor: "#2c3e50",
    skinColor: "#e0ac69",
    outfitColor: "#34495e",
    accentColor: "#5dade2",
    detailColor: "#ecf0f1",
    accessory: "backward-cap",
  },
  {
    id: "wizard",
    name: "Pixel Mage",
    hair: "long",
    headwear: "wizard-hat",
    hairColor: "#9b59b6",
    skinColor: "#f5d0b5",
    outfitColor: "#5b2c6f",
    accentColor: "#af7ac5",
    detailColor: "#f4d03f",
    accessory: "gem-pendant",
  },
  {
    id: "ninja",
    name: "Shadow Runner",
    hair: "ninja-band",
    headwear: "headband",
    hairColor: "#1a1a1a",
    skinColor: "#f1c27d",
    outfitColor: "#212121",
    accentColor: "#e74c3c",
    detailColor: "#ffffff",
    accessory: "flowing-band",
  },
  {
    id: "bot",
    name: "Tiny Automaton",
    hair: "antenna",
    headwear: "chassis",
    hairColor: "#7f8c8d",
    skinColor: "#bdc3c7",
    outfitColor: "#2980b9",
    accentColor: "#00e5ff",
    detailColor: "#f39c12",
    accessory: "blinking-light",
  },
];

export function getOutfitById(id: string): CharacterConfig {
  return CHARACTER_OUTFITS.find((o) => o.id === id) || CHARACTER_OUTFITS[0];
}

// Stable deterministic index from browserId
export function getStableOutfitId(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  const index = Math.abs(hash) % CHARACTER_OUTFITS.length;
  return CHARACTER_OUTFITS[index].id;
}
