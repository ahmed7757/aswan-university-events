import Image from "next/image";

export function EventThumbnail({
  src,
  alt,
}: {
  src?: string | null;
  alt: string;
}) {
  return (
    <div className="h-10 w-16 shrink-0 overflow-hidden rounded-lg bg-surface-subtle">
      {src ? (
        <Image
          src={src}
          alt={alt}
          width={64}
          height={40}
          sizes="64px"
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="h-full w-full" aria-label="لا توجد صورة غلاف" role="img" />
      )}
    </div>
  );
}
