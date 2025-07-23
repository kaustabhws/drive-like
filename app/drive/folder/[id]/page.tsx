"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { ProtectedRoute } from "@/components/protected-route";
import { FolderItem } from "@/components/folder-item";
import { FileItem } from "@/components/file-item";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  ArrowLeft,
  FolderPlus,
  Upload,
  Home,
  ChevronRight,
} from "lucide-react";
import { folderApi, fileApi, type Folder, type File } from "@/lib/api";
import { UploadDialog } from "@/components/upload-dialog";

export default function FolderPage() {
  const params = useParams();
  const router = useRouter();
  const folderId = params.id as string;

  const [folders, setFolders] = useState<Folder[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [currentFolder, setCurrentFolder] = useState<Folder | null>(null);
  const [loading, setLoading] = useState(true);
  const [newFolderName, setNewFolderName] = useState("");
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [showUpload, setShowUpload] = useState(false);

  const loadContent = useCallback(async () => {
    setLoading(true);
    try {
      const [foldersData, filesData, folderData] = await Promise.all([
        folderApi.getFolders(folderId),
        fileApi.getFiles(folderId),
        folderApi.getFolderById(folderId).catch(() => null),
      ]);

      setFolders(foldersData);
      setFiles(filesData);

      // Set current folder with actual data or fallback
      if (folderData) {
        setCurrentFolder(folderData);
      } else {
        setCurrentFolder({
          _id: folderId,
          name: "Folder",
          parent: null,
          owner: "",
          createdAt: "",
        });
      }
    } catch (error) {
      console.error("Failed to load content:", error);
    } finally {
      setLoading(false);
    }
  }, [folderId]);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return;

    try {
      const newFolder = await folderApi.createFolder(
        newFolderName.trim(),
        folderId
      );
      setFolders((prev) => [...prev, newFolder]);
      setNewFolderName("");
      setShowNewFolder(false);
    } catch (error) {
      console.error("Failed to create folder:", error);
    }
  };

  const handleUploadComplete = useCallback(async () => {
    try {
      const filesData = await fileApi.getFiles(folderId);
      setFiles(filesData);
    } catch (error) {
      console.error("Failed to reload files:", error);
    }
  }, [folderId]);

  const handleBack = () => {
    router.back();
  };

  const handleGoHome = () => {
    router.push("/drive");
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading folder...</p>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {/* Mobile Header */}
        <div className="flex flex-col space-y-4 mb-6 sm:hidden">
          {/* Mobile Breadcrumbs */}
          <div className="flex items-center space-x-2 text-sm">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleGoHome}
              className="p-1 h-8"
            >
              <Home className="h-4 w-4" />
            </Button>
            <ChevronRight className="h-3 w-3 text-gray-400" />
            <span
              className="text-gray-600 truncate font-medium"
              title={currentFolder?.name}
            >
              {currentFolder?.name || "Folder"}
            </span>
          </div>

          {/* Mobile Title */}
          <div className="flex items-center justify-between">
            <h1
              className="text-2xl font-bold text-gray-900 truncate"
              title={currentFolder?.name}
            >
              {currentFolder?.name || "Folder"}
            </h1>
            <Button variant="ghost" size="sm" onClick={handleBack}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </div>

          {/* Mobile Action Buttons */}
          <div className="flex space-x-2">
            <Dialog open={showNewFolder} onOpenChange={setShowNewFolder}>
              <DialogTrigger asChild>
                <Button size="sm" className="flex-1">
                  <FolderPlus className="h-4 w-4 mr-2" />
                  New Folder
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Folder</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="folder-name">Folder Name</Label>
                    <Input
                      id="folder-name"
                      value={newFolderName}
                      onChange={(e) => setNewFolderName(e.target.value)}
                      onKeyDown={(e) =>
                        e.key === "Enter" && handleCreateFolder()
                      }
                      placeholder="Enter folder name"
                    />
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button
                      variant="outline"
                      onClick={() => setShowNewFolder(false)}
                    >
                      Cancel
                    </Button>
                    <Button onClick={handleCreateFolder}>Create</Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            <UploadDialog
              open={showUpload}
              onOpenChange={setShowUpload}
              parentId={folderId}
              onUploadComplete={handleUploadComplete}
            />

            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowUpload(true)}
              className="flex-1"
            >
              <Upload className="h-4 w-4 mr-2" />
              Upload
            </Button>
          </div>
        </div>

        {/* Desktop Header */}
        <div className="hidden sm:flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            {/* Desktop Breadcrumbs */}
            <div className="flex items-center space-x-2 text-sm">
              <Button
                variant="ghost"
                onClick={handleGoHome}
                className="text-blue-600 hover:text-blue-800"
              >
                <Home className="h-4 w-4 mr-2" />
                My Drive
              </Button>
              <ChevronRight className="h-4 w-4 text-gray-400" />
              <span
                className="text-gray-600 font-medium"
                title={currentFolder?.name}
              >
                {currentFolder?.name || "Folder"}
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={handleBack}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>

            <div className="flex space-x-2">
              <Dialog open={showNewFolder} onOpenChange={setShowNewFolder}>
                <DialogTrigger asChild>
                  <Button>
                    <FolderPlus className="h-4 w-4 mr-2" />
                    New Folder
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Folder</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="folder-name">Folder Name</Label>
                      <Input
                        id="folder-name"
                        value={newFolderName}
                        onChange={(e) => setNewFolderName(e.target.value)}
                        onKeyDown={(e) =>
                          e.key === "Enter" && handleCreateFolder()
                        }
                        placeholder="Enter folder name"
                      />
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button
                        variant="outline"
                        onClick={() => setShowNewFolder(false)}
                      >
                        Cancel
                      </Button>
                      <Button onClick={handleCreateFolder}>Create</Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              <UploadDialog
                open={showUpload}
                onOpenChange={setShowUpload}
                parentId={folderId}
                onUploadComplete={handleUploadComplete}
              />

              <Button variant="outline" onClick={() => setShowUpload(true)}>
                <Upload className="h-4 w-4 mr-2" />
                Upload Image
              </Button>
            </div>
          </div>
        </div>

        {/* Content Grid */}
        {folders.length === 0 && files.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">This folder is empty</p>
            <p className="text-gray-400 mt-2">
              Create a folder or upload a file to get started
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
            {folders.map((folder) => (
              <FolderItem
                key={folder._id}
                folder={folder}
                onFolderUpdate={loadContent}
              />
            ))}
            {files.map((file) => (
              <FileItem
                key={file._id}
                file={file}
                onFileUpdate={handleUploadComplete}
              />
            ))}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
