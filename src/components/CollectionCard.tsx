import type { Collection } from "@/data/mockData";
import type { CSSProperties } from "react";

interface CollectionCardProps {
  collection: Collection;
  className?: string;
  onClick?: () => void;
  priority?: boolean;
}

const LIGHT_TILES = [
  "linear-gradient(145deg, #f4effa 0%, #e4daf3 55%, #d8ccec 100%)",
  "linear-gradient(145deg, #f2edf8 0%, #ddd0f0 50%, #cfc0e8 100%)",
  "linear-gradient(145deg, #f6f1fb 0%, #e8dff5 45%, #d4c6ec 100%)",
  "linear-gradient(145deg, #f0ebf7 0%, #e0d4f0 55%, #cbbce6 100%)",
  "linear-gradient(145deg, #f5f0fb 0%, #e6dcf4 50%, #d2c3ea 100%)",
];

const CollectionCard = ({
  collection,
  className = "",
  onClick,
  priority: _priority = false,
}: CollectionCardProps) => {
  void _priority;
  const lightIndex =
    Math.abs(collection.id.split("").reduce((a, c) => a + c.charCodeAt(0), 0)) % LIGHT_TILES.length;
  const cover = collection.image;

  const style = {
    ["--tile-light" as string]: LIGHT_TILES[lightIndex],
    ["--cover-url" as string]: cover ? `url(${cover})` : "none",
    background: cover
      ? undefined
      : collection.gradient,
  } as CSSProperties;

  return (
    <div
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={`media-tile card-hover cursor-pointer ${cover ? "has-cover" : ""} ${className}`}
      style={style}
    >
      {collection.type === "curated" && (
        <span className="media-tile-badge absolute top-2.5 right-2.5 text-[10px] font-medium z-[2]">
          Curated
        </span>
      )}
      <div className="absolute bottom-0 left-0 right-0 p-3.5 z-[2]">
        <div className="media-tile-title text-sm leading-snug">{collection.name}</div>
        <div className="media-tile-meta text-[11px] mt-0.5">
          {collection.trackCount} tracks · {collection.mood[0]}
        </div>
      </div>
    </div>
  );
};

export default CollectionCard;
