const COLORS = [
  "bg-nova-navy",
  "bg-nova-blue",
  "bg-sky-700",
  "bg-indigo-600",
  "bg-blue-500",
  "bg-cyan-700",
  "bg-slate-600",
];

function hash(str) {
  let h = 0;
  for (const ch of str) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return Math.abs(h);
}

const SIZES = { sm: "h-8 w-8 text-xs", md: "h-10 w-10 text-sm", lg: "h-12 w-12 text-base" };

export default function Avatar({ name = "?", size = "md" }) {
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join("") || "?";
  return (
    <div
      className={`${SIZES[size]} ${COLORS[hash(name) % COLORS.length]} flex shrink-0 select-none items-center justify-center rounded-full font-semibold text-white`}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}
