import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarHeader, useSidebar } from "~/components/ui/sidebar";
import { Trash2, Image as ImageIcon } from "lucide-react";
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";

export interface SavedProject {
  id: string;
  name: string;
  thumbnail: string;
  timestamp: number;
}

interface ProjectsSidebarProps {
  projects: SavedProject[];
  onSelectProject: (project: SavedProject) => void;
  onDeleteProject: (id: string) => void;
  selectedProjectId?: string;
}

export function ProjectsSidebar({ projects, onSelectProject, onDeleteProject, selectedProjectId }: ProjectsSidebarProps) {
  const { open } = useSidebar();

  return (
    <Sidebar collapsible="offcanvas">
      <SidebarHeader className="border-b">
        <h2 className={cn("text-lg font-semibold", !open && "sr-only")}>
          My Projects
        </h2>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Saved Artworks</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {projects.length === 0 ? (
                <div className={cn("p-4 text-center text-sm text-muted-foreground", !open && "hidden")}>
                  No saved projects yet. Start coloring and save your work!
                </div>
              ) : (
                projects.map((project) => (
                  <SidebarMenuItem key={project.id}>
                    <div className="flex items-center gap-2 group/item">
                      <SidebarMenuButton
                        onClick={() => onSelectProject(project)}
                        isActive={selectedProjectId === project.id}
                        className="flex-1"
                      >
                        {open ? (
                          <>
                            <div className="w-8 h-8 rounded overflow-hidden border border-border flex-shrink-0">
                              <img
                                src={project.thumbnail}
                                alt={project.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <span className="truncate">{project.name}</span>
                          </>
                        ) : (
                          <ImageIcon className="w-4 h-4" />
                        )}
                      </SidebarMenuButton>
                      {open && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 opacity-0 group-hover/item:opacity-100 transition-opacity"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteProject(project.id);
                          }}
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      )}
                    </div>
                  </SidebarMenuItem>
                ))
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}