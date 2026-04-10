from fastapi import APIRouter, Query, HTTPException
import httpx
import logging
from typing import Optional
from datetime import datetime, timedelta

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/flights", tags=["flights"])

# Travelpayouts configuration
TRAVELPAYOUTS_TOKEN = "8fea19c0835b386e14d73d698bdb0b28"
TRAVELPAYOUTS_MARKER = "338014"
TRAVELPAYOUTS_BASE = "https://api.travelpayouts.com"

# Airline names mapping
AIRLINE_NAMES = {
    "QR": "Qatar Airways",
    "EK": "Emirates",
    "EY": "Etihad Airways",
    "TK": "Turkish Airlines",
    "SV": "Saudia",
    "GF": "Gulf Air",
    "AI": "Air India",
    "6E": "IndiGo",
    "WY": "Oman Air",
    "MS": "EgyptAir",
    "FZ": "flydubai",
    "G9": "Air Arabia",
    "BA": "British Airways",
    "LH": "Lufthansa",
    "SQ": "Singapore Airlines",
    "CX": "Cathay Pacific",
    "JL": "Japan Airlines",
    "TG": "Thai Airways",
    "MH": "Malaysia Airlines",
    "UL": "SriLankan Airlines",
    "KU": "Kuwait Airways",
    "KE": "Korean Air",
    "NH": "ANA",
}

# City/Destination info
CITY_NAMES = {
    "DXB": {"city": "Dubai", "country": "UAE"},
    "BOM": {"city": "Mumbai", "country": "India"},
    "DEL": {"city": "Delhi", "country": "India"},
    "BKK": {"city": "Bangkok", "country": "Thailand"},
    "SIN": {"city": "Singapore", "country": "Singapore"},
    "LHR": {"city": "London", "country": "UK"},
    "IST": {"city": "Istanbul", "country": "Turkey"},
    "CAI": {"city": "Cairo", "country": "Egypt"},
    "KUL": {"city": "Kuala Lumpur", "country": "Malaysia"},
    "MLE": {"city": "Male", "country": "Maldives"},
    "BAH": {"city": "Bahrain", "country": "Bahrain"},
    "KWI": {"city": "Kuwait", "country": "Kuwait"},
    "RUH": {"city": "Riyadh", "country": "Saudi Arabia"},
    "JED": {"city": "Jeddah", "country": "Saudi Arabia"},
    "COK": {"city": "Kochi", "country": "India"},
    "CMB": {"city": "Colombo", "country": "Sri Lanka"},
    "CDG": {"city": "Paris", "country": "France"},
    "NRT": {"city": "Tokyo", "country": "Japan"},
    "MCT": {"city": "Muscat", "country": "Oman"},
    "AMD": {"city": "Ahmedabad", "country": "India"},
    "HYD": {"city": "Hyderabad", "country": "India"},
    "CCJ": {"city": "Calicut", "country": "India"},
    "TRV": {"city": "Trivandrum", "country": "India"},
    "MAA": {"city": "Chennai", "country": "India"},
    "BLR": {"city": "Bangalore", "country": "India"},
    "DAC": {"city": "Dhaka", "country": "Bangladesh"},
    "KTM": {"city": "Kathmandu", "country": "Nepal"},
    "MOW": {"city": "Moscow", "country": "Russia"},
    "TAS": {"city": "Tashkent", "country": "Uzbekistan"},
    "EBB": {"city": "Entebbe", "country": "Uganda"},
    "GYD": {"city": "Baku", "country": "Azerbaijan"},
    "BAK": {"city": "Baku", "country": "Azerbaijan"},
    "THR": {"city": "Tehran", "country": "Iran"},
    "IKA": {"city": "Tehran", "country": "Iran"},
    "LED": {"city": "St. Petersburg", "country": "Russia"},
    "ALA": {"city": "Almaty", "country": "Kazakhstan"},
    "NQZ": {"city": "Astana", "country": "Kazakhstan"},
    "TBS": {"city": "Tbilisi", "country": "Georgia"},
    "EVN": {"city": "Yerevan", "country": "Armenia"},
    "JNB": {"city": "Johannesburg", "country": "South Africa"},
    "CPT": {"city": "Cape Town", "country": "South Africa"},
    "MNL": {"city": "Manila", "country": "Philippines"},
    "HAN": {"city": "Hanoi", "country": "Vietnam"},
    "SGN": {"city": "Ho Chi Minh City", "country": "Vietnam"},
    "PEK": {"city": "Beijing", "country": "China"},
    "PVG": {"city": "Shanghai", "country": "China"},
    "HKG": {"city": "Hong Kong", "country": "China"},
    "ICN": {"city": "Seoul", "country": "South Korea"},
    "SYD": {"city": "Sydney", "country": "Australia"},
    "JFK": {"city": "New York", "country": "USA"},
    "LAX": {"city": "Los Angeles", "country": "USA"},
    "FRA": {"city": "Frankfurt", "country": "Germany"},
    "AMS": {"city": "Amsterdam", "country": "Netherlands"},
    "BCN": {"city": "Barcelona", "country": "Spain"},
    "FCO": {"city": "Rome", "country": "Italy"},
    "ZRH": {"city": "Zurich", "country": "Switzerland"},
    "LKO": {"city": "Lucknow", "country": "India"},
    "SHJ": {"city": "Sharjah", "country": "UAE"},
    "AER": {"city": "Sochi", "country": "Russia"},
    "WAW": {"city": "Warsaw", "country": "Poland"},
    "TUN": {"city": "Tunis", "country": "Tunisia"},
    "MSQ": {"city": "Minsk", "country": "Belarus"},
    "BSZ": {"city": "Batangas", "country": "Philippines"},
    "AUH": {"city": "Abu Dhabi", "country": "UAE"},
    "ATQ": {"city": "Amritsar", "country": "India"},
    "MEL": {"city": "Melbourne", "country": "Australia"},
    "LHE": {"city": "Lahore", "country": "Pakistan"},
    "BEY": {"city": "Beirut", "country": "Lebanon"},
    "AMM": {"city": "Amman", "country": "Jordan"},
}

