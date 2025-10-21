import { cn } from "~/lib/utils";
import mandala from "~/assets/mandala.png";
import butterfly from "~/assets/butterfly.png";
import forest from "~/assets/forest.png";
import flowers from "~/assets/flowers.png";
import {Button} from "~/components/ui/button";
import {Card, CardContent} from "~/components/ui/card";
import {useState} from "react";

interface Image {
  id: string;
  src: string;
  title: string;
  category: "kids" | "adults";
}

const IMAGES: Image[] = [
  { id: "1", src: butterfly, title: "Butterfly", category: "kids" },
  { id: "2", src: flowers, title: "Flower Garden", category: "kids" },
  { id: "3", src: mandala, title: "Mandala Design", category: "adults" },
  { id: "4", src: forest, title: "Fantasy Forest", category: "adults" },
];

interface ImageGallery {
  onSelectImage: (src: string) => void;
}

export const ImageGallery = ({ onSelectImage }: ImageGallery) => {
  const [selectedCategory, setSelectedCategory] = useState<"all" | "kids" | "adults">("all");

  const filteredImages =
    selectedCategory === "all"
      ? IMAGES
      : IMAGES.filter((img) => img.category === selectedCategory);

  return (
    <div className="space-y-6">
      <div className="flex gap-2 justify-center">
        <Button
          variant={selectedCategory === "all" ? "default" : "outline"}
          onClick={() => setSelectedCategory("all")}
          className="rounded-full"
        >
          All
        </Button>
        <Button
          variant={selectedCategory === "kids" ? "default" : "outline"}
          onClick={() => setSelectedCategory("kids")}
          className="rounded-full"
        >
          Kids
        </Button>
        <Button
          variant={selectedCategory === "adults" ? "default" : "outline"}
          onClick={() => setSelectedCategory("adults")}
          className="rounded-full"
        >
          Adults
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {filteredImages.map((image) => (
          <Card
            key={image.id}
            className={cn(
              "cursor-pointer smooth-transition hover:scale-105 hover:shadow-xl overflow-hidden"
            )}
            onClick={() => onSelectImage(image.src)}
          >
            <CardContent className="p-0">
              <img
                src={image.src}
                alt={image.title}
                className="w-full h-48 object-cover"
              />
              <div className="p-3 bg-card">
                <p className="text-sm font-medium text-center">{image.title}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};