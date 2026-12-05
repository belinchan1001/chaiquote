import { lazy, useState, type ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { LazyIsland } from "@/lib/lazy-island";

function EstateSuggestFallback(props: {
  id?: string;
  name?: string;
  value: string;
  placeholder?: string;
  inputClassName?: string;
  onChange: (value: string) => void;
}) {
  return (
    <Input
      id={props.id}
      name={props.name}
      value={props.value}
      placeholder={props.placeholder}
      className={props.inputClassName}
      autoComplete="street-address"
      onChange={(event) => props.onChange(event.target.value)}
    />
  );
}

const EstateSuggestAsync = lazy(() =>
  import("@/components/estate-suggest")
    .then((mod) => ({ default: mod.EstateSuggest }))
    .catch(() => ({ default: EstateSuggestFallback })),
);

type Props = ComponentProps<typeof EstateSuggestAsync> & { eager?: boolean };

export function LazyEstateSuggest({ eager = false, ...props }: Props) {
  const [active, setActive] = useState(eager);

  const fallback = (
    <Input
      id={props.id}
      name={props.name}
      value={props.value}
      placeholder={props.placeholder}
      className={props.inputClassName}
      autoComplete="street-address"
      onChange={(event) => {
        setActive(true);
        props.onChange(event.target.value);
      }}
      onFocus={() => setActive(true)}
    />
  );

  if (!active) return fallback;
  return (
    <LazyIsland fallback={fallback} errorFallback={fallback}>
      <EstateSuggestAsync {...props} />
    </LazyIsland>
  );
}
