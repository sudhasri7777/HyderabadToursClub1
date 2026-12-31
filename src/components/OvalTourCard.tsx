import { ResilientImage } from './ResilientImage';

interface OvalTourCardProps {
  image: string;
  imageAlt: string;
  title: string;
  meta: string;
  isSelected?: boolean;
  onClick: () => void;
}

export function OvalTourCard({
  image,
  imageAlt,
  title,
  meta,
  isSelected = false,
  onClick,
}: OvalTourCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isSelected || undefined}
      className={`group w-full max-w-[192px] bg-white border-2 rounded-full p-2.5 pb-7 flex flex-col items-center text-center shadow-[0_10px_24px_-10px_rgba(0,15,70,0.28)] transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#78350F] ${
        isSelected
          ? 'border-[#D97706] ring-2 ring-[#D97706]/40'
          : 'border-[#E2E5EB] hover:border-[#D97706]'
      }`}
    >
      {/* Round Cover Photo */}
      <div className="relative w-full aspect-square overflow-hidden rounded-full bg-[#0E131F] shrink-0">
        <ResilientImage
          src={image}
          alt={imageAlt}
          title={title}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
        />
      </div>

      {/* Compact Centered Label */}
      <div className="flex flex-col items-center justify-center flex-1 px-3 pt-3.5">
        <h3
          className={`font-display text-[15px] font-bold group-hover:text-[#B45309] transition-colors leading-[1.2] text-balance ${
            isSelected ? 'text-[#B45309]' : 'text-[#0E131F]'
          }`}
        >
          {title}
        </h3>
        <span className="text-[12px] font-medium text-[#64748B] tabular-nums mt-1.5">
          {meta}
        </span>
      </div>
    </button>
  );
}
