import { useState } from "react";
import { Select } from "@base-ui/react/select";
import { ChevronDown, MapPin } from "lucide-react";

export type LocationOption = { value: string; label: string; count: number };

/** City select of the hero search; its list looks like the city picker in the filters. */
export function LocationSelect({
  options,
  defaultValue,
}: {
  options: LocationOption[];
  defaultValue: string;
}) {
  const [value, setValue] = useState(defaultValue);
  return (
    <div className="pp-location-field">
      <input type="hidden" name="location" value={value} />
      <Select.Root value={value} onValueChange={(next) => setValue(next ?? "")}>
        <Select.Trigger className="dr-select" aria-label="Lokalizacja">
          <MapPin aria-hidden="true" />
          <span>{options.find((option) => option.value === value)?.label}</span>
          <ChevronDown className="chev" aria-hidden="true" />
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner
            className="dr-select-positioner"
            alignItemWithTrigger={false}
            sideOffset={6}
          >
            <Select.Popup className="dr-select-popup">
              {options.map((option) => (
                <Select.Item key={option.value} value={option.value} className="dr-option">
                  <i aria-hidden="true" />
                  <Select.ItemText>{option.label}</Select.ItemText>
                  <small aria-hidden="true">{option.count}</small>
                </Select.Item>
              ))}
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
    </div>
  );
}
