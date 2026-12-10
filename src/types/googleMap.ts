export interface GoogleMapProps {
  src: string;
  height?: string;
  className?: string;
}

export interface GoogleRouteProps {
  pickupLat: number;
  pickupLng: number;
  dropoffLat: number;
  dropoffLng: number;
}