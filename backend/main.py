from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os
import requests

load_dotenv()

API_KEY = os.getenv("API_KEY")

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/oil-prices")
def oil_prices(
    days: int = 30,
    series: str = "RWTC"
):

    url = (
        "https://api.eia.gov/v2/petroleum/pri/spt/data/"
        f"?api_key={API_KEY}"
        "&frequency=daily"
        "&data[]=value"
        f"&facets[series][]={series}"
        "&sort[0][column]=period"
        "&sort[0][direction]=desc"
        "&offset=0"
        f"&length={days}"
    )

    response = requests.get(url)
    response.raise_for_status()

    json_data = response.json()

    raw_data = json_data["response"]["data"]

    data = [
        {
            "date": item["period"],
            "price": float(item["value"])
        }
        for item in reversed(raw_data)
    ]

    if not data:
        return {
            "series": "WTI" if series == "RWTC" else "Brent",
            "days": days,
            "currentPrice": 0,
            "minPrice": 0,
            "maxPrice": 0,
            "averagePrice": 0,
            "count": 0,
            "data": []
        }

    prices = [item["price"] for item in data]

    return {
        "series": "WTI" if series == "RWTC" else "Brent",
        "days": days,
        "currentPrice": prices[-1],
        "minPrice": min(prices),
        "maxPrice": max(prices),
        "averagePrice": round(sum(prices) / len(prices), 2),
        "count": len(prices),
        "data": data
    }