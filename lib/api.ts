const API_BASE = process.env.NEXT_PUBLIC_API_URL;

const getAuthHeaders = () => {
  const token = localStorage.getItem("authToken");
  return {
    "Content-Type": "application/json",
    ...(token && { "auth-token": token }),
  };
};

export interface Folder {
  _id: string;
  name: string;
  parent: string | null;
  owner: string;
  createdAt: string;
}

export interface File {
  _id: string;
  name: string;
  url: string;
  folder: string | null;
  owner: string;
  createdAt: string;
}

// Folder API
export const folderApi = {
  async getFolders(parentId?: string): Promise<Folder[]> {
    const url = parentId
      ? `${API_BASE}/api/folders?parent=${parentId}`
      : `${API_BASE}/api/folders`;

    const response = await fetch(url, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) throw new Error("Failed to fetch folders");
    return response.json();
  },

  async getFolderById(id: string): Promise<Folder> {
    const response = await fetch(`${API_BASE}/api/folders/${id}`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) throw new Error("Failed to fetch folder");
    return response.json();
  },

  async createFolder(name: string, parentId?: string): Promise<Folder> {
    const response = await fetch(`${API_BASE}/api/folders/create`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ name, parent: parentId || null }),
    });

    if (!response.ok) throw new Error("Failed to create folder");
    return response.json();
  },

  async renameFolder(id: string, name: string): Promise<Folder> {
    const response = await fetch(`${API_BASE}/api/folders/${id}`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify({ name }),
    });

    if (!response.ok) throw new Error("Failed to rename folder");
    return response.json();
  },

  async deleteFolder(id: string): Promise<void> {
    const response = await fetch(`${API_BASE}/api/folders/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });

    if (!response.ok) throw new Error("Failed to delete folder");
  },
};

// File API
export const fileApi = {
  async getFiles(folderId?: string): Promise<File[]> {
    const response = await fetch(`${API_BASE}/api/files`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) throw new Error("Failed to fetch files");
    const allFiles: File[] = await response.json();

    // Filter files based on folder
    if (folderId) {
      return allFiles.filter((file) => file.folder === folderId);
    } else {
      return allFiles.filter((file) => !file.folder || file.folder === null);
    }
  },

  async uploadFile(
    name: string,
    url: string,
    folderId?: string
  ): Promise<File> {
    const response = await fetch(`${API_BASE}/api/files/upload`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        name,
        url,
        parent: folderId || null,
      }),
    });

    if (!response.ok) throw new Error("Failed to upload file");
    return response.json();
  },

  async renameFile(id: string, name: string): Promise<File> {
    const response = await fetch(`${API_BASE}/api/files/${id}`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify({ name }),
    });

    if (!response.ok) throw new Error("Failed to rename file");
    return response.json();
  },

  async deleteFile(id: string): Promise<void> {
    const response = await fetch(`${API_BASE}/api/files/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });

    if (!response.ok) throw new Error("Failed to delete file");
  },
};
