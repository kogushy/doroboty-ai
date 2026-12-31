import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router";

/** One-line offer title; the full name appears in a tooltip only when it is cut off. */
export function CardTitle({ title, to }: { title: string; to: string }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [cut, setCut] = useState(false);

  useLayoutEffect(() => {
    const element = heading.current?.querySelector("a");
    if (!element) return;
    const check = () => setCut(element.scrollWidth > element.clientWidth);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(element);
    return () => observer.disconnect();
  }, [title]);

  return (
    <div className={cut ? "dr-tw dr-cut" : "dr-tw"}>
      <h3 className="pp-job-title" ref={heading}>
        <Link to={to}>{title}</Link>
      </h3>
      {/* The link already carries the full name for assistive technology. */}
      <span className="dr-tip" aria-hidden="true">
        {title}
      </span>
    </div>
  );
}
