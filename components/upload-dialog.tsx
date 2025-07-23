"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ImageUploader } from "./image-uploader";
import { fileApi } from "@/lib/api";

interface UploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  parentId?: string;
  onUploadComplete: () => void;
}

export function UploadDialog({
  open,
  onOpenChange,
  parentId,
  onUploadComplete,
}: UploadDialogProps) {
  const [uploading, setUploading] = useState(false);

  const handleUploadComplete = async (url: string, fileName: string) => {
    try {
      await fileApi.uploadFile(fileName, url, parentId);
      setUploading(false);
      onOpenChange(false);
      onUploadComplete();
    } catch (error) {
      console.error("Failed to upload file:", error);
      setUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload Image</DialogTitle>
        </DialogHeader>
        <div>
          <ImageUploader
            onUploadComplete={handleUploadComplete}
            onUploadStart={() => setUploading(true)}
            onUploadError={() => setUploading(false)}
            disabled={uploading}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