# Destination images from flydoha.qa
DESTINATION_IMAGES = {
    "DXB": "https://flydoha.qa/img_city/DXB-new.jpg",
    "BOM": "https://flydoha.qa/img_city/BOM-new.jpg",
    "DEL": "https://flydoha.qa/img_city/DEL-new.jpg",
    "BKK": "https://flydoha.qa/img_city/BKK-new.jpg",
    "SIN": "https://flydoha.qa/img_city/SIN-new.jpg",
    "LHR": "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=400",
    "IST": "https://flydoha.qa/img_city/IST-new.jpg",
    "CAI": "https://flydoha.qa/img_city/CAI-new.jpg",
    "KUL": "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?w=400",
    "MLE": "https://flydoha.qa/img_city/MLE-new.jpg",
    "CDG": "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400",
    "NRT": "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400",
    "BAH": "https://flydoha.qa/img_city/BAH-new.jpg",
    "KWI": "https://flydoha.qa/img_city/KWI-new.jpg",
    "RUH": "https://flydoha.qa/img_city/RUH-new.jpg",
    "JED": "https://flydoha.qa/img_city/JED-new.jpg",
    "COK": "https://flydoha.qa/img_city/COK-new.jpg",
    "CMB": "https://flydoha.qa/img_city/CMB-new.jpg",
    "MCT": "https://flydoha.qa/img_city/MCT-new.jpg",
    "MOW": "https://images.unsplash.com/photo-1513326738677-b964603b136d?w=400",
    "TAS": "https://images.unsplash.com/photo-1596484552834-6a58f850e0a1?w=400",
    "EBB": "https://images.unsplash.com/photo-1597639463221-2e1f2b8af517?w=400",
    "GYD": "https://images.unsplash.com/photo-1603027087452-f54686543825?w=400",
    "THR": "https://images.unsplash.com/photo-1565711561500-49678a10a63f?w=400",
    "IKA": "https://images.unsplash.com/photo-1565711561500-49678a10a63f?w=400",
    "LED": "https://images.unsplash.com/photo-1556610961-2fecc5927173?w=400",
    "ALA": "https://images.unsplash.com/photo-1562785584-6f8e7b69e7b4?w=400",
    "NQZ": "https://images.unsplash.com/photo-1562785584-6f8e7b69e7b4?w=400",
    "TBS": "https://images.unsplash.com/photo-1565008576549-57569a49371d?w=400",
    "EVN": "https://images.unsplash.com/photo-1559734840-f9509ee5677f?w=400",
    "AMD": "https://flydoha.qa/img_city/AMD-new.jpg",
    "HYD": "https://flydoha.qa/img_city/HYD-new.jpg",
    "CCJ": "https://flydoha.qa/img_city/CCJ-new.jpg",
    "TRV": "https://flydoha.qa/img_city/TRV-new.jpg",
    "MAA": "https://flydoha.qa/img_city/MAA-new.jpg",
    "BLR": "https://flydoha.qa/img_city/BLR-new.jpg",
    "DAC": "https://flydoha.qa/img_city/DAC-new.jpg",
    "KTM": "https://flydoha.qa/img_city/KTM-new.jpg",
    "DMM": "https://flydoha.qa/img_city/DMM-new.jpg",
    "ISB": "https://flydoha.qa/img_city/ISB-new.jpg",
    "KHI": "https://flydoha.qa/img_city/KHI-new.jpg",
    "GOI": "https://flydoha.qa/img_city/GOI-new.jpg",
    "CCU": "https://flydoha.qa/img_city/CCU-new.jpg",
    "NBO": "https://flydoha.qa/img_city/NBO-new.jpg",
    "MNL": "https://flydoha.qa/img_city/MNL-new.jpg",
    "BEY": "https://flydoha.qa/img_city/BEY-new.jpg",
    "AMM": "https://flydoha.qa/img_city/AMM-new.jpg",
    "LHE": "https://flydoha.qa/img_city/LHE-new.jpg",
    "LKO": "https://images.unsplash.com/photo-1548013146-72479768bada?w=400",
    "SHJ": "https://flydoha.qa/img_city/SHJ-new.jpg",
    "AER": "https://flydoha.qa/img_city/AER-new.jpg",
    "WAW": "https://images.unsplash.com/photo-1519197924294-4ba991a11128?w=400",
    "TUN": "https://images.unsplash.com/photo-1572953109213-3be62398eb95?w=400",
    "MSQ": "https://flydoha.qa/img_city/MSQ-new.jpg",
    "BSZ": "https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?w=400",
    "AUH": "https://flydoha.qa/img_city/AUH-new.jpg",
    "ATQ": "https://flydoha.qa/img_city/ATQ-new.jpg",
    "MEL": "https://flydoha.qa/img_city/MEL-new.jpg",
    "EBB": "https://flydoha.qa/img_city/EBB-new.jpg",
    "GYD": "https://flydoha.qa/img_city/BAK-new.jpg",
    "ALA": "https://flydoha.qa/img_city/ALA-new.jpg",
    "NQZ": "https://flydoha.qa/img_city/NQZ-new.jpg",
    "TSE": "https://flydoha.qa/img_city/TSE-new.jpg",
}

