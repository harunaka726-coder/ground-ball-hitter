"use client";

import {
  DndContext,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Bookmark, Heart, Share2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { getAuthor } from "@/lib/authors";
import { useI18n } from "@/lib/i18n";
import { shareSpecimen } from "@/lib/share";
import type { Specimen } from "@/lib/types";
import { Avatar } from "./Avatar";

interface TileGridProps {
  specimens: Specimen[];
  onToggleLiked: (id: string) => void;
  onToggleSaved: (id: string) => void;
  onReorder?: (orderedIds: string[]) => void;
  sortable?: boolean;
}

export function TileGrid({
  specimens,
  onToggleLiked,
  onToggleSaved,
  onReorder,
  sortable = false,
}: TileGridProps) {
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 10 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 8 },
    }),
  );

  if (specimens.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center px-6 py-24 text-[var(--md-on-surface-variant)]">
        <span className="text-sm">—</span>
      </div>
    );
  }

  const ids = specimens.map((s) => s.id);

  const onDragEnd = (event: DragEndEvent) => {
    if (!onReorder) return;
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = ids.indexOf(String(active.id));
    const newIndex = ids.indexOf(String(over.id));
    if (oldIndex < 0 || newIndex < 0) return;
    onReorder(arrayMove(ids, oldIndex, newIndex));
  };

  const tiles = specimens.map((specimen) =>
    sortable ? (
      <SortableTile
        key={specimen.id}
        specimen={specimen}
        onToggleLiked={onToggleLiked}
        onToggleSaved={onToggleSaved}
      />
    ) : (
      <StaticTile
        key={specimen.id}
        specimen={specimen}
        onToggleLiked={onToggleLiked}
        onToggleSaved={onToggleSaved}
      />
    ),
  );

  const grid = (
    <div className="grid grid-cols-3 gap-0 sm:grid-cols-5 lg:grid-cols-6">
      {tiles}
    </div>
  );

  if (!sortable || !onReorder) return grid;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={onDragEnd}
    >
      <SortableContext items={ids} strategy={rectSortingStrategy}>
        {grid}
      </SortableContext>
    </DndContext>
  );
}

function SortableTile({
  specimen,
  onToggleLiked,
  onToggleSaved,
}: {
  specimen: Specimen;
  onToggleLiked: (id: string) => void;
  onToggleSaved: (id: string) => void;
}) {
  const router = useRouter();
  const suppressClick = useRef(false);
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: specimen.id });

  useEffect(() => {
    if (isDragging) suppressClick.current = true;
  }, [isDragging]);

  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 20 : undefined,
    opacity: isDragging ? 0.92 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="relative cursor-pointer"
      {...attributes}
      {...listeners}
      onClick={() => {
        if (suppressClick.current) {
          suppressClick.current = false;
          return;
        }
        router.push(`/p/${specimen.id}`);
      }}
    >
      <TileFace
        specimen={specimen}
        onToggleLiked={onToggleLiked}
        onToggleSaved={onToggleSaved}
        onInteract={() => {
          suppressClick.current = true;
        }}
      />
    </div>
  );
}

function StaticTile({
  specimen,
  onToggleLiked,
  onToggleSaved,
}: {
  specimen: Specimen;
  onToggleLiked: (id: string) => void;
  onToggleSaved: (id: string) => void;
}) {
  const router = useRouter();
  return (
    <div
      className="relative cursor-pointer"
      onClick={() => router.push(`/p/${specimen.id}`)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          router.push(`/p/${specimen.id}`);
        }
      }}
      role="link"
      tabIndex={0}
    >
      <TileFace
        specimen={specimen}
        onToggleLiked={onToggleLiked}
        onToggleSaved={onToggleSaved}
      />
    </div>
  );
}

function TileFace({
  specimen,
  onToggleLiked,
  onToggleSaved,
  onInteract,
}: {
  specimen: Specimen;
  onToggleLiked: (id: string) => void;
  onToggleSaved: (id: string) => void;
  onInteract?: () => void;
}) {
  const { t } = useI18n();
  const author = getAuthor(specimen.authorId);

  return (
    <article className="group relative aspect-square overflow-hidden bg-[var(--md-surface-container)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={specimen.imageDataUrl}
        alt=""
        className="pointer-events-none h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
        loading="lazy"
        draggable={false}
      />

      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/45 via-transparent to-black/25 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
        <div className="pointer-events-auto absolute left-2 top-2">
          <Avatar author={author} size="sm" />
        </div>

        <div className="pointer-events-auto absolute bottom-2 right-2 flex items-center gap-1">
          <IconAction
            label={specimen.liked ? t("unlike") : t("like")}
            active={specimen.liked}
            onClick={() => {
              onInteract?.();
              onToggleLiked(specimen.id);
            }}
          >
            <Heart size={16} fill={specimen.liked ? "currentColor" : "none"} />
          </IconAction>
          <IconAction
            label={specimen.saved ? t("unsave") : t("save")}
            active={specimen.saved}
            onClick={() => {
              onInteract?.();
              onToggleSaved(specimen.id);
            }}
          >
            <Bookmark
              size={16}
              fill={specimen.saved ? "currentColor" : "none"}
            />
          </IconAction>
          <IconAction
            label={t("share")}
            onClick={() => {
              onInteract?.();
              void shareSpecimen(specimen.id);
            }}
          >
            <Share2 size={16} />
          </IconAction>
        </div>

        <Link
          href={`/u/${author.handle}`}
          className="pointer-events-auto absolute bottom-2 left-2 max-w-[55%] truncate rounded-full bg-black/35 px-2 py-0.5 text-[11px] text-white/95 backdrop-blur-sm"
          onClick={(e) => {
            e.stopPropagation();
            onInteract?.();
          }}
          onPointerDown={(e) => e.stopPropagation()}
        >
          @{author.handle}
        </Link>
      </div>
    </article>
  );
}

function IconAction({
  children,
  label,
  onClick,
  active = false,
}: {
  children: ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
        onClick();
      }}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition ${
        active
          ? "bg-white text-[var(--md-primary)]"
          : "bg-white/90 text-[var(--md-on-surface)] hover:bg-white"
      }`}
    >
      {children}
    </button>
  );
}
