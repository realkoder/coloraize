import type {Route} from "./+types/home";
import { useState } from "react";
import { ColoringCanvas } from "~/components/coloring-canvas";
import { ColorPalette } from "~/components/color-palette";
import { ImageGallery } from "~/components/image-gallery";
import { ProjectsSidebar, type SavedProject } from "~/components/projects-sidebar";
import { Button } from "~/components/ui/button";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "~/components/ui/sidebar";
import { Palette, Image } from "lucide-react";
import { useProjectStorage } from "~/hooks/useProjectStorage";
import { toast } from "sonner";
import mandala from "~/assets/mandala.png";

export function meta({}: Route.MetaArgs) {
  return [
    {title: "New React Router App"},
    {name: "description", content: "Welcome to React Router!"},
  ];
}

export default function Home() {
  const [selectedColor, setSelectedColor] = useState("#FF6B6B");
  const [selectedImage, setSelectedImage] = useState(mandala);
  const [showGallery, setShowGallery] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string>();
  const [loadedProjectData, setLoadedProjectData] = useState<string>();

  const {projects, saveProject, deleteProject, getProject} = useProjectStorage();

  const handleImageSelect = (src: string) => {
    setSelectedImage(src);
    setShowGallery(false);
    setSelectedProjectId(undefined);
    setLoadedProjectData(undefined);
  };

  const handleSaveProject = (dataUrl: string) => {
    const projectName = `Artwork ${new Date().toLocaleString()}`;
    const id = saveProject(projectName, dataUrl);
    setSelectedProjectId(id);
  };

  const handleSelectProject = (project: SavedProject) => {
    setLoadedProjectData(project.thumbnail);
    setSelectedProjectId(project.id);
    setShowGallery(false);
    toast.success(`Loaded: ${project.name}`);
  };

  const handleDeleteProject = (id: string) => {
    deleteProject(id);
    if (selectedProjectId === id) {
      setSelectedProjectId(undefined);
      setLoadedProjectData(undefined);
    }
    toast.success("Project deleted");
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <ProjectsSidebar
          projects={projects}
          onSelectProject={handleSelectProject}
          onDeleteProject={handleDeleteProject}
          selectedProjectId={selectedProjectId}
        />

        <SidebarInset className="flex flex-col">
          <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
            <div className="container mx-auto px-4 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <SidebarTrigger/>
                  <div
                    className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center">
                    <Palette className="w-6 h-6 text-primary-foreground"/>
                  </div>
                  <div>
                    <h1
                      className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                      Colorful Canvas
                    </h1>
                    <p className="text-xs text-muted-foreground">Relax & Create</p>
                  </div>
                </div>

                <Button
                  onClick={() => setShowGallery(!showGallery)}
                  variant={showGallery ? "default" : "outline"}
                  className="gap-2"
                >
                  <Image className="w-4 h-4"/>
                  {showGallery ? "Hide Gallery" : "Choose Image"}
                </Button>
              </div>
            </div>
          </header>

          <main className="container mx-auto px-4 py-8">
            {showGallery ? (
              <div className="animate-fade-in">
                <h2 className="text-3xl font-bold text-center mb-8">
                  Choose Your Design
                </h2>
                <ImageGallery onSelectImage={handleImageSelect}/>
              </div>
            ) : (
              <div className="space-y-8 animate-fade-in">
                <div className="text-center space-y-2">
                  <h2 className="text-2xl font-semibold">Start Coloring!</h2>
                  <p className="text-muted-foreground">
                    Pick a color and draw or click to save your progress
                  </p>
                </div>

                <div className="flex flex-col lg:flex-row gap-8 items-start justify-center">
                  <div className="w-full lg:w-auto flex-1 flex justify-center">
                    <ColoringCanvas
                      imageSrc={selectedImage}
                      selectedColor={selectedColor}
                      onSave={handleSaveProject}
                      initialState={loadedProjectData}
                    />
                  </div>

                  <div className="w-full lg:w-auto lg:max-w-xs">
                    <div className="sticky top-24">
                      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <Palette className="w-5 h-5 text-primary"/>
                        Color Palette
                      </h3>
                      <ColorPalette
                        selectedColor={selectedColor}
                        onColorSelect={setSelectedColor}
                      />
                      <div className="mt-4 p-4 bg-muted/50 rounded-xl">
                        <p className="text-sm text-muted-foreground">
                          💡 <strong>Tip:</strong> Draw with your mouse or click the Save button to keep your work!
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </main>

          <footer className="border-t mt-16 py-6">
            <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
              <p>Made with 💜 for relaxation and creativity</p>
            </div>
          </footer>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};