DEFAULT_IMAGE = "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=400"


def get_airline_name(code: str) -> str:
    return AIRLINE_NAMES.get(code, code or "Multiple Airlines")


def get_destination_image(code: str) -> str:
    return DESTINATION_IMAGES.get(code, DEFAULT_IMAGE)


@router.get("/autocomplete")
async def autocomplete_cities(
    term: str = Query(..., min_length=1, description="Search term"),
    locale: str = Query("en", description="Language locale"),
):
    """Autocomplete airports and cities from Travelpayouts."""
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            response = await client.get(
                "https://autocomplete.travelpayouts.com/places2",
                params={
                    "term": term,
                    "locale": locale,
                    "types[]": ["city", "airport"],
                },
            )
            if response.status_code == 200:
                raw = response.json()
                results = []
                seen_codes = set()
                for item in raw:
                    code = item.get("code", "")
                    if not code or code in seen_codes:
                        continue
                    seen_codes.add(code)
                    city_name = item.get("name", "")
                    country = item.get("country_name", "")
                    item_type = item.get("type", "")
                    results.append({
                        "code": code,
                        "name": city_name,
                        "country": country,
                        "type": item_type,
                        "display": f"{city_name} ({code})" if city_name else code,
                    })
                logger.info(f"Autocomplete for '{term}': {len(results)} results")
                return results[:10]
            else:
                logger.warning(f"Autocomplete API error: {response.status_code}")
                # Fallback to local CITY_NAMES
                return _local_search(term)
    except Exception as e:
        logger.error(f"Autocomplete error: {e}")
        return _local_search(term)


