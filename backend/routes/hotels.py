from fastapi import APIRouter, Query
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/hotels", tags=["hotels"])

AGODA_CID = "1827032"
TRAVELPAYOUTS_MARKER = "338014"


def agoda_link(hotel_slug: str, city_slug: str, country_code: str) -> str:
    return f"https://www.agoda.com/{hotel_slug}/hotel/{city_slug}-{country_code}.html?cid={AGODA_CID}"


@router.get("/deals")
async def get_hotel_deals():
    """Get curated hotel deals with Agoda affiliate links."""
    deals = [
        {
            "name": "Mandarin Oriental Bangkok",
            "location": "Bangkok, Thailand",
            "stars": 5,
            "price": 349,
            "originalPrice": 520,
            "discount": 33,
            "image": "https://images.unsplash.com/photo-1602693680104-b8ae3138c22b?w=600",
            "partner": "Agoda",
            "link": agoda_link("mandarin-oriental-bangkok", "bangkok", "th"),
        },
        {
            "name": "The Ritz-Carlton, Bali",
            "location": "Bali, Indonesia",
            "stars": 5,
            "price": 459,
            "originalPrice": 680,
            "discount": 32,
            "image": "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600",
            "partner": "Agoda",
            "link": agoda_link("ritz-carlton-bali", "bali", "id"),
        },
        {
            "name": "Park Hyatt Tokyo",
            "location": "Tokyo, Japan",
            "stars": 5,
            "price": 539,
            "originalPrice": 750,
            "discount": 28,
            "image": "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=600",
            "partner": "Trip.com",
            "link": "https://trip.tpm.li/Rj1jLSiq",
        },
        {
            "name": "Marina Bay Sands",
            "location": "Singapore",
            "stars": 5,
            "price": 419,
            "originalPrice": 590,
            "discount": 29,
            "image": "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=600",
            "partner": "Agoda",
            "link": agoda_link("marina-bay-sands", "singapore", "sg"),
        },
        {
            "name": "Burj Al Arab Jumeirah",
            "location": "Dubai, UAE",
            "stars": 5,
            "price": 899,
            "originalPrice": 1200,
            "discount": 25,
            "image": "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600",
            "partner": "Agoda",
            "link": agoda_link("burj-al-arab-jumeirah", "dubai", "ae"),
        },
        {
            "name": "Soneva Fushi",
            "location": "Maldives",
            "stars": 5,
            "price": 1299,
            "originalPrice": 1800,
            "discount": 28,
            "image": "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=600",
            "partner": "Trip.com",
            "link": "https://trip.tpm.li/Rj1jLSiq",
        },
    ]
    return {"success": True, "deals": deals}


@router.get("/search-link")
async def get_hotel_search_link(
    destination: str = Query(..., description="Destination city"),
    check_in: str = Query(..., description="Check-in YYYY-MM-DD"),
    check_out: str = Query(..., description="Check-out YYYY-MM-DD"),
    rooms: int = Query(default=1),
    adults: int = Query(default=2),
):
    """Generate Agoda hotel search affiliate link."""
    url = (
        f"https://www.agoda.com/search?"
        f"city={destination}"
        f"&checkIn={check_in}"
        f"&checkOut={check_out}"
        f"&rooms={rooms}"
        f"&adults={adults}"
        f"&cid={AGODA_CID}"
    )
    return {"success": True, "url": url}
