import { useState } from "react";
import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

type LecturePhotoProps = {
  src: string | null | undefined;
  alt: string;
  className: string;
  iconClassName?: string;
};

export function LecturePhoto({ src, alt, className, iconClassName }: LecturePhotoProps) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const imageSource = src?.trim() ?? "";

  if (!imageSource || failedSource === imageSource) {
    return (
      <div
        role="img"
        aria-label={`${alt} photo unavailable`}
        className={cn("flex items-center justify-center overflow-hidden bg-pearl", className)}
      >
        <BookOpen aria-hidden="true" className={cn("size-9 text-teal/60", iconClassName)} />
      </div>
    );
  }

  return (
    <div className={cn("overflow-hidden bg-pearl", className)}>
      <img
        src={imageSource}
        alt={alt}
        loading="lazy"
        decoding="async"
        width={640}
        height={800}
        onError={() => {
          if (failedSource !== imageSource) {
            console.error("Lecture photo failed to load:", imageSource);
            setFailedSource(imageSource);
          }
        }}
        className="size-full object-cover"
      />
    </div>
  );
}