def _local_search(term: str):
    """Fallback local search using CITY_NAMES dict."""
    term_lower = term.lower()
    results = []
    for code, info in CITY_NAMES.items():
        city = info["city"]
        country = info["country"]
        if (term_lower in city.lower() or
            term_lower in country.lower() or
            term_lower in code.lower()):
            results.append({
                "code": code,
                "name": city,
                "country": country,
                "type": "city",
                "display": f"{city} ({code})",
            })
    return results[:10]


def generate_flight_deeplink(origin: str, destination: str, depart_date: str = None, return_date: str = None) -> str:
    """Generate Aviasales affiliate deep link."""
    if depart_date:
        try:
            dt = datetime.strptime(depart_date, "%Y-%m-%d")
            depart_str = dt.strftime("%d%m")
        except Exception:
            depart_str = datetime.now().strftime("%d%m")
    else:
        depart_str = datetime.now().strftime("%d%m")
    
    return_str = ""
    if return_date:
        try:
            rt = datetime.strptime(return_date, "%Y-%m-%d")
            return_str = rt.strftime("%d%m")
        except Exception:
            return_str = ""
    
    search_params = f"{origin}{depart_str}{destination}{return_str}1"
    return f"https://www.aviasales.com/search/{search_params}?marker={TRAVELPAYOUTS_MARKER}"


async def try_api_call(endpoint: str, params: dict) -> dict:
    """Try Travelpayouts API call with both auth methods."""
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            # Try with token as query param first
            params_with_token = {**params, "token": TRAVELPAYOUTS_TOKEN}
            response = await client.get(
                f"{TRAVELPAYOUTS_BASE}{endpoint}",
                params=params_with_token,
            )
            
            if response.status_code == 200:
                return response.json()
            
            # Try with header
            response = await client.get(
                f"{TRAVELPAYOUTS_BASE}{endpoint}",
                params=params,
                headers={"X-Access-Token": TRAVELPAYOUTS_TOKEN},
            )
            
            if response.status_code == 200:
                return response.json()
            
            logger.warning(f"API call to {endpoint} failed with status {response.status_code}")
            return None
    except Exception as e:
        logger.error(f"API error for {endpoint}: {e}")
        return None


def get_curated_flight_deals(origin: str = "DOH") -> list:
    """Return curated flight deals with real affiliate links from Doha."""
    deals = [
        {"dest": "DXB", "airline": "QR", "price": 89, "discount": 25},
        {"dest": "BKK", "airline": "QR", "price": 489, "discount": 30},
        {"dest": "LHR", "airline": "QR", "price": 599, "discount": 22},
        {"dest": "SIN", "airline": "QR", "price": 449, "discount": 28},
        {"dest": "MLE", "airline": "QR", "price": 399, "discount": 35},
        {"dest": "IST", "airline": "TK", "price": 349, "discount": 20},
        {"dest": "BOM", "airline": "QR", "price": 199, "discount": 32},
        {"dest": "CDG", "airline": "QR", "price": 549, "discount": 18},
        {"dest": "NRT", "airline": "QR", "price": 699, "discount": 15},
        {"dest": "CAI", "airline": "MS", "price": 279, "discount": 24},
        {"dest": "DEL", "airline": "AI", "price": 219, "discount": 27},
        {"dest": "KUL", "airline": "MH", "price": 429, "discount": 22},
    ]
    
    result = []
    for d in deals:
        city_info = CITY_NAMES.get(d["dest"], {"city": d["dest"], "country": "Unknown"})
        result.append({
            "origin": origin,
            "destination": d["dest"],
            "airline": get_airline_name(d["airline"]),
            "price": d["price"],
            "discount": d["discount"],
            "image": get_destination_image(d["dest"]),
            "link": generate_flight_deeplink(origin, d["dest"]),
            "cityInfo": city_info,
        })
    return result


