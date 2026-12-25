import { INITIAL_FILES } from '../data/osData';
import type { FinderLocationId, VirtualFileItem } from '../types/os';

export const VFS_STORAGE_KEY = 'macos_sequoia_vfs_v1';

export function loadVirtualFiles(): VirtualFileItem[] {
  if (typeof window === 'undefined' || !window.localStorage) {
    return INITIAL_FILES.map((f) => ({ ...f }));
  }
  try {
    const raw = window.localStorage.getItem(VFS_STORAGE_KEY);
    if (!raw) return INITIAL_FILES.map((f) => ({ ...f }));
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_FILES.map((f) => ({ ...f }));
}

export function saveVirtualFiles(files: VirtualFileItem[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(VFS_STORAGE_KEY, JSON.stringify(files));
  } catch {
    // ignore quota errors
  }
}

export function createFolderInVfs(
  files: VirtualFileItem[],
  parentId: FinderLocationId,
  baseName = 'New Folder'
): { files: VirtualFileItem[]; created: VirtualFileItem } {
  const existingNames = new Set(
    files.filter((f) => f.parentId === parentId).map((f) => f.name.toLowerCase())
  );
  let name = baseName;
  let counter = 2;
  while (existingNames.has(name.toLowerCase())) {
    name = `${baseName} ${counter}`;
    counter += 1;
  }

  const folderId = `folder-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const created: VirtualFileItem = {
    id: folderId,
    name,
    kind: 'folder',
    parentId,
    size: '0 items',
    modified: 'Just now',
    targetFolder: 'documents',
  };

  return {
    files: [...files, created],
    created,
  };
}

export function createFileInVfs(
  files: VirtualFileItem[],
  parentId: FinderLocationId,
  name: string,
  content = ''
): { files: VirtualFileItem[]; created?: VirtualFileItem; error?: string } {
  const cleanName = name.trim();
  if (!cleanName) {
    return { files, error: 'Filename cannot be empty' };
  }
  const exists = files.some(
    (f) => f.parentId === parentId && f.name.toLowerCase() === cleanName.toLowerCase()
  );
  if (exists) {
    return { files, error: `File '${cleanName}' already exists` };
  }

  const created: VirtualFileItem = {
    id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    kind: 'text',
    parentId,
    size: `${Math.max(1, Math.ceil(content.length / 1024))} KB`,
    modified: 'Just now',
    content,
  };

  return {
    files: [...files, created],
    created,
  };
}

export function updateFileContentInVfs(
  files: VirtualFileItem[],
  fileId: string,
  content: string
): VirtualFileItem[] {
  const sizeKb = Math.max(1, Math.ceil(new Blob([content]).size / 1024));
  return files.map((file) =>
    file.id === fileId
      ? {
          ...file,
          content,
          size: `${sizeKb} KB`,
          modified: 'Just now',
        }
      : file
  );
}

export function moveFileToTrash(
  files: VirtualFileItem[],
  fileId: string
): VirtualFileItem[] {
  return files.map((file) => {
    if (file.id !== fileId || file.parentId === 'trash') return file;
    return {
      ...file,
      trashedFrom: file.parentId,
      parentId: 'trash',
      modified: 'Just now',
    };
  });
}

export function restoreFileFromTrash(
  files: VirtualFileItem[],
  fileId: string
): VirtualFileItem[] {
  return files.map((file) => {
    if (file.id !== fileId || file.parentId !== 'trash') return file;
    return {
      ...file,
      parentId: file.trashedFrom ?? 'desktop',
      trashedFrom: undefined,
      modified: 'Just now',
    };
  });
}

export function emptyTrashInVfs(files: VirtualFileItem[]): VirtualFileItem[] {
  return files.filter((file) => file.parentId !== 'trash');
}

export function renameFileInVfs(
  files: VirtualFileItem[],
  fileId: string,
  newName: string
): { files: VirtualFileItem[]; error?: string } {
  const cleanName = newName.trim();
  if (!cleanName) {
    return { files, error: 'Name cannot be empty' };
  }
  const target = files.find((f) => f.id === fileId);
  if (!target) {
    return { files, error: 'Item not found' };
  }
  const duplicate = files.some(
    (f) =>
      f.id !== fileId &&
      f.parentId === target.parentId &&
      f.name.toLowerCase() === cleanName.toLowerCase()
  );
  if (duplicate) {
    return { files, error: `An item named '${cleanName}' already exists here` };
  }
  return {
    files: files.map((file) =>
      file.id === fileId
        ? { ...file, name: cleanName, modified: 'Just now' }
        : file
    ),
  };
}

export function duplicateFileInVfs(
  files: VirtualFileItem[],
  fileId: string
): { files: VirtualFileItem[]; created?: VirtualFileItem } {
  const target = files.find((f) => f.id === fileId);
  if (!target) return { files };

  const dotIdx = target.kind === 'folder' ? -1 : target.name.lastIndexOf('.');
  const base = dotIdx > 0 ? target.name.slice(0, dotIdx) : target.name;
  const ext = dotIdx > 0 ? target.name.slice(dotIdx) : '';
  const existing = new Set(
    files.filter((f) => f.parentId === target.parentId).map((f) => f.name.toLowerCase())
  );

  let copyName = `${base} copy${ext}`;
  let count = 2;
  while (existing.has(copyName.toLowerCase())) {
    copyName = `${base} copy ${count}${ext}`;
    count += 1;
  }

  const created: VirtualFileItem = {
    ...target,
    id: `${target.kind}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: copyName,
    modified: 'Just now',
  };

  return {
    files: [...files, created],
    created,
  };
}

