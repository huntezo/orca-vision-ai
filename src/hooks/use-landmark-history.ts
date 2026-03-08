/**
 * Undo/redo history hook for landmark position changes.
 * Stores snapshots of the full landmark array on each drag-end.
 */
import { useState, useCallback, useRef } from "react";
import type { FacialLandmark } from "@/components/clinical/FacialLandmarkViewer";

const MAX_HISTORY = 50;

export function useLandmarkHistory(initial: FacialLandmark[]) {
  // history[0] is oldest, history[pointer] is current state
  const [history, setHistory] = useState<FacialLandmark[][]>([initial]);
  const [pointer, setPointer] = useState(0);
  // Track which landmark IDs have been edited across all history
  const [editedIds, setEditedIds] = useState<Set<string>>(new Set());

  const current = history[pointer];

  const pushState = useCallback((landmarks: FacialLandmark[], editedId: string) => {
    setHistory(prev => {
      // Discard any future states after current pointer
      const truncated = prev.slice(0, pointer + 1);
      const next = [...truncated, landmarks];
      // Trim to max
      if (next.length > MAX_HISTORY) next.shift();
      return next;
    });
    setPointer(prev => {
      const newPointer = Math.min(prev + 1, MAX_HISTORY - 1);
      return newPointer;
    });
    setEditedIds(prev => new Set(prev).add(editedId));
  }, [pointer]);

  const undo = useCallback(() => {
    setPointer(prev => Math.max(0, prev - 1));
  }, []);

  const redo = useCallback(() => {
    setPointer(prev => Math.min(history.length - 1, prev + 1));
  }, [history.length]);

  const reset = useCallback((initial: FacialLandmark[]) => {
    setHistory([initial]);
    setPointer(0);
    setEditedIds(new Set());
  }, []);

  const canUndo = pointer > 0;
  const canRedo = pointer < history.length - 1;
  const stepLabel = `${pointer}/${history.length - 1}`;

  return { current, pushState, undo, redo, reset, canUndo, canRedo, editedIds, stepLabel };
}
