import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheck,
  faPen,
  faPlus,
  faTrashCan,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';

export default function ListManagerModal({
  isOpen,
  lists,
  taskCountsByList,
  onClose,
  onAddList,
  onRenameList,
  onDeleteList,
}) {
  const [newName, setNewName] = useState('');
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleEscape = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      setNewName('');
      setError('');
      setEditingId(null);
      setEditingName('');
      setConfirmDeleteId(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isDuplicateName = (candidate, ignoreId = null) =>
    lists.some(
      (list) =>
        list.id !== ignoreId &&
        list.name.trim().toLowerCase() === candidate.trim().toLowerCase()
    );

  const handleCreate = (event) => {
    event.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) {
      setError('Enter a name for the list.');
      return;
    }
    if (isDuplicateName(trimmed)) {
      setError('A list with that name already exists.');
      return;
    }
    onAddList(trimmed);
    setNewName('');
    setError('');
  };

  const handleStartEdit = (list) => {
    setEditingId(list.id);
    setEditingName(list.name);
    setConfirmDeleteId(null);
    setError('');
  };

  const handleSaveEdit = (listId) => {
    const trimmed = editingName.trim();
    if (!trimmed) {
      setError('List name cannot be empty.');
      return;
    }
    if (isDuplicateName(trimmed, listId)) {
      setError('A list with that name already exists.');
      return;
    }
    onRenameList(listId, trimmed);
    setEditingId(null);
    setEditingName('');
    setError('');
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="list-manager-title"
    >
      <div
        className="fixed inset-0 bg-space-indigo/35"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-xl border border-border-soft bg-white shadow-[0_16px_48px_rgba(34,34,59,0.16)]">
        <div className="flex items-center justify-between border-b border-border-soft px-5 py-4">
          <div>
            <h2
              id="list-manager-title"
              className="font-heading text-base font-semibold tracking-[-0.015em] text-space-indigo"
            >
              Manage lists
            </h2>
            <p className="mt-0.5 text-xs text-dusty-grape">
              Optional groups to organise tasks alongside due dates.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close list manager"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-dusty-grape hover:bg-parchment hover:text-space-indigo cursor-pointer"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          <form onSubmit={handleCreate} className="space-y-2">
            <div className="flex gap-2">
              <label htmlFor="new-list-name" className="sr-only">
                New list name
              </label>
              <input
                id="new-list-name"
                type="text"
                value={newName}
                onChange={(event) => {
                  setNewName(event.target.value);
                  if (error) setError('');
                }}
                placeholder="New list (e.g. Home, Reading)"
                className="flex-1 rounded-lg border border-border-soft bg-white px-3 py-2 text-sm text-space-indigo placeholder:text-lilac-ash focus:border-dusty-grape focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-space-indigo px-3.5 py-2 font-heading text-xs font-medium text-white hover:bg-dusty-grape cursor-pointer"
              >
                <FontAwesomeIcon icon={faPlus} className="text-[0.65rem]" />
                <span>Add</span>
              </button>
            </div>
            {error && <p className="text-xs text-status-high">{error}</p>}
          </form>

          {lists.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border-soft px-4 py-6 text-center text-xs text-lilac-ash">
              No custom lists yet. Tasks work just fine without them.
            </p>
          ) : (
            <ul className="divide-y divide-border-soft/70 rounded-lg border border-border-soft">
              {lists.map((list) => {
                const count = taskCountsByList[list.id] ?? 0;
                const isEditing = editingId === list.id;
                const isConfirmingDelete = confirmDeleteId === list.id;

                return (
                  <li key={list.id} className="px-3.5 py-2.5">
                    {isEditing ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={editingName}
                          onChange={(event) => {
                            setEditingName(event.target.value);
                            if (error) setError('');
                          }}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                              event.preventDefault();
                              handleSaveEdit(list.id);
                            }
                          }}
                          className="min-w-0 flex-1 rounded-md border border-border-soft px-2.5 py-1 text-sm text-space-indigo focus:border-dusty-grape focus:outline-none"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(list.id)}
                          aria-label="Save list name"
                          className="flex h-7 w-7 items-center justify-center rounded-md bg-space-indigo text-white hover:bg-dusty-grape cursor-pointer"
                        >
                          <FontAwesomeIcon icon={faCheck} className="text-xs" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          aria-label="Cancel renaming"
                          className="flex h-7 w-7 items-center justify-center rounded-md text-dusty-grape hover:bg-parchment cursor-pointer"
                        >
                          <FontAwesomeIcon icon={faXmark} className="text-xs" />
                        </button>
                      </div>
                    ) : isConfirmingDelete ? (
                      <div className="space-y-2">
                        <p className="text-xs text-dusty-grape">
                          Delete <strong className="font-medium text-space-indigo">{list.name}</strong>? Tasks in this list will stay in your workspace unassigned.
                        </p>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteList(list.id);
                              setConfirmDeleteId(null);
                            }}
                            className="rounded-md bg-status-high px-2.5 py-1 font-heading text-xs font-medium text-white cursor-pointer"
                          >
                            Delete list
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-md px-2.5 py-1 text-xs text-dusty-grape hover:bg-parchment cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm text-space-indigo">
                            {list.name}
                          </p>
                          <p className="text-xs text-lilac-ash tabular-nums">
                            {count} {count === 1 ? 'task' : 'tasks'}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(list)}
                            aria-label={`Rename ${list.name}`}
                            className="flex h-7 w-7 items-center justify-center rounded-md text-lilac-ash hover:bg-parchment hover:text-space-indigo cursor-pointer"
                          >
                            <FontAwesomeIcon icon={faPen} className="text-[0.65rem]" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(list.id)}
                            aria-label={`Delete ${list.name}`}
                            className="flex h-7 w-7 items-center justify-center rounded-md text-lilac-ash hover:bg-parchment-light hover:text-status-high cursor-pointer"
                          >
                            <FontAwesomeIcon icon={faTrashCan} className="text-[0.68rem]" />
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex justify-end border-t border-border-soft px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-border-soft px-3.5 py-1.5 font-heading text-xs font-medium text-space-indigo hover:bg-parchment/70 cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
