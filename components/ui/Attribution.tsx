// Who said it, set in type instead of middle dots:
//   Name                      (Playfair 500)
//   Place, *date*             (Newsreader 17px; date italic, muted)
// The second line on its own (Sub) also serves card sub-lines such as
// "Uttarakhand, *3 stories*".

export function Sub({
  lead,
  muted,
  dark = false,
  className = "",
}: {
  lead: string;
  muted: string;
  dark?: boolean;
  className?: string;
}) {
  return (
    <span className={`font-body text-[17px] leading-snug ${className}`}>
      <span className={dark ? "text-white" : "text-charcoal"}>{lead},</span>{" "}
      <em className={dark ? "text-white/70" : "text-smoke"}>{muted}</em>
    </span>
  );
}

export default function Attribution({
  name,
  place,
  date,
  size = "list",
  dark = false,
  className = "",
}: {
  name: string;
  place: string;
  date: string;
  size?: "featured" | "list";
  dark?: boolean;
  className?: string;
}) {
  return (
    <span className={`flex flex-col gap-1.5 ${className}`}>
      <span
        className={`font-display font-medium leading-tight ${
          size === "featured" ? "text-2xl" : "text-[28px]"
        } ${dark ? "text-white" : "text-charcoal"}`}
      >
        {name}
      </span>
      <Sub lead={place} muted={date} dark={dark} />
    </span>
  );
}
