import { useLayoutEffect, useRef, useState } from "react";

/** Skill tags on one line, as in the listing: those that do not fit are counted in "+N". */
export function SkillList({ skills, label }: { skills: string[]; label: string }) {
  const list = useRef<HTMLUListElement>(null);
  const [shown, setShown] = useState(skills.length);

  useLayoutEffect(() => {
    const element = list.current;
    if (!element) return;
    const fit = () => {
      const items = [...element.querySelectorAll<HTMLElement>("[data-skill]")];
      const rest = element.querySelector<HTMLElement>(".dr-rest");
      let count = items.length;
      const apply = () => {
        items.forEach((item, index) => (item.hidden = index >= count));
        if (rest) {
          rest.hidden = count === items.length;
          rest.textContent = `+${items.length - count}`;
        }
      };
      apply();
      while (count > 1 && element.scrollWidth > element.clientWidth) {
        count -= 1;
        apply();
      }
      setShown(count);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(element);
    return () => observer.disconnect();
  }, [skills]);

  return (
    <ul className="pp-job-tags dr-skills" aria-label={label} ref={list}>
      {skills.map((skill) => (
        <li key={skill} data-skill>
          <span>{skill}</span>
        </li>
      ))}
      <li className="dr-rest" title={skills.slice(shown).join(", ")} />
    </ul>
  );
}
