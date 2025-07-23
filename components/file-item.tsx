"use client";

import { useState } from "react";
import {
  ImageIcon,
  MoreHorizontal,
  Edit,
  Trash2,
  ExternalLink,
  Download,
  Eye,
} from "lucide-react";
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
import { fileApi, type File as FileType } from "@/lib/api";
import Image from "next/image";

interface FileItemProps {
  file: FileType;
  onFileUpdate: () => void;
}

export function FileItem({ file, onFileUpdate }: FileItemProps) {
  const [isRenaming, setIsRenaming] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [newName, setNewName] = useState(file.name);
  const [loading, setLoading] = useState(false);
  const [imageError, setImageError] = useState(false);

  const handleRename = async () => {
    if (!newName.trim() || newName === file.name) {
      setIsRenaming(false);
      return;
    }

    setLoading(true);
    try {
      await fileApi.renameFile(file._id, newName.trim());
      onFileUpdate();
      setIsRenaming(false);
    } catch (error) {
      console.error("Failed to rename file:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete "${file.name}"?`)) {
      return;
    }

    setLoading(true);
    try {
      await fileApi.deleteFile(file._id);
      onFileUpdate();
    } catch (error) {
      console.error("Failed to delete file:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    try {
      const response = await fetch(file.url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Failed to download file:", error);
    }
  };

  return (
    <div className="group relative">
      {/* Square container */}
      <div className="aspect-square border rounded-lg hover:bg-gray-50 transition-colors overflow-hidden">
        {/* Image preview area */}
        <div
          className="h-3/4 flex items-center justify-center cursor-pointer bg-gray-50 overflow-hidden"
          onClick={() => setIsPreviewOpen(true)}
        >
          {!imageError ? (
            <Image
              height={150}
              width={150}
              src={file.url || "/placeholder.svg"}
              alt={file.name}
              className="w-full h-full object-cover hover:scale-105 transition-transform"
              onError={() => setImageError(true)}
            />
          ) : (
            <ImageIcon className="h-16 w-16 text-gray-400" />
          )}
        </div>

        {/* File name and actions area */}
        <div className="h-1/4 p-2 flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <h3
              className="text-sm font-medium text-gray-900 truncate cursor-pointer hover:text-blue-600"
              onClick={() => setIsPreviewOpen(true)}
              title={file.name}
            >
              {file.name}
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
              <DropdownMenuItem onClick={() => setIsPreviewOpen(true)}>
                <Eye className="h-4 w-4 mr-2" />
                Preview
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleDownload}>
                <Download className="h-4 w-4 mr-2" />
                Download
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => window.open(file.url, "_blank")}>
                <ExternalLink className="h-4 w-4 mr-2" />
                Open in New Tab
              </DropdownMenuItem>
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

      {/* Image Preview Modal */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-[95vw] max-h-[95vh] w-full h-full p-0 sm:max-w-4xl sm:h-auto">
          <DialogHeader className="p-4 sm:p-6 pb-2 border-b">
            <DialogTitle
              className="truncate text-sm sm:text-base text-ellipsis"
              title={file.name}
            >
              {file.name}
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col h-full">
            {/* Image Container */}
            <div className="flex-1 p-4 sm:p-6 overflow-hidden">
              <div className="relative bg-gray-100 rounded-lg overflow-hidden h-full min-h-[300px] sm:min-h-[400px] flex items-center justify-center">
                <Image
                  height={600}
                  width={600}
                  src={file.url || "/placeholder.svg"}
                  alt={file.name}
                  className="max-w-full max-h-full w-auto h-auto object-contain"
                  style={{ maxHeight: "calc(95vh - 200px)" }}
                />
              </div>
            </div>

            {/* Action Bar */}
            <div className="border-t p-4 sm:p-6 bg-white">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="text-sm text-gray-500 order-2 sm:order-1">
                  {new Date(file.createdAt).toLocaleDateString()}
                </div>
                <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto order-1 sm:order-2">
                  <Button
                    variant="outline"
                    onClick={handleDownload}
                    className="w-full sm:w-auto bg-transparent"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => window.open(file.url, "_blank")}
                    className="w-full sm:w-auto"
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Open Original
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Rename Dialog */}
      <Dialog open={isRenaming} onOpenChange={setIsRenaming}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename File</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="file-name">File Name</Label>
              <Input
                id="file-name"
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
