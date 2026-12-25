import Image from "next/image";

export function EventThumbnail({
  src,
  alt,
}: {
  src?: string | null;
  alt: string;
}) {
  return (
    <div className="aspect-video w-24 shrink-0 overflow-hidden rounded-lg bg-surface-subtle">
      {src ? (
        <Image
          src={src}
          alt={alt}
          width={96}
          height={54}
          sizes="96px"
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="h-full w-full" aria-label="لا توجد صورة غلاف" role="img" />
      )}
    </div>
  );
}
