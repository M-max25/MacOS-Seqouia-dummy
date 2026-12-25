import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createFileInVfs,
  createFolderInVfs,
  duplicateFileInVfs,
  emptyTrashInVfs,
  moveFileToTrash,
  renameFileInVfs,
  restoreFileFromTrash,
  updateFileContentInVfs,
} from './fileSystem';
import { INITIAL_FILES } from '../data/osData';

test('creates folders and files, updates content, and handles Trash lifecycle', () => {
  const initial = INITIAL_FILES.map((f) => ({ ...f }));
  const { files: withFolder, created: folder } = createFolderInVfs(
    initial,
    'desktop',
    'Projects'
  );
  assert.equal(folder.name, 'Projects 2');

  const { files: withFile, created: file } = createFileInVfs(
    withFolder,
    'desktop',
    'notes.txt',
    'Hello world'
  );
  assert.ok(file);
  assert.equal(file.parentId, 'desktop');

  const updated = updateFileContentInVfs(withFile, file.id, 'Updated text');
  assert.equal(updated.find((f) => f.id === file.id)?.content, 'Updated text');

  const trashed = moveFileToTrash(updated, file.id);
  const trashedItem = trashed.find((f) => f.id === file.id);
  assert.equal(trashedItem?.parentId, 'trash');
  assert.equal(trashedItem?.trashedFrom, 'desktop');

  const restored = restoreFileFromTrash(trashed, file.id);
  assert.equal(restored.find((f) => f.id === file.id)?.parentId, 'desktop');

  const trashedAgain = moveFileToTrash(restored, file.id);
  const emptied = emptyTrashInVfs(trashedAgain);
  assert.equal(emptied.some((f) => f.parentId === 'trash'), false);
});

test('renames and duplicates items safely in VFS', () => {
  const initial = INITIAL_FILES.map((f) => ({ ...f }));
  const readme = initial.find((f) => f.id === 'file-readme');
  assert.ok(readme);

  const dupRes = duplicateFileInVfs(initial, readme.id);
  assert.ok(dupRes.created);
  assert.equal(dupRes.created.name, 'README copy.txt');

  const renameErr = renameFileInVfs(dupRes.files, dupRes.created.id, 'README.txt');
  assert.ok(renameErr.error);

  const renameOk = renameFileInVfs(dupRes.files, dupRes.created.id, 'Guide.txt');
  assert.equal(renameOk.error, undefined);
  assert.equal(renameOk.files.find((f) => f.id === dupRes.created!.id)?.name, 'Guide.txt');
});

