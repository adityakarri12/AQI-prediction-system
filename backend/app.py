from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import os
import numpy as np
import random
import re
import time
import pandas as pd

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend communication

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_PATH = os.path.join(BASE_DIR, 'data', 'Air_Pollution.csv')

try:
    AQI_DATAFRAME = pd.read_csv(DATASET_PATH)
except Exception:
    AQI_DATAFRAME = pd.DataFrame()

# CPCB AQI Breakpoints (Low, High, Index_Low, Index_High)
# PM2.5, PM10, NO2, SO2, O3 in µg/m³ | CO in mg/m³
BREAKPOINTS = {
    'pm25': [(0, 30, 0, 50), (30, 60, 51, 100), (60, 90, 101, 200), (90, 120, 201, 300), (120, 250, 301, 400), (250, 500, 401, 500)],
    'pm10': [(0, 50, 0, 50), (50, 100, 51, 100), (100, 250, 101, 200), (250, 350, 201, 300), (350, 430, 301, 400), (430, 600, 401, 500)],
    'no2':  [(0, 40, 0, 50), (40, 80, 51, 100), (80, 180, 101, 200), (180, 280, 201, 300), (280, 400, 301, 400), (400, 1000, 401, 500)],
    'so2':  [(0, 40, 0, 50), (40, 80, 51, 100), (80, 380, 101, 200), (380, 800, 201, 300), (800, 1600, 301, 400), (1600, 2000, 401, 500)],
    'co':   [(0, 1.0, 0, 50), (1.0, 2.0, 51, 100), (2.0, 10, 101, 200), (10, 17, 201, 300), (17, 34, 301, 400), (34, 50, 401, 500)],
    'o3':   [(0, 50, 0, 50), (50, 100, 51, 100), (100, 168, 101, 200), (168, 208, 201, 300), (208, 748, 301, 400), (748, 1000, 401, 500)]
}


def calculate_sub_index(c, bp_list):
    if c <= 0:
        return 0
    if c > bp_list[-1][1]:
        return 500

    for low, high, ilow, ihigh in bp_list:
        if low <= c <= high:
            if high == low:
                return ilow
            return ((ihigh - ilow) / (high - low)) * (c - low) + ilow
    return 0


def calculate_aqi_from_pollutants(pollutants):
    sub_indices = {}
    dominant_pollutant = "None"
    max_aqi = 0

    for name, value in pollutants.items():
        if name not in BREAKPOINTS:
            continue
        idx = calculate_sub_index(float(value), BREAKPOINTS[name])
        sub_indices[name] = round(idx)
        if idx > max_aqi:
            max_aqi = idx
            dominant_pollutant = name

    final_aqi = round(max_aqi)
    category = "Good"
    if final_aqi > 300:
        category = "Highly Risk"
    elif final_aqi > 200:
        category = "Risk"
    elif final_aqi > 100:
        category = "Moderate"
    elif final_aqi > 50:
        category = "Safe"

    return {
        'aqi': final_aqi,
        'category': category,
        'dominant_pollutant': dominant_pollutant,
        'sub_indices': sub_indices,
    }


def category_from_aqi(aqi_value):
    if aqi_value > 300:
        return "Highly Risk"
    if aqi_value > 200:
        return "Risk"
    if aqi_value > 100:
        return "Moderate"
    if aqi_value > 50:
        return "Safe"
    return "Good"

@app.route('/', methods=['GET'])
def health_check():
    return jsonify({'status': 'ok', 'message': 'Backend is running'})

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.json

        # Extract pollutants from request (Ignore missing or invalid values)
        pollutants = {}
        for key in ['pm25', 'pm10', 'no2', 'so2', 'co', 'o3']:
            if key in data:
                try:
                    val = float(data[key])
                    if val >= 0:  # Negative values are invalid
                        pollutants[key] = val
                except (ValueError, TypeError):
                    pass  # Ignore non-numeric values

        result = calculate_aqi_from_pollutants(pollutants)
        return jsonify(result)

    except Exception as e:
        return jsonify({'error': str(e)}), 400