@router.get("/deals")
async def get_flight_deals(
    origin: str = Query(default="DOH", description="Origin IATA code"),
    currency: str = Query(default="USD", description="Currency"),
    limit: int = Query(default=10, description="Max results")
):
    """Get flight deals — tries live API first, falls back to curated data."""
    # Try live API
    api_data = await try_api_call(
        "/v2/prices/latest",
        {
            "origin": origin,
            "currency": currency,
            "period_type": "year",
            "page": 1,
            "limit": limit,
            "sorting": "route",
            "unique": "true",
            "show_to_affiliates": "true",
        }
    )
    
    if api_data and api_data.get("success") and api_data.get("data"):
        deals = []
        seen = set()
        for ticket in api_data["data"]:
            dest = ticket.get("destination", "")
            if dest in seen:
                continue
            seen.add(dest)
            
            price = ticket.get("value", 0)
            airline_code = ticket.get("airline", "")
            depart_date = ticket.get("depart_date", "")
            return_date = ticket.get("return_date", "")
            
            city_info = CITY_NAMES.get(dest, {"city": dest, "country": "Unknown"})
            deals.append({
                "origin": origin,
                "destination": dest,
                "airline": get_airline_name(airline_code),
                "price": price,
                "discount": max(10, min(40, int((1 - price / (price * 1.3)) * 100))),
                "image": get_destination_image(dest),
                "link": generate_flight_deeplink(origin, dest, depart_date, return_date),
                "cityInfo": city_info,
            })
        
        if deals:
            logger.info(f"Returning {len(deals)} live API flight deals")
            return {"success": True, "deals": deals[:limit], "source": "api"}
    
    # Fallback to curated data
    curated = get_curated_flight_deals(origin)
    logger.info(f"Returning {len(curated[:limit])} curated flight deals")
    return {"success": True, "deals": curated[:limit], "source": "curated"}


@router.get("/search")
async def search_flights(
    origin: str = Query(..., description="Origin IATA code"),
    destination: str = Query(..., description="Destination IATA code"),
    depart_date: Optional[str] = Query(None, description="Departure date YYYY-MM-DD"),
    return_date: Optional[str] = Query(None, description="Return date YYYY-MM-DD"),
    currency: str = Query(default="USD", description="Currency"),
):
    """Search flights — tries API, generates affiliate redirect link."""
    results = []
    
    # Try /v1/prices/cheap API
    params = {
        "origin": origin.upper(),
        "destination": destination.upper(),
        "currency": currency,
    }
    if depart_date:
        params["depart_date"] = depart_date[:7]  # YYYY-MM
    if return_date:
        params["return_date"] = return_date[:7]
    
    api_data = await try_api_call("/v1/prices/cheap", params)
    
    if api_data and api_data.get("data"):
        dest_data = api_data["data"].get(destination.upper(), {})
        for stop_key, ticket in dest_data.items():
            if not isinstance(ticket, dict):
                continue
            price = ticket.get("price", 0)
            airline_code = ticket.get("airline", "")
            departure_at = ticket.get("departure_at", "")
            return_at = ticket.get("return_at", "")
            transfers = int(stop_key) if str(stop_key).isdigit() else 0
            
            dep_time = "--:--"
            dep_date_str = ""
            if departure_at:
                try:
                    dep_dt = datetime.fromisoformat(departure_at.replace("Z", "+00:00"))
                    dep_time = dep_dt.strftime("%H:%M")
                    dep_date_str = dep_dt.strftime("%Y-%m-%d")
                except Exception:
                    pass
            
            results.append({
                "origin": origin.upper(),
                "destination": destination.upper(),
                "airline": get_airline_name(airline_code),
                "airlineCode": airline_code,
                "price": price,
                "departureTime": dep_time,
                "arrivalTime": "--:--",
                "departDate": dep_date_str,
                "stops": transfers,
                "link": generate_flight_deeplink(origin.upper(), destination.upper(), depart_date, return_date),
            })
    
    # Also try v2/prices/latest
    if not results:
        params2 = {
            "origin": origin.upper(),
            "destination": destination.upper(),
            "currency": currency,
            "sorting": "price",
            "limit": 30,
        }
        if depart_date:
            params2["depart_date"] = depart_date
        
        api_data2 = await try_api_call("/v2/prices/latest", params2)
        
        if api_data2 and api_data2.get("success") and api_data2.get("data"):
            for ticket in api_data2["data"]:
                dest = ticket.get("destination", "")
                orig = ticket.get("origin", "")
                
                # Filter relevant results
                if dest.upper() != destination.upper() or orig.upper() != origin.upper():
                    continue
                
                price = ticket.get("value", 0)
                airline_code = ticket.get("airline", "")
                dep_date_val = ticket.get("depart_date", "")
                ret_date_val = ticket.get("return_date", "")
                transfers = ticket.get("number_of_changes", 0)
                
                results.append({
                    "origin": origin.upper(),
                    "destination": destination.upper(),
                    "airline": get_airline_name(airline_code),
                    "airlineCode": airline_code,
                    "price": price,
                    "departureTime": "--:--",
                    "arrivalTime": "--:--",
                    "departDate": dep_date_val,
                    "stops": transfers,
                    "link": generate_flight_deeplink(origin.upper(), destination.upper(), dep_date_val, ret_date_val),
                })
    
    results.sort(key=lambda x: x["price"])
    
    # Always provide the booking link with affiliate marker
    booking_link = generate_flight_deeplink(origin.upper(), destination.upper(), depart_date, return_date)
    
    source = "api" if results else "redirect"
    
    logger.info(f"Search returned {len(results)} results for {origin}->{destination} (source: {source})")
    return {
        "success": True,
        "results": results[:15],
        "total": len(results),
        "source": source,
        "bookingLink": booking_link,
    }


