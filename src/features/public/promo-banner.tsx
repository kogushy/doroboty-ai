import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { pinWall } from "./pin-wall";

/** Employer banner inside the offer list: text on the left, button on a flat pin wall. */
export function PromoBanner() {
  const banner = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = banner.current;
    if (!element) return;
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    const wall = pinWall(canvas, element, null, { flat: true, unit: 4.3, fade: 0.6 });
    return () => wall?.destroy();
  }, []);
  return (
    <aside ref={banner} className="dr-promo" data-pins>
      <div>
        <h3>Rekrutujesz do pracy z AI?</h3>
        <p>Dodaj ogłoszenie z widełkami i zobacz je na liście ofert.</p>
      </div>
      <span className="dimple">
        <Link
          to="/auth/sign-in?audience=employer&next=/app/oferty/nowa"
          className={cn(buttonVariants({ size: "lg" }), "btn")}
        >
          Dodaj ogłoszenie
        </Link>
      </span>
    </aside>
  );
}
