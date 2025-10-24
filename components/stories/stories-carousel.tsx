"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { Event } from "@/lib/mock-data/events";

interface StoriesCarouselProps {
  events: Event[];
  renderStory: (event: Event, index: number) => React.ReactNode;
}

export function StoriesCarousel({ events, renderStory }: StoriesCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    axis: "y",
    loop: false,
    dragFree: false,
    watchDrag: true,
    skipSnaps: false,
  });

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const emblaNodeRef = useRef<HTMLDivElement | null>(null);
  const wheelTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isScrollingRef = useRef(false);
  const accumulatedDeltaRef = useRef(0);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;

    // Update selected index on slide change
    const onSelect = () => {
      const index = emblaApi.selectedScrollSnap();
      console.log("Story changed:", index);
      setSelectedIndex(index);
      isScrollingRef.current = false;
      setProgress(0); // Reset progress when story changes
    };

    // Set initial index
    setSelectedIndex(emblaApi.selectedScrollSnap());

    // Listen for slide changes
    emblaApi.on("select", onSelect);

    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  // Auto-scroll timer with progress bar
  useEffect(() => {
    if (!emblaApi) return;

    const STORY_DURATION = 12000; // 12 seconds
    const UPDATE_INTERVAL = 50; // Update every 50ms for smooth animation
    const INCREMENT = (UPDATE_INTERVAL / STORY_DURATION) * 100;

    // Clear any existing interval
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
    }

    // Start progress
    progressIntervalRef.current = setInterval(() => {
      setProgress((prev) => {
        const newProgress = prev + INCREMENT;

        if (newProgress >= 100) {
          // Progress complete, move to next story
          const canScrollNext = emblaApi.canScrollNext();
          if (canScrollNext) {
            emblaApi.scrollNext();
          }
          return 0; // Reset progress
        }

        return newProgress;
      });
    }, UPDATE_INTERVAL);

    return () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
    };
  }, [emblaApi, selectedIndex]);

  // Handle wheel scrolling for desktop with smooth snap effect
  useEffect(() => {
    const emblaNode = emblaNodeRef.current;
    if (!emblaNode || !emblaApi) return;

    const SCROLL_THRESHOLD = 30; // Minimum scroll delta to trigger navigation

    const handleWheel = (e: WheelEvent) => {
      // Prevent default scroll behavior
      e.preventDefault();

      // If already scrolling, ignore
      if (isScrollingRef.current) return;

      // Accumulate scroll delta using ref
      accumulatedDeltaRef.current += e.deltaY;

      console.log('Wheel event - Delta:', e.deltaY, 'Accumulated:', accumulatedDeltaRef.current);

      // Clear any existing timeout
      if (wheelTimeoutRef.current) {
        clearTimeout(wheelTimeoutRef.current);
      }

      // Reset accumulated delta after a brief pause
      wheelTimeoutRef.current = setTimeout(() => {
        const accumulated = accumulatedDeltaRef.current;

        if (Math.abs(accumulated) > SCROLL_THRESHOLD) {
          isScrollingRef.current = true;
          console.log('Triggering scroll:', accumulated > 0 ? 'down' : 'up');

          if (accumulated > 0) {
            // Scrolling down
            scrollNext();
          } else {
            // Scrolling up
            scrollPrev();
          }
        }

        // Reset accumulated delta
        accumulatedDeltaRef.current = 0;
      }, 50);
    };

    emblaNode.addEventListener("wheel", handleWheel, { passive: false });

    return () => {
      emblaNode.removeEventListener("wheel", handleWheel);
      if (wheelTimeoutRef.current) {
        clearTimeout(wheelTimeoutRef.current);
      }
      // Reset on cleanup
      accumulatedDeltaRef.current = 0;
    };
  }, [emblaRef, emblaApi, scrollNext, scrollPrev]);

  return (
    <div className="relative h-screen w-full overflow-hidden">
      {/* Progress Bar */}
      <div className="absolute top-0 left-0 right-0 z-20 p-4">
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/20 backdrop-blur-sm">
          <div
            className="h-full bg-golden/80 transition-all duration-100 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div ref={(node) => {
        emblaRef(node);
        emblaNodeRef.current = node;
      }} className="h-full overflow-hidden">
        <div className="flex h-full flex-col">
          {events.map((event, index) => (
            <div key={event.id} className="min-h-screen w-full flex-[0_0_100%]">
              {renderStory(event, index)}
            </div>
          ))}
        </div>
      </div>

      {/* Optional: Navigation indicators */}
      <div className="absolute right-4 top-1/2 z-10 flex -translate-y-1/2 flex-col gap-2">
        {events.map((event, index) => (
          <button
            key={event.id}
            onClick={() => emblaApi?.scrollTo(index)}
            className="h-2 w-2 rounded-full bg-white/30 transition-all hover:bg-white/60 aria-selected:h-3 aria-selected:bg-white"
            aria-selected={selectedIndex === index}
            aria-label={`Go to ${event.name}`}
          />
        ))}
      </div>
    </div>
  );
}
