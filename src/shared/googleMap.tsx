import { GoogleMapProps, GoogleRouteProps } from "@/types/googleMap";

export default function GoogleMap({
    src,
    height = "400px",
    className,
    pickupLat,
    pickupLng,
    dropoffLat,
    dropoffLng,
}: GoogleMapProps & Partial<GoogleRouteProps>) {
    const origin = `${pickupLat},${pickupLng}`;
    const destination = `${dropoffLat},${dropoffLng}`;

    // const mapUrl = `https://www.google.com/maps/dir/?output=embed&saddr=${origin}&daddr=${destination}`;
    return (
        <div
            className={ `w-full overflow-hidden rounded-xl ${className ?? ""}` }
            style={ { height } }
        >
            <iframe
                src={ src }
                className="h-full w-full border-0"
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                title="Google Maps Location"
            />
        </div>
    );
}