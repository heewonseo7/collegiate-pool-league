export type NavLink = { label: string; href: string };

export type NavItem =
  NavLink | { id: string; label: string; links: readonly NavLink[] };

export const navItems: readonly NavItem[] = [
  {
    id: "matches",
    label: "Matches",
    links: [
      { label: "Schedule", href: "/matches/schedule" },
      { label: "Live Matches", href: "/matches/live" },
      { label: "Results", href: "/matches/results" },
    ],
  },
  {
    id: "teams",
    label: "Teams",
    links: [
      { label: "Universities", href: "/schools" },
      { label: "Players", href: "/players" },
    ],
  },
  { label: "Rankings", href: "/rankings" },
  {
    id: "about",
    label: "About",
    links: [
      { label: "About CPL", href: "/about" },
      { label: "Rules", href: "/rules" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

// Replace with the league's profile URL once the account exists.
export const instagramUrl = "https://www.instagram.com/";
