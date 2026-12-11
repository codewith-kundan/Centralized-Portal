import { CAMPUS_MEDIA } from '../assets/media';

export type GalleryCategory =
  | 'All'
  | 'Festivals'
  | 'Hackathons'
  | 'Sports'
  | 'Cultural'
  | 'Workshops'
  | 'Campus';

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
    id: 'gal-1',
    src: CAMPUS_MEDIA.eventConcert,
    title: 'Annual Fest Night Stage (Sample)',
    category: 'Festivals',
    caption: 'Live student performances and theatrical lighting during the campus annual cultural festival.',
    spanClass: 'md:col-span-2 md:row-span-2',
  },
  {
    id: 'gal-2',
    src: CAMPUS_MEDIA.heroCultural,
    title: 'Classical Bansuri Recital (Sample)',
    category: 'Cultural',
    caption: 'An evening of Indian classical music in the main campus auditorium.',
    spanClass: 'md:col-span-1 md:row-span-2',
  },
  {
    id: 'gal-3',
    src: CAMPUS_MEDIA.eventWorkshop,
    title: 'Autonomous Robotics Lab (Sample)',
    category: 'Workshops',
    caption: 'Students calibrating flight controllers and sensors during a weekend technical lab.',
    spanClass: 'md:col-span-1 md:row-span-1',
  },
  {
    id: 'gal-4',
    src: CAMPUS_MEDIA.heroDance,
    title: 'Classical Stage Performance (Sample)',
    category: 'Cultural',
    caption: 'Odissi classical dance choreography presented during the cultural showcase.',
    spanClass: 'md:col-span-1 md:row-span-2',
  },
  {
    id: 'gal-5',
    src: CAMPUS_MEDIA.campusBasketball,
    title: 'Floodlit Basketball Court (Sample)',
    category: 'Sports',
    caption: 'Evening matches under campus floodlights at the outdoor sports complex.',
    spanClass: 'md:col-span-2 md:row-span-1',
  },
  {
    id: 'gal-6',
    src: CAMPUS_MEDIA.heroTechfest,
    title: 'Technical Fest Main Stage (Sample)',
    category: 'Festivals',
    caption: 'Atmospheric stage lighting prior to keynote demonstrations and live showcases.',
    spanClass: 'md:col-span-1 md:row-span-1',
  },
  {
    id: 'gal-7',
    src: CAMPUS_MEDIA.heroSports,
    title: 'Inter-Hostel Football Match (Sample)',
    category: 'Sports',
    caption: 'Afternoon match action across the student sports grounds.',
    spanClass: 'md:col-span-1 md:row-span-1',
  },
  {
    id: 'gal-8',
    src: CAMPUS_MEDIA.societyTechnical,
    title: 'Late-Night Build Sprint (Sample)',
    category: 'Hackathons',
    caption: 'Software architecture and overnight debugging during a 24-hour student hackathon.',
    spanClass: 'md:col-span-1 md:row-span-1',
  },
  {
    id: 'gal-9',
    src: CAMPUS_MEDIA.heroCampus,
    title: 'Student Activity Centre Facade (Sample)',
    category: 'Campus',
    caption: 'Golden afternoon light along the academic colonnade and student pathways.',
    spanClass: 'md:col-span-2 md:row-span-1',
  },
  {
    id: 'gal-10',
    src: CAMPUS_MEDIA.societyLiterary,
    title: 'Seminar & Debate Hall (Sample)',
    category: 'Workshops',
    caption: 'Student speakers engaging a packed seminar room during a literary society session.',
    spanClass: 'md:col-span-1 md:row-span-1',
  },
];
