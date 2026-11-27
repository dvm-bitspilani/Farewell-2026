export type Vertical =
  | "video-2D"
  | "video-3D"
  | "frontend"
  | "design"
  | "appdev"
  | "backend";

export type Member = {
  name: string;
  photo: string;
  batch: string;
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
      photo: "/members/video1.png",
      batch: "2023",
    },
    {
      name: "Video Member 2",
      photo: "/members/video2.png",
      batch: "2023",
    },
  ],

  "video-3D": [
    {
      name: "Video3D Member 1",
      photo: "/members/video3d1.png",
      batch: "2023",
    },
  ],

  frontend: [
    {
      name: "Frontend Member 1",
      photo: "/members/frontend1.png",
      batch: "2023",
    },
  ],

  design: [
    {
      name: "Design Member 1",
      photo: "/members/design1.png",
      batch: "2023",
    },
  ],

  appdev: [
    {
      name: "App Dev Member 1",
      photo: "/members/appdev1.png",
      batch: "2023",
    },
  ],

  backend: [
    {
      name: "Backend Member 1",
      photo: "/members/backend1.png",
      batch: "2023",
    },
  ],
};