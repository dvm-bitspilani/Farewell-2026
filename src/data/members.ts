import placeholder from "../assets/placeholder.png";

export type Vertical =
  | "video-2D"
  | "video-3D"
  | "frontend"
  | "design"
  | "appdev"
  | "backend";

export type Member = {
  id: string;
  name: string;
  photo: string;
  batch: string;
  health: number;
  high: number;
};

export const verticalNames: Record<Vertical, string> = {
  "video-2D": "Video 2D",
  "video-3D": "Video 3D",
  frontend: "Frontend",
  design: "Design",
  appdev: "App Development",
  backend: "Backend",
};

export const members: Record<Vertical, Member[]> = {
  "video-2D": [
    {
      name: "Video Member 1",
      id: "video1",
      photo: placeholder,
      batch: "2023",
      health: 91,
      high: 27,
    },
    {
      name: "Video Member 2",
      id: "video2",
      photo: placeholder,
      batch: "2023",
      health: 72,
      high: 81,
    },
  ],

  "video-3D": [
    {
      name: "Video3D Member 1",
      id: "video3d1",
      photo: placeholder,
      batch: "2023",
      health: 88,
      high: 44,
    },
    {
      name: "Video3D Member 2",
      id: "video3d2",
      photo: placeholder,
      batch: "2023",
      health: 63,
      high: 72,
    },
  ],

  frontend: [
    {
      name: "Frontend Member 1",
      id: "frontend1",
      photo: placeholder,
      batch: "2023",
      health: 96,
      high: 14,
    },
    {
      name: "Frontend Member 2",
      id: "frontend2",
      photo: placeholder,
      batch: "2023",
      health: 81,
      high: 39,
    },
  ],

  design: [
    {
      name: "Design Member 1",
      id: "design1",
      photo: placeholder,
      batch: "2023",
      health: 76,
      high: 66,
    },
    {
      name: "Design Member 2",
      id: "design2",
      photo: placeholder,
      batch: "2023",
      health: 92,
      high: 52,
    },
  ],

  appdev: [
    {
      name: "App Dev Member 1",
      id: "appdev1",
      photo: placeholder,
      batch: "2023",
      health: 85,
      high: 35,
    },
    {
      name: "App Dev Member 2",
      id: "appdev2",
      photo: placeholder,
      batch: "2023",
      health: 69,
      high: 91,
    },
  ],

  backend: [
    {
      name: "Backend Member 1",
      id: "backend1",
      photo: placeholder,
      batch: "2023",
      health: 94,
      high: 23,
    },
    {
      name: "Backend Member 2",
      id: "backend2",
      photo: placeholder,
      batch: "2023",
      health: 78,
      high: 57,
    },
  ],
};
export const verticals = Object.keys(verticalNames) as Vertical[];

export function adjacentVerticalMember(vertical: Vertical, direction: number) {
  const current = verticals.indexOf(vertical);
  for (let offset = 1; offset < verticals.length; offset++) {
    const next = verticals[(current + offset * direction + verticals.length) % verticals.length];
    if (members[next].length) {
      return { vertical: next, index: direction > 0 ? 0 : members[next].length - 1 };
    }
  }
  return null;
}