@router.get("/destinations")
async def get_popular_destinations(
    origin: str = Query(default="DOH", description="Origin IATA code"),
    currency: str = Query(default="USD", description="Currency"),
):
    """Get popular destinations from an origin city."""
    # Try API
    api_data = await try_api_call(
        "/v1/city-directions",
        {"origin": origin, "currency": currency}
    )
    
    if api_data and isinstance(api_data, dict):
        # Handle the {data: {CODE: {...}}} format from /v1/city-directions
        routes_data = api_data.get("data", api_data)
        
        if isinstance(routes_data, dict) and len(routes_data) > 0:
            destinations = []
            for code, info in routes_data.items():
                if not isinstance(info, dict):
                    continue
                city_info = CITY_NAMES.get(code, {"city": code, "country": "Unknown"})
                price = info.get("price")
                airline_code = info.get("airline", "")
                depart_date = ""
                if info.get("departure_at"):
                    try:
                        dt = datetime.fromisoformat(info["departure_at"].replace("Z", "+00:00"))
                        depart_date = dt.strftime("%Y-%m-%d")
                    except Exception:
                        pass
                destinations.append({
                    "city": city_info["city"],
                    "country": city_info["country"],
                    "code": code,
                    "image": get_destination_image(code),
                    "price": price,
                    "airline": get_airline_name(airline_code),
                    "link": generate_flight_deeplink(origin, code, depart_date),
                })
            
            if destinations:
                logger.info(f"Returning {len(destinations)} API destinations")
                return {"success": True, "destinations": destinations, "source": "api"}
    
    # Fallback to curated destinations
    curated_destinations = [
        {"city": "Dubai", "country": "UAE", "code": "DXB", "price": 89},
        {"city": "Mumbai", "country": "India", "code": "BOM", "price": 199},
        {"city": "Bangkok", "country": "Thailand", "code": "BKK", "price": 489},
        {"city": "London", "country": "UK", "code": "LHR", "price": 599},
        {"city": "Singapore", "country": "Singapore", "code": "SIN", "price": 449},
        {"city": "Istanbul", "country": "Turkey", "code": "IST", "price": 349},
        {"city": "Cairo", "country": "Egypt", "code": "CAI", "price": 279},
        {"city": "Male", "country": "Maldives", "code": "MLE", "price": 399},
        {"city": "Delhi", "country": "India", "code": "DEL", "price": 219},
        {"city": "Kuala Lumpur", "country": "Malaysia", "code": "KUL", "price": 429},
        {"city": "Paris", "country": "France", "code": "CDG", "price": 549},
        {"city": "Tokyo", "country": "Japan", "code": "NRT", "price": 699},
    ]
    
    for d in curated_destinations:
        d["image"] = get_destination_image(d["code"])
        d["link"] = generate_flight_deeplink(origin, d["code"])
    
    logger.info(f"Returning {len(curated_destinations)} curated destinations")
    return {"success": True, "destinations": curated_destinations, "source": "curated"}


@router.get("/booking-link")
async def get_booking_link(
    origin: str = Query(..., description="Origin IATA code"),
    destination: str = Query(..., description="Destination IATA code"),
    depart_date: Optional[str] = Query(None, description="Departure date YYYY-MM-DD"),
    return_date: Optional[str] = Query(None, description="Return date YYYY-MM-DD"),
):
    """Generate an Aviasales affiliate booking link."""
    link = generate_flight_deeplink(origin.upper(), destination.upper(), depart_date, return_date)
    return {"success": True, "url": link}
