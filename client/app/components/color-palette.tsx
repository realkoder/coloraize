import { Pipette } from "lucide-react";
import {cn} from "~/lib/utils";

interface ColorPaletteProps {
  selectedColor: string;
  onColorSelect: (color: string) => void;
}

const COLORS = [
  "#FF6B6B", // Red
  "#FFA500", // Orange
  "#FFD93D", // Yellow
  "#6BCB77", // Green
  "#4D96FF", // Blue
  "#9D4EDD", // Purple
  "#E91E63", // Pink
  "#795548", // Brown
  "#000000", // Black
  "#FFFFFF", // White
  "#FF8C94", // Light Red
  "#FFC49C", // Peach
  "#C7EFCF", // Light Green
  "#A8E6CF", // Mint
  "#B4D4FF", // Light Blue
  "#DDA0DD", // Plum
];

export const ColorPalette = ({ selectedColor, onColorSelect }: ColorPaletteProps) => {
  return (
    <div className="grid grid-cols-8 gap-2 p-4 bg-card rounded-xl border shadow-sm">
      {COLORS.map((color) => (
        <button
          key={color}
          onClick={() => onColorSelect(color)}
          className={cn(
            "w-10 h-10 rounded-lg smooth-transition cursor-pointer",
            "hover:scale-110 hover:shadow-lg",
            "border-2",
            selectedColor === color ? "border-primary ring-4 ring-primary/20 scale-105" : "border-border"
          )}
          style={{ backgroundColor: color }}
          aria-label={`Select ${color} color`}
        />
      ))}

      <label
        className={cn(
          "w-10 h-10 rounded-lg smooth-transition cursor-pointer relative overflow-hidden",
          "hover:scale-110 hover:shadow-lg",
          "border-2 border-border",
          "flex items-center justify-center bg-gradient-to-br from-red-500 via-yellow-500 via-green-500 via-blue-500 to-purple-500"
        )}
      >
        <Pipette className="w-5 h-5 text-white drop-shadow-md relative z-10" />
        <input
          type="color"
          value={selectedColor}
          onChange={(e) => onColorSelect(e.target.value)}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          aria-label="Custom color picker"
        />
      </label>
    </div>
  );
};