@app.route('/predict-location-aqi', methods=['POST'])
def predict_location_aqi():
    try:
        data = request.json or {}
        lat = data.get('lat')
        lon = data.get('lon')

        if lat is None or lon is None:
            return jsonify({'error': 'Latitude and Longitude are required'}), 400

        om_url = (
            "https://air-quality-api.open-meteo.com/v1/air-quality"
            f"?latitude={lat}&longitude={lon}"
            "&current=us_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone"
        )
        response = requests.get(om_url, timeout=12)

        if response.status_code != 200:
            return jsonify({'error': f'Open-Meteo returned status {response.status_code}'}), 502

        payload = response.json()
        current = payload.get('current', {})
        if not current:
            return jsonify({'error': 'No current data from Open-Meteo'}), 502

        pollutants = {
            'pm25': float(current.get('pm2_5') or 0),
            'pm10': float(current.get('pm10') or 0),
            'no2': float(current.get('nitrogen_dioxide') or 0),
            'so2': float(current.get('sulphur_dioxide') or 0),
            'o3': float(current.get('ozone') or 0),
            'co': round(float(current.get('carbon_monoxide') or 0) / 1000, 3),
        }

        cpcb_result = calculate_aqi_from_pollutants(pollutants)
        open_meteo_aqi = current.get('us_aqi')
        final_aqi = int(open_meteo_aqi) if isinstance(open_meteo_aqi, (int, float)) else cpcb_result['aqi']

        return jsonify({
            'aqi': final_aqi,
            'category': cpcb_result['category'],
            'dominant_pollutant': cpcb_result['dominant_pollutant'],
            'sub_indices': cpcb_result['sub_indices'],
            'pollutants': pollutants,
            'open_meteo_aqi': open_meteo_aqi,
            'data_source': 'Open-Meteo (Current Air Quality)',
        })

    except Exception as e:
        return jsonify({'error': f'Failed location prediction: {str(e)}'}), 500

@app.route('/live-aqi', methods=['GET'])
def live_aqi():
    lat = request.args.get('lat')
    lon = request.args.get('lon')

    if not lat or not lon:
        return jsonify({'error': 'Latitude and Longitude required'}), 400

    try:
        # Open-Meteo API for air quality data
        om_url = f"https://air-quality-api.open-meteo.com/v1/air-quality?latitude={lat}&longitude={lon}&current=us_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone"
        response = requests.get(om_url, timeout=10)

        if response.status_code == 200:
            data = response.json()
            current = data.get('current', {})

            aqi_val = current.get('us_aqi')
            if aqi_val is not None:
                components = {
                    'pm2_5': current.get('pm2_5'),
                    'pm10': current.get('pm10'),
                    'no2': current.get('nitrogen_dioxide'),
                    'so2': current.get('sulphur_dioxide'),
                    'o3': current.get('ozone'),
                    'co': current.get('carbon_monoxide')
                }

                return jsonify({
                    'components': components,
                    'aqi_index': aqi_val,
                    'data_source': 'Open-Meteo (Public Real-time Data)'
                })

        return jsonify({'error': f"Open-Meteo returned status {response.status_code}"}), 500

    except Exception as e:
        return jsonify({'error': f"Failed to fetch data from Open-Meteo: {str(e)}"}), 500

