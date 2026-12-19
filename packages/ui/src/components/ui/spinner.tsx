import { cn } from "@uprevit/ui/lib/utils";
import { Icon, type IconProps } from "../common/Icon";
import { Loading03Icon } from "@hugeicons/core-free-icons";

function Spinner({
  className,
  role = "status",
  "aria-label": ariaLabel = "Loading",
  ...props
}: Omit<IconProps, "icon">) {
  return (
    <Icon
      icon={Loading03Icon}
      role={role}
      aria-label={ariaLabel}
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  );
}

export { Spinner };
