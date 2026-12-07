export type UserRole = "student" | "professor" | "admin";
export type ProfessorRequestStatus = "none" | "pending" | "approved" | "rejected";
export type GroupNumber = "1" | "2" | "3" | "4";
export type TargetGroup = "1" | "2" | "3" | "4" | "ALL";

export type SessionType = "Cours" | "TD" | "TP" | "Rattrapage";
export type SessionStatus = "ACTIVE" | "CANCELLED" | "RESCHEDULED";
export type DayOfWeek =
  | "Saturday"
  | "Sunday"
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday";

export type NotificationCategory = "EXAM" | "URGENT" | "GENERAL";
export type TemplateType = "ABSENCE" | "EXAM" | "RESCHEDULE" | "GENERAL";

export type LocationCategory =
  | "AMPHI"
  | "TD_TP"
  | "LIBRARY"
  | "ADMIN"
  | "SERVICES";

export type MapTileStyle = "satellite" | "hybrid" | "dark";

export interface CampusLocation {
  id: string;
  name: string;
  category: LocationCategory;
  description: string;
  floor_or_zone: string;
  x_percent: number;
  y_percent: number;
  latitude: number | null;
  longitude: number | null;
  room_code: string | null;
  verified_gps: boolean;
  photo_url?: string | null;
  updated_at: string | null;
}

export interface UnifyProfile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  professor_request_status?: ProfessorRequestStatus | null;
  group_number: GroupNumber | null;
  created_at: string;
}

export interface TimetableSession {
  id: string;
  module_code?: string | null;
  subject: string;
  session_type: SessionType;
  group_number: TargetGroup;
  day_of_week: DayOfWeek;
  start_time: string;
  end_time: string;
  room: string;
  professor: string;
  status: SessionStatus;
  status_note: string | null;
  updated_at: string | null;
}

export interface UnifyNotification {
  id: string;
  title: string;
  body: string;
  category: NotificationCategory;
  target_group: TargetGroup;
  created_at: string;
  author_id: string | null;
  author_name: string | null;
  author_role: string | null;
  event_date: string | null;
  resource_url: string | null;
  template_type: string | null;
}

export interface UnifyProject {
  id: string;
  title: string;
  description: string;
  department: string;
  academic_year: string;
  team_members: string[];
  tech_stack: string[];
  demo_url: string | null;
  repo_url: string | null;
  cover_image_url: string | null;
  screenshots: string[];
  author_id: string | null;
  upvotes_count: number;
  featured: boolean;
  created_at: string;
}

export type LostItemType = "LOST" | "FOUND";
export type LostItemStatus = "ACTIVE" | "RESOLVED";
export type LostItemCategory =
  | "ELECTRONICS"
  | "ID_CARDS"
  | "KEYS"
  | "BOOKS"
  | "PERSONAL"
  | "OTHER";

export interface LostItem {
  id: string;
  title: string;
  description: string;
  item_type: LostItemType;
  location: string;
  contact_info: string;
  image_url: string | null;
  status: LostItemStatus;
  latitude: number | null;
  longitude: number | null;
  author_id: string | null;
  author_name: string | null;
  category: LostItemCategory;
  resolved_at: string | null;
  created_at: string;
}

export type VaultComponentType = "Cours" | "TD" | "TP" | "Exam";

export interface VaultResource {
  id: string;
  module_code: string;
  component_type: VaultComponentType;
  title: string;
  resource_url: string | null;
  notes: string | null;
  author_id: string | null;
  author_name: string | null;
  is_official: boolean;
  created_at: string;
}

export interface RoomPulse {
  id: string;
  room_code: string;
  status: "FREE" | "OCCUPIED";
  reporter_id: string | null;
  reporter_name: string | null;
  created_at: string;
  expires_at: string;
}
