export type PageKey =
  | "map-2d"
  | "map-3d"
  | "schedule"
  | "vault"
  | "welcome"
  | "projects";

export type PageVisibilityFlags = Record<PageKey, boolean>;

export const DEFAULT_PRE_LAUNCH_FLAGS: PageVisibilityFlags = {
  "map-2d": false,
  "map-3d": false,
  schedule: false,
  vault: false,
  welcome: false,
  projects: true,
};

export const ALL_OPEN_FLAGS: PageVisibilityFlags = {
  "map-2d": true,
  "map-3d": true,
  schedule: true,
  vault: true,
  welcome: true,
  projects: true,
};

export const CONTROLLABLE_PAGES: {
  key: PageKey;
  route: string;
  label: string;
}[] = [
  { key: "projects", route: "/projects", label: "استوديو المشاريع" },
  { key: "map-2d", route: "/map", label: "خريطة القطب (2D)" },
  { key: "map-3d", route: "/map-3d", label: "الجولة ثلاثية الأبعاد (3D)" },
  { key: "schedule", route: "/schedule", label: "الجدول الزمني" },
  { key: "vault", route: "/vault", label: "خزنة المواد" },
  { key: "welcome", route: "/welcome", label: "صفحة الهبوط" },
];

export function resolvePageKey(pathname: string): PageKey | null {
  if (pathname.startsWith("/projects") || pathname.startsWith("/showcase")) {
    return "projects";
  }
  if (pathname.startsWith("/map-3d")) return "map-3d";
  if (pathname.startsWith("/map")) return "map-2d";
  if (pathname.startsWith("/schedule")) return "schedule";
  if (pathname.startsWith("/vault")) return "vault";
  if (pathname.startsWith("/welcome") || pathname.startsWith("/landing")) {
    return "welcome";
  }
  return null;
}
