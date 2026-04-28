import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
import joblib
import os

# Define paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, 'data', 'Air_Pollution.csv')
MODEL_PATH = os.path.join(BASE_DIR, 'model.pkl')

def get_sub_index(value, breakpoints):
    if value <= 0: return 0
    if breakpoints and value > breakpoints[-1][1]: return 500  # Cap at 500
    for low, high, i_low, i_high in breakpoints:
        if low <= value <= high:
            return round(((i_high - i_low) / (high - low)) * (value - low) + i_low)
    return 0

def calculate_aqi(row):
    # Breakpoints (low, high, i_low, i_high)
    pm25_bp = [(0, 30, 0, 50), (30, 60, 51, 100), (60, 90, 101, 200), (90, 120, 201, 300), (120, 250, 301, 400), (250, 500, 401, 500)]
    pm10_bp = [(0, 50, 0, 50), (50, 100, 51, 100), (100, 250, 101, 200), (250, 350, 201, 300), (350, 430, 301, 400), (430, 600, 401, 500)]
    no2_bp = [(0, 40, 0, 50), (40, 80, 51, 100), (80, 180, 101, 200), (180, 280, 201, 300), (280, 400, 301, 400), (400, 1000, 401, 500)]
    so2_bp = [(0, 40, 0, 50), (40, 80, 51, 100), (80, 380, 101, 200), (380, 800, 201, 300), (800, 1600, 301, 400), (1600, 2000, 401, 500)]
    o3_bp = [(0, 50, 0, 50), (50, 100, 51, 100), (100, 168, 101, 200), (168, 208, 201, 300), (208, 748, 301, 400), (748, 1000, 401, 500)]
    co_bp = [(0, 1.0, 0, 50), (1.0, 2.0, 51, 100), (2.0, 10, 101, 200), (10, 17, 201, 300), (17, 34, 301, 400), (34, 50, 401, 500)]

    indices = []
    if 'pm25' in row: indices.append(get_sub_index(row['pm25'], pm25_bp))
    if 'pm10' in row: indices.append(get_sub_index(row['pm10'], pm10_bp))
    if 'no2' in row: indices.append(get_sub_index(row['no2'], no2_bp))
    if 'so2' in row: indices.append(get_sub_index(row['so2'], so2_bp))
    if 'o3' in row: indices.append(get_sub_index(row['o3'], o3_bp))
    if 'co' in row: indices.append(get_sub_index(row['co'], co_bp))
    
    return max(indices) if indices else 0

def train():
    print("Loading dataset...")
    # Ensure data directory exists so user knows where to put the file
    data_dir = os.path.dirname(DATA_PATH)
    if not os.path.exists(data_dir):
        os.makedirs(data_dir)

    if not os.path.exists(DATA_PATH):
        print(f"Error: Dataset not found at {DATA_PATH}")
        print("Please upload your CSV file to the 'backend/data' folder and rename it to 'Air_Pollution.csv'")
        return

    # Load data
    df = pd.read_csv(DATA_PATH)
    
    # Rename columns to match expected feature names
    df = df.rename(columns={
        'Temperature': 'temperature',
        'Humidity': 'humidity',
        'windspeed(m/s)': 'windSpeed',
        'PM2.5': 'pm25',
        'PM10': 'pm10',
        'NO2': 'no2',
        'SO2': 'so2',
        'O3': 'o3',
        'CO': 'co',
        'aqi': 'AQI'
    })

    # Check CO units and convert if necessary (ug/m3 -> mg/m3)
    if 'co' in df.columns and df['co'].mean() > 50:
        print("Detected CO in μg/m³. Converting to mg/m³ for consistency...")
        df['co'] = df['co'] / 1000

    # Recalculate AQI based on CPCB standards to ensure training data is correct
    df['AQI'] = df.apply(calculate_aqi, axis=1)

    # Expected columns based on your frontend inputs
    # Ensure your CSV has these column names or change them here
    feature_cols = ['temperature', 'humidity', 'windSpeed', 'pm25', 'pm10', 'co', 'no2', 'so2', 'o3']
    target_col = 'AQI'

    # Check if columns exist
    missing_cols = [col for col in feature_cols if col not in df.columns]
    if missing_cols:
        print(f"Error: The following columns are missing in your CSV: {missing_cols}")
        return

    X = df[feature_cols]
    y = df[target_col]

    # Train model
    print("Training Random Forest model...")
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    model = RandomForestRegressor(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)

    # Evaluate
    score = model.score(X_test, y_test)
    print(f"Model trained successfully! R^2 Score: {score:.4f}")

    # Save model
    joblib.dump(model, MODEL_PATH)
    print(f"Model saved to {MODEL_PATH}")
    
    # --- TEST THE MODEL IMMEDIATELY ---
    print("\n--- Verifying Model ---")
    # Test with "Good" input values
    test_input = [[25, 65, 12, 24, 45, 250, 32, 8, 29]] 
    # Order: temp, humidity, wind, pm25, pm10, co, no2, so2, o3
    
    try:
        pred = model.predict(test_input)[0]
        print(f"Test Prediction for Safe Inputs: {pred:.2f}")
        print("If this value is < 100, the model is working correctly.")
    except Exception as e:
        print(f"Verification failed: {e}")

if __name__ == "__main__":
    train()
