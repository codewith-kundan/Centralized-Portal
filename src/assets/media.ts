/**
 * Centralized replaceable campus photography manifest.
 * Swap any image file in `src/assets/images/` with actual college photography
 * without modifying component code.
 */

import heroCampus from './images/hero-campus.jpg';
import heroTechfest from './images/hero-techfest.jpg';
import heroSports from './images/hero-sports.jpg';
import heroCultural from './images/hero-cultural.jpg';
import heroDance from './images/hero-dance.jpg';
import societyTechnical from './images/society-technical.jpg';
import societyLiterary from './images/society-literary.jpg';
import societyEntrepreneurship from './images/society-entrepreneurship.jpg';
import societyOutreach from './images/society-outreach.jpg';
import societyPhotography from './images/society-photography.jpg';
import eventWorkshop from './images/event-workshop.jpg';
import eventConcert from './images/event-concert.jpg';
import campusBasketball from './images/campus-basketball.jpg';
import campusTwilight from './images/campus-twilight.jpg';

export const CAMPUS_MEDIA = {
  heroCampus,
  heroTechfest,
  heroSports,
  heroCultural,
  heroDance,
  societyTechnical,
  societyLiterary,
  societyEntrepreneurship,
  societyOutreach,
  societyPhotography,
  eventWorkshop,
  eventConcert,
  campusBasketball,
  campusTwilight,
} as const;

export type CampusMediaKey = keyof typeof CAMPUS_MEDIA;