@app.route('/reverse-geocode', methods=['GET'])
def reverse_geocode():
    lat = request.args.get('lat')
    lon = request.args.get('lon')
    
    if not lat or not lon:
        return jsonify({'error': 'Latitude and Longitude required'}), 400

    # User-Agent is required by Nominatim usage policy
    headers = {'User-Agent': 'AirQualityMonitor/1.0'}
    url = f"https://nominatim.openstreetmap.org/reverse?format=json&lat={lat}&lon={lon}"

    try:
        response = requests.get(url, headers=headers)
        data = response.json()
        
        # Standardize city and region for the frontend to prevent incorrect or missing names
        if 'address' in data:
            addr = data['address']
            data['city'] = addr.get('city') or addr.get('town') or addr.get('village') or addr.get('suburb') or addr.get('county') or 'Unknown'
            data['region'] = addr.get('state') or addr.get('region') or 'Unknown'
            
        return jsonify(data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/search-city', methods=['GET'])
def search_city():
    query = request.args.get('q')
    if not query:
        return jsonify({'error': 'Query parameter "q" is required'}), 400

    try:
        # Use Open-Meteo's Geocoding API
        url = f"https://geocoding-api.open-meteo.com/v1/search?name={query}&count=10&language=en&format=json"
        response = requests.get(url, timeout=10)
        
        if response.status_code != 200:
            return jsonify({'error': 'Failed to fetch data from Geocoding API'}), 502

        data = response.json()
        results = data.get('results', [])
        
        # Format the results to be more consistent
        cities = []
        if results:
            for city in results:
                cities.append({
                    'name': city.get('name'),
                    'lat': city.get('latitude'),
                    'lon': city.get('longitude'),
                    'country': city.get('country'),
                    'state': city.get('admin1'),
                })
        
        return jsonify(cities)

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/analytics-rankings', methods=['GET'])
def analytics_rankings():
    if AQI_DATAFRAME.empty:
        return jsonify({'error': 'Dataset not available'}), 500

    level = request.args.get('level', 'city').strip().lower()
    condition = request.args.get('condition', 'top10_polluted').strip().lower()

    valid_levels = {'country': 'country', 'state': 'state', 'city': 'city'}
    if level not in valid_levels:
        return jsonify({'error': 'Invalid level. Use country, state, or city'}), 400

    top_n_map = {
        'top10_polluted': 10,
        'top20_polluted': 20,
        'top10_clean': 10,
        'top20_clean': 20,
    }
    if condition not in top_n_map:
        return jsonify({'error': 'Invalid condition'}), 400

    group_col = valid_levels[level]
    note = ''

    if group_col not in AQI_DATAFRAME.columns:
        if level == 'state':
            group_col = 'city'
            note = 'State column is not present in the dataset; city-level values are used as a proxy.'
        else:
            return jsonify({'error': f"'{group_col}' column not found in dataset"}), 400

    base_cols = [group_col, 'aqi', 'PM2.5', 'PM10', 'NO2', 'SO2', 'O3', 'CO']
    available_cols = [col for col in base_cols if col in AQI_DATAFRAME.columns]
    df = AQI_DATAFRAME[available_cols].copy()

    if 'aqi' not in df.columns:
        return jsonify({'error': 'AQI column missing in dataset'}), 500

    df['aqi'] = pd.to_numeric(df['aqi'], errors='coerce')
    pollutant_cols = [col for col in ['PM2.5', 'PM10', 'NO2', 'SO2', 'O3', 'CO'] if col in df.columns]
    for col in pollutant_cols:
        df[col] = pd.to_numeric(df[col], errors='coerce')

    df = df.dropna(subset=[group_col, 'aqi'])
    if df.empty:
        return jsonify({'error': 'No valid AQI rows found in dataset'}), 500

    aggregation = {'aqi': 'mean'}
    for col in pollutant_cols:
        aggregation[col] = 'mean'

    grouped = (
        df.groupby(group_col, as_index=False)
        .agg(aggregation)
        .rename(columns={'aqi': 'avg_aqi'})
    )
    counts = df.groupby(group_col).size().reset_index(name='samples')
    grouped = grouped.merge(counts, on=group_col, how='left')

    is_polluted = 'polluted' in condition
    grouped = grouped.sort_values(by='avg_aqi', ascending=not is_polluted)
    grouped = grouped.head(top_n_map[condition]).reset_index(drop=True)

    rankings = []
    for idx, row in grouped.iterrows():
        pollutants = {
            'pm25': round(float(row['PM2.5']), 2) if 'PM2.5' in grouped.columns and pd.notna(row.get('PM2.5')) else 0,
            'pm10': round(float(row['PM10']), 2) if 'PM10' in grouped.columns and pd.notna(row.get('PM10')) else 0,
            'no2': round(float(row['NO2']), 2) if 'NO2' in grouped.columns and pd.notna(row.get('NO2')) else 0,
            'so2': round(float(row['SO2']), 2) if 'SO2' in grouped.columns and pd.notna(row.get('SO2')) else 0,
            'o3': round(float(row['O3']), 2) if 'O3' in grouped.columns and pd.notna(row.get('O3')) else 0,
            'co': round(float(row['CO']), 2) if 'CO' in grouped.columns and pd.notna(row.get('CO')) else 0,
        }

        avg_aqi = round(float(row['avg_aqi']), 2)
        rankings.append({
            'rank': idx + 1,
            'name': str(row[group_col]),
            'avg_aqi': avg_aqi,
            'aqi_category': category_from_aqi(avg_aqi),
            'samples': int(row['samples']) if pd.notna(row['samples']) else 0,
            'pollutants': pollutants,
        })

    return jsonify({
        'level': level,
        'condition': condition,
        'count': len(rankings),
        'note': note,
        'rankings': rankings,
    })

@app.route('/location-from-ip', methods=['GET'])
def location_from_ip():
    try:
        # Get the actual client IP instead of the server's IP
        client_ip = request.headers.get('X-Forwarded-For', request.remote_addr)
        if client_ip:
            client_ip = client_ip.split(',')[0].strip()
            
        ip_url = f'https://ipinfo.io/{client_ip}/json' if client_ip and client_ip != '127.0.0.1' else 'https://ipinfo.io/json'

        # Use a different reliable IP geolocation service
        response = requests.get(ip_url, timeout=5)
        if response.status_code == 200:
            data = response.json()
            if 'loc' in data:
                lat, lon = data['loc'].split(',')
                data['lat'] = float(lat)
                data['lon'] = float(lon)
            return jsonify(data)
        return jsonify({'error': 'Failed to fetch location from IP'}), 500
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
