'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, EyeOff } from 'lucide-react';
import type { ReactNode } from 'react';

interface SortableWidgetProps {
  id: string;
  children: ReactNode;
  onHide: (id: string) => void;
  className?: string;
}

export default function SortableWidget({ id, children, onHide, className = '' }: SortableWidgetProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 50 : 'auto' as any,
  };

  return (
    <div ref={setNodeRef} style={style} className={`relative group/widget ${className}`}>
      {/* Drag Handle */}
      <button
        {...attributes}
        {...listeners}
        className="absolute top-2 left-2 z-20 p-1 rounded-md bg-zinc-800/80 text-zinc-500 opacity-0 group-hover/widget:opacity-100 transition-opacity cursor-grab active:cursor-grabbing hover:text-white hover:bg-zinc-700"
        title="Arrastrar para reordenar"
      >
        <GripVertical className="h-4 w-4" />
      </button>
      {/* Hide Button */}
      <button
        onClick={() => onHide(id)}
        className="absolute top-2 right-2 z-20 p-1 rounded-md bg-zinc-800/80 text-zinc-500 opacity-0 group-hover/widget:opacity-100 transition-opacity hover:text-red-400 hover:bg-zinc-700"
        title="Ocultar widget"
      >
        <EyeOff className="h-4 w-4" />
      </button>
      {children}
    </div>
  );
}
