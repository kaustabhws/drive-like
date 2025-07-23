"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Folder, MoreHorizontal, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { folderApi, type Folder as FolderType } from "@/lib/api";

interface FolderItemProps {
  folder: FolderType;
  onFolderUpdate: () => void;
}

export function FolderItem({ folder, onFolderUpdate }: FolderItemProps) {
  const router = useRouter();
  const [isRenaming, setIsRenaming] = useState(false);
  const [newName, setNewName] = useState(folder.name);
  const [loading, setLoading] = useState(false);

  const handleFolderClick = () => {
    router.push(`/drive/folder/${folder._id}`);
  };

  const handleRename = async () => {
    if (!newName.trim() || newName === folder.name) {
      setIsRenaming(false);
      return;
    }

    setLoading(true);
    try {
      await folderApi.renameFolder(folder._id, newName.trim());
      onFolderUpdate();
      setIsRenaming(false);
    } catch (error) {
      console.error("Failed to rename folder:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (
      !confirm(
        `Are you sure you want to delete "${folder.name}"? This will also delete all contents.`
      )
    ) {
      return;
    }

    setLoading(true);
    try {
      await folderApi.deleteFolder(folder._id);
      onFolderUpdate();
    } catch (error) {
      console.error("Failed to delete folder:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="group relative">
      {/* Square container */}
      <div className="aspect-square border rounded-lg hover:bg-gray-50 transition-colors overflow-hidden">
        {/* Folder icon area */}
        <div
          className="h-3/4 flex items-center justify-center cursor-pointer bg-blue-50 hover:bg-blue-100 transition-colors"
          onClick={handleFolderClick}
        >
          <Folder className="h-16 w-16 text-blue-500" />
        </div>

        {/* Folder name and actions area */}
        <div className="h-1/4 p-2 flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <h3
              className="text-sm font-medium text-gray-900 truncate cursor-pointer hover:text-blue-600"
              onClick={handleFolderClick}
              title={folder.name}
            >
              {folder.name}
            </h3>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="opacity-0 group-hover:opacity-100 h-6 w-6 p-0"
              >
                <MoreHorizontal className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setIsRenaming(true)}>
                <Edit className="h-4 w-4 mr-2" />
                Rename
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleDelete} className="text-red-600">
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Dialog open={isRenaming} onOpenChange={setIsRenaming}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename Folder</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="folder-name">Folder Name</Label>
              <Input
                id="folder-name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleRename()}
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setIsRenaming(false)}>
                Cancel
              </Button>
              <Button onClick={handleRename} disabled={loading}>
                {loading ? "Renaming..." : "Rename"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
