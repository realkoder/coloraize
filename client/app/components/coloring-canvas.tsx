import {useEffect, useRef, useState} from "react";
import {Button} from "~/components/ui/button";
import {Slider} from "~/components/ui/slider";
import {Download, RotateCcw, Trash2, Paintbrush, Save} from "lucide-react";
import {toast} from "sonner";
import {cn} from "~/lib/utils";

interface ColoringCanvasProps {
  imageSrc: string;
  selectedColor: string;
  onSave?: (dataUrl: string) => void;
  initialState?: string;
}

export const ColoringCanvas = ({imageSrc, selectedColor, onSave, initialState}: ColoringCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [ctx, setCtx] = useState<CanvasRenderingContext2D | null>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [history, setHistory] = useState<ImageData[]>([]);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [lastPos, setLastPos] = useState<{ x: number; y: number } | null>(null);
  const [brushWidth, setBrushWidth] = useState(10);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("2d", {willReadFrequently: true});
    setCtx(context);

    // Load image
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const maxSize = Math.min(window.innerWidth * 0.6, 800);
      const scale = Math.min(maxSize / img.width, maxSize / img.height);

      canvas.width = img.width * scale;
      canvas.height = img.height * scale;

      if (initialState && context) {
        // Load saved state
        const savedImg = new Image();
        savedImg.onload = () => {
          context.drawImage(savedImg, 0, 0, canvas.width, canvas.height);
          setHistory([context.getImageData(0, 0, canvas.width, canvas.height)]);
          setImageLoaded(true);
        };
        savedImg.src = initialState;
      } else {
        // Draw fresh image
        context?.drawImage(img, 0, 0, canvas.width, canvas.height);
        if (context) {
          setHistory([context.getImageData(0, 0, canvas.width, canvas.height)]);
        }
        setImageLoaded(true);
      }

      imageRef.current = img;
    };
    img.src = imageSrc;
  }, [imageSrc]);

  const getPixelColor = (x: number, y: number): [number, number, number, number] => {
    if (!ctx || !canvasRef.current) return [0, 0, 0, 0];
    const imageData = ctx.getImageData(x, y, 1, 1);
    return [imageData.data[0], imageData.data[1], imageData.data[2], imageData.data[3]];
  };

  const hexToRgb = (hex: string): [number, number, number] => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? [parseInt(result[1], 16), parseInt(result[2], 16), parseInt(result[3], 16)]
      : [0, 0, 0];
  };

  const floodFill = (startX: number, startY: number, targetColor: [number, number, number, number], fillColor: [number, number, number]) => {
    if (!ctx || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imageData.data;
    const stack: [number, number][] = [[startX, startY]];
    const visited = new Set<string>();

    // Check if colors match
    const colorMatch = (x: number, y: number): boolean => {
      const idx = (y * canvas.width + x) * 4;
      return (
        pixels[idx] === targetColor[0] &&
        pixels[idx + 1] === targetColor[1] &&
        pixels[idx + 2] === targetColor[2] &&
        pixels[idx + 3] === targetColor[3]
      );
    };

    // Don't fill if clicking on same color
    if (
      targetColor[0] === fillColor[0] &&
      targetColor[1] === fillColor[1] &&
      targetColor[2] === fillColor[2]
    ) {
      return;
    }

    while (stack.length > 0) {
      const [x, y] = stack.pop()!;
      const key = `${x},${y}`;

      if (visited.has(key) || x < 0 || y < 0 || x >= canvas.width || y >= canvas.height) {
        continue;
      }

      if (!colorMatch(x, y)) {
        continue;
      }

      visited.add(key);

      const idx = (y * canvas.width + x) * 4;
      pixels[idx] = fillColor[0];
      pixels[idx + 1] = fillColor[1];
      pixels[idx + 2] = fillColor[2];
      pixels[idx + 3] = 255;

      stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }

    ctx.putImageData(imageData, 0, 0);

    // Save to history
    setHistory(prev => [...prev, ctx.getImageData(0, 0, canvas.width, canvas.height)]);
  };

  const getCanvasCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return null;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) * (canvasRef.current.width / rect.width));
    const y = Math.floor((e.clientY - rect.top) * (canvasRef.current.height / rect.height));
    return {x, y};
  };

  const drawBrush = (x: number, y: number) => {
    if (!ctx || !canvasRef.current) return;

    const rgb = hexToRgb(selectedColor);
    ctx.fillStyle = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
    ctx.beginPath();
    ctx.arc(x, y, brushWidth / 2, 0, Math.PI * 2);
    ctx.fill();

    // Draw line from last position if exists
    if (lastPos) {
      ctx.strokeStyle = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
      ctx.lineWidth = brushWidth;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(lastPos.x, lastPos.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current || !ctx) return;

    const coords = getCanvasCoords(e);
    if (!coords) return;

    setIsDrawing(true);
    setLastPos(coords);

    // Save state before drawing
    if (ctx && canvasRef.current) {
      setHistory(prev => [...prev, ctx.getImageData(0, 0, canvasRef.current!.width, canvasRef.current!.height)]);
    }

    drawBrush(coords.x, coords.y);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;

    const coords = getCanvasCoords(e);
    if (!coords) return;

    drawBrush(coords.x, coords.y);
    setLastPos(coords);
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
    setLastPos(null);
  };

  const handleUndo = () => {
    if (history.length <= 1 || !ctx || !canvasRef.current) {
      toast.error("Nothing to undo");
      return;
    }

    const newHistory = history.slice(0, -1);
    const previousState = newHistory[newHistory.length - 1];
    ctx.putImageData(previousState, 0, 0);
    setHistory(newHistory);
    toast.success("Undo successful");
  };

  const handleClear = () => {
    if (!ctx || !canvasRef.current || !imageRef.current) return;

    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    ctx.drawImage(imageRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);

    setHistory([ctx.getImageData(0, 0, canvasRef.current.width, canvasRef.current.height)]);
    toast.success("Canvas cleared");
  };

  const handleSave = () => {
    if (!canvasRef.current) return;

    const dataUrl = canvasRef.current.toDataURL();
    onSave?.(dataUrl);
    toast.success("Project saved!");
  };

  const handleDownload = () => {
    if (!canvasRef.current) return;

    const link = document.createElement("a");
    link.download = `colored-artwork-${Date.now()}.png`;
    link.href = canvasRef.current.toDataURL();
    link.click();
    toast.success("Downloaded your artwork!");
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap gap-2 items-center justify-center">
        <Button
          onClick={handleUndo}
          variant="outline"
          size="sm"
          disabled={history.length <= 1}
          className="gap-2"
        >
          <RotateCcw className="w-4 h-4"/>
          Undo
        </Button>
        <Button
          onClick={handleClear}
          variant="outline"
          size="sm"
          className="gap-2"
        >
          <Trash2 className="w-4 h-4"/>
          Clear
        </Button>
        <Button
          onClick={handleSave}
          variant="default"
          size="sm"
          className="gap-2"
        >
          <Save className="w-4 h-4"/>
          Save
        </Button>
        <Button
          onClick={handleDownload}
          variant="outline"
          size="sm"
          className="gap-2"
        >
          <Download className="w-4 h-4"/>
          Download
        </Button>

        <div className="flex items-center gap-2 px-3 py-1.5 bg-muted rounded-lg">
          <Paintbrush className="w-4 h-4 text-muted-foreground"/>
          <Slider
            value={[brushWidth]}
            onValueChange={(value) => setBrushWidth(value[0])}
            min={2}
            max={50}
            step={1}
            className="w-24"
          />
          <span className="text-xs text-muted-foreground min-w-[2rem]">{brushWidth}px</span>
        </div>
      </div>

      <div
        ref={containerRef}
        className="rounded-xl overflow-hidden shadow-2xl border-4 border-border bg-canvas-bg"
      >
        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className={cn(
            "cursor-crosshair",
            !imageLoaded && "opacity-50"
          )}
          style={{maxWidth: "100%", height: "auto"}}
        />
      </div>
    </div>
  );
};
