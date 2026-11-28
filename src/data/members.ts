import animeshDattaJaiswalPhoto from "../assets/portraits/animesh-datta-jaiswal.png";
import ankitKhatuaPhoto from "../assets/portraits/ankit-khatua.png";
import ashishSamPhoto from "../assets/portraits/ashish-sam.png";
import ashutoshChandreshDesaiPhoto from "../assets/portraits/ashutosh-chandresh-desai.png";
import samyakJainPhoto from "../assets/portraits/samyak-jain.png";
import satyasheelSinghPhoto from "../assets/portraits/satyasheel-singh.png";
import shivenSharmaPhoto from "../assets/portraits/shiven-sharma.png";
import yashPhoto from "../assets/portraits/yash.png";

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
  "video-2D": [],
  "video-3D": [],

  frontend: [
    {
      name: "Animesh Datta Jaiswal",
      id: "animesh-datta-jaiswal",
      photo: animeshDattaJaiswalPhoto,
      batch: "2023",
      health: 96,
      high: 14,
    },
    {
      name: "Samyak Jain",
      id: "samyak-jain",
      photo: samyakJainPhoto,
      batch: "2023",
      health: 87,
      high: 42,
    },
  ],

  design: [
    {
      name: "Satyasheel Singh",
      id: "satyasheel-singh",
      photo: satyasheelSinghPhoto,
      batch: "2023",
      health: 76,
      high: 66,
    },
    {
      name: "Ankit Khatua",
      id: "ankit-khatua",
      photo: ankitKhatuaPhoto,
      batch: "2023",
      health: 92,
      high: 52,
    },
  ],

  appdev: [
    {
      name: "Ashish Sam",
      id: "ashish-sam",
      photo: ashishSamPhoto,
      batch: "2023",
      health: 85,
      high: 35,
    },
    {
      name: "Shiven Sharma",
      id: "shiven-sharma",
      photo: shivenSharmaPhoto,
      batch: "2023",
      health: 69,
      high: 91,
    },
    {
      name: "Yash",
      id: "yash",
      photo: yashPhoto,
      batch: "2023",
      health: 81,
      high: 39,
    },
  ],

  backend: [
    {
      name: "Ashutosh Chandresh Desai",
      id: "ashutosh-chandresh-desai",
      photo: ashutoshChandreshDesaiPhoto,
      batch: "2023",
      health: 94,
      high: 23,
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
