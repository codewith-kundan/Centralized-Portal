import { CAMPUS_MEDIA } from '../assets/media';

export type GalleryCategory =
  | 'All'
  | 'Campus'
  | 'Technical'
  | 'Cultural'
  | 'Film & Music'
  | 'Sports'
  | 'Workshops';

export interface GalleryPhoto {
  id: string;
  src: string;
  title: string;
  category: Exclude<GalleryCategory, 'All'>;
  caption: string;
  spanClass: string;
}

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'gal-nitr-main',
    src: CAMPUS_MEDIA.nitrMainBuilding,
    title: 'NIT Rourkela Main Academic Building',
    category: 'Campus',
    caption: 'The iconic maroon-and-terracotta facade at the heart of NIT Rourkela.',
    spanClass: 'md:col-span-2 md:row-span-2',
  },
  {
    id: 'gal-tech-lab',
    src: CAMPUS_MEDIA.societyCardTechnical,
    title: 'Late-Evening Robotics & Autonomy Build',
    category: 'Technical',
    caption: 'Students calibrating autonomous multi-rotor hardware inside the Central Makerspace.',
    spanClass: 'md:col-span-1 md:row-span-1',
  },
  {
    id: 'gal-theatre',
    src: CAMPUS_MEDIA.societyCardCultural,
    title: 'Campus Theatre & Spoken-Word Showcase',
    category: 'Cultural',
    caption: 'Student ensembles performing original stage drama and literary showcases.',
    spanClass: 'md:col-span-1 md:row-span-1',
  },
  {
    id: 'gal-film-music',
    src: CAMPUS_MEDIA.societyCardFilmMusic,
    title: 'Hostel Terrace Acoustic & Cinema Session',
    category: 'Film & Music',
    caption: 'Student filmmakers and acoustic musicians capturing twilight campus sessions.',
    spanClass: 'md:col-span-2 md:row-span-1',
  },
  {
    id: 'gal-sports-night',
    src: CAMPUS_MEDIA.societyCardSports,
    title: 'Floodlit Evening Court & Athletics',
    category: 'Sports',
    caption: 'Inter-hall evening fixtures lighting up the campus courts after sunset.',
    spanClass: 'md:col-span-1 md:row-span-1',
  },
  {
    id: 'gal-nitr-arch',
    src: CAMPUS_MEDIA.nitrArchGateway,
    title: 'NIT Rourkela Main Arched Gateway',
    category: 'Campus',
    caption: 'The historic arched entrance welcoming students into the academic avenue.',
    spanClass: 'md:col-span-1 md:row-span-1',
  },
  {
    id: 'gal-workshop',
    src: CAMPUS_MEDIA.eventWorkshop,
    title: 'Embedded Systems Prototyping Workshop',
    category: 'Workshops',
    caption: 'Peer-led electronics and embedded design sprints hosted by student clubs.',
    spanClass: 'md:col-span-1 md:row-span-1',
  },
  {
    id: 'gal-concert',
    src: CAMPUS_MEDIA.eventConcert,
    title: 'Annual Institute Cultural Night',
    category: 'Cultural',
    caption: 'Live concerts, lights, and packed auditorium nights across campus fests.',
    spanClass: 'md:col-span-1 md:row-span-1',
  },
];
