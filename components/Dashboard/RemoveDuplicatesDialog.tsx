'use client';

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';

export interface DuplicateGroup {
  key: string;
  label: string;
  keep: { id: string; title: string; subtitle: string };
  remove: Array<{ id: string; title: string; subtitle: string }>;
}

interface RemoveDuplicatesDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  entityName: string;
  groups: DuplicateGroup[];
  onDeleteRecord: (id: string) => Promise<void>;
}

export default function RemoveDuplicatesDialog({
  isOpen,
  onOpenChange,
  entityName,
  groups,
  onDeleteRecord,
}: RemoveDuplicatesDialogProps) {
  const [removing, setRemoving] = useState(false);
  const [removedCount, setRemovedCount] = useState<number | null>(null);
  const [error, setError] = useState('');

  const totalToRemove = groups.reduce((sum, g) => sum + g.remove.length, 0);

  const handleClose = (open: boolean) => {
    if (!removing) {
      if (!open) {
        setRemovedCount(null);
        setError('');
      }
      onOpenChange(open);
    }
  };

  const handleRemoveAll = async () => {
    if (totalToRemove === 0) return;
    setRemoving(true);
    setError('');

    let removed = 0;
    try {
      for (const group of groups) {
        for (const dup of group.remove) {
          await onDeleteRecord(dup.id);
          removed += 1;
        }
      }
      setRemovedCount(removed);
    } catch (err: any) {
      setError(err?.message || 'Some duplicates could not be removed.');
      setRemovedCount(removed);
    } finally {
      setRemoving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent
        showCloseButton={false}
        data-lenis-prevent
        className="sm:max-w-[700px] w-[95vw] p-0 gap-0 overflow-hidden border border-[#E5E7EB] bg-[#FAFBFF] rounded-[20px] shadow-2xl max-h-[90vh] flex flex-col"
      >
        <DialogTitle className="sr-only">Remove Duplicate {entityName}</DialogTitle>
        <DialogDescription className="sr-only">
          Review and archive duplicate {entityName.toLowerCase()} entries
        </DialogDescription>

        <div className="h-1.5 w-full bg-[#2a1b63] shrink-0" />

        {/* Header */}
        <div className="bg-white border-b border-[#E5E7EB] px-6 py-4 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#F3F0FA] text-[#2a1b63] flex items-center justify-center shrink-0">
              <Icon name="filter_none" className="text-[20px]" />
            </div>
            <div>
              <h2 className="text-base text-[#1D1E20]">Remove Duplicate {entityName}</h2>
              <p className="text-xs text-[#8A8F98]">
                Keeps the most complete record in each group and archives duplicates safely
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={removing}
            onClick={() => handleClose(false)}
            className="h-9 w-9 p-0 rounded-xl text-[#5F6368] hover:bg-[#F3F0FA]"
          >
            <Icon name="close" className="text-[20px]" />
          </Button>
        </div>

        {/* Body */}
        <div
          data-lenis-prevent
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 sm:p-6 space-y-4"
        >
          {removedCount !== null && (
            <div className="p-4 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-sm text-[#14532D] flex items-center gap-2">
              <Icon name="check_circle" className="text-[20px] text-[#16A34A] shrink-0" />
              <span>
                Removed <strong>{removedCount}</strong> duplicate{' '}
                {removedCount === 1 ? 'entry' : 'entries'} (archived to backup node).
              </span>
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <Icon name="error" className="text-[18px] shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {groups.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <div className="h-12 w-12 rounded-2xl bg-[#ECFDF5] text-[#16A34A] flex items-center justify-center mx-auto">
                <Icon name="verified" className="text-[24px]" />
              </div>
              <p className="text-sm text-[#1D1E20]">No duplicate {entityName.toLowerCase()} found.</p>
              <p className="text-xs text-[#8A8F98]">All current records are unique.</p>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-[#5F6368]">
                Found <strong>{groups.length}</strong> duplicate group(s) with{' '}
                <strong>{totalToRemove}</strong> duplicate record(s) to remove:
              </p>

              {groups.map((group) => (
                <div
                  key={group.key}
                  className="bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden text-xs"
                >
                  <div className="px-4 py-2.5 bg-[#FAFBFF] border-b border-[#E5E7EB] text-[#5F6368]">
                    Matched by: <span className="text-[#1D1E20]">{group.label}</span>
                  </div>
                  <div className="divide-y divide-[#E5E7EB]/70">
                    <div className="px-4 py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[#1D1E20]">{group.keep.title}</p>
                        <p className="text-[#8A8F98] mt-0.5 leading-snug break-words">
                          {group.keep.subtitle}
                        </p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#16A34A] border border-[#A7F3D0] shrink-0">
                        Keep
                      </span>
                    </div>

                    {group.remove.map((dup) => (
                      <div
                        key={dup.id}
                        className="px-4 py-3 flex items-center justify-between gap-3 bg-red-50/30"
                      >
                        <div className="min-w-0">
                          <p className="text-[#1D1E20]">{dup.title}</p>
                          <p className="text-[#8A8F98] mt-0.5 leading-snug break-words">
                            {dup.subtitle}
                          </p>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-[#DC2626] border border-red-200 shrink-0">
                          Remove
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-white border-t border-[#E5E7EB] flex items-center justify-end gap-2.5 shrink-0">
          <Button
            type="button"
            variant="outline"
            disabled={removing}
            onClick={() => handleClose(false)}
            className="h-10 px-4 rounded-xl border-[#E5E7EB] text-xs text-[#1D1E20]"
          >
            {groups.length === 0 || removedCount !== null ? 'Close' : 'Cancel'}
          </Button>
          {totalToRemove > 0 && (
            <Button
              type="button"
              disabled={removing}
              onClick={handleRemoveAll}
              className="h-10 px-5 rounded-xl bg-[#DC2626] hover:bg-red-700 text-xs text-white inline-flex items-center gap-1.5"
            >
              <Icon name="delete_sweep" className="text-[17px]" />
              <span>
                {removing
                  ? 'Removing Duplicates...'
                  : `Remove ${totalToRemove} Duplicate${totalToRemove === 1 ? '' : 's'}`}
              </span>
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
