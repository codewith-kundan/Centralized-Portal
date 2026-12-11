/**
 * Centralized replaceable campus photography manifest.
 * Swap any image file in `src/assets/images/` with actual college photography
 * without modifying component code.
 */

import nitrMainBuilding from './images/nitr-main-building.jpg';
import nitrArchGateway from './images/nitr-arch-gateway.jpg';
import societyCardTechnical from './images/society-card-technical.jpg';
import societyCardCultural from './images/society-card-cultural.jpg';
import societyCardFilmMusic from './images/society-card-film-music.jpg';
import societyCardSports from './images/society-card-sports.jpg';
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
  nitrMainBuilding,
  nitrArchGateway,
  societyCardTechnical,
  societyCardCultural,
  societyCardFilmMusic,
  societyCardSports,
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
