from ultralytics import YOLO
import cv2, os, random, requests, time
from datetime import datetime

# --- Model and Config ---
model = YOLO('yolov8n.pt')
BASE_DIR = r"C:\Users\Soham Sheth\OneDrive\Desktop\traffic_density_analysis_using_AI\AI_density_analysis\images"
API_BASE = "http://localhost:8080/api/traffic"
VEHICLE_CLASSES = ['car', 'motorcycle', 'bus', 'truck']

# --- Function: Analyze a lane ---
def analyze_lane(lane):
    lane_folder = os.path.join(BASE_DIR, lane.lower())
    image_files = [f for f in os.listdir(lane_folder) if f.lower().endswith(('.png', '.jpg', '.jpeg'))]

    if not image_files:
        print(f"⚠️ No images for {lane}")
        return None

    chosen_image = random.choice(image_files)
    img_path = os.path.join(lane_folder, chosen_image)
    print(f"\n🔍 Analyzing {lane} → {chosen_image}")

    results = model(img_path)

    # 🔥 Draw bounding boxes on image
    annotated_img = results[0].plot()

    # 🔥 Ensure folder exists
    os.makedirs("annotated", exist_ok=True)

# 🔥 Save annotated image
    name, ext = os.path.splitext(chosen_image)
    output_filename = f"{name}_annotated{ext}"

    output_path = os.path.join("annotated", output_filename)
    cv2.imwrite(output_path, annotated_img)

# Count vehicles
    count = sum(
        1 for box in results[0].boxes
        if model.names[int(box.cls[0])] in VEHICLE_CLASSES
    )

    data = {
        "locationName": f"{lane} Lane",
        "videoFileName": chosen_image,
        "vehicleCount": count,
        "analyzedAt": str(datetime.now())
    }

    r = requests.post(f"{API_BASE}/add", json=data)
    print(f"📤 Sent {lane} data → {r.status_code}")

# --- Function: Get current lane ---
def get_current_lane():
    try:
        r = requests.get(f"{API_BASE}/current-signal")
        return r.text.strip('"')
    except:
        return "North"

# --- Function: Move to next lane ---
def move_to_next_lane():
    r = requests.post(f"{API_BASE}/next-lane")
    return r.text.strip('"')

# --- ✅ NEW: Get dynamic green signal time for lane ---
def get_green_time(lane):
    try:
        r = requests.get(f"{API_BASE}/green-time/{lane}")
        if r.status_code == 200:
            return int(r.text)
    except:
        pass
    return 15  # default fallback

# --- Continuous adaptive loop ---
while True:
    # Step 1: Get current lane from backend
    current_lane = get_current_lane()
    print(f"\n🟢 Current Green: {current_lane}")

    # Step 2: Analyze current lane
    analyze_lane(current_lane)

    # Step 3: Fetch green time from backend (dynamic)
    green_time = get_green_time(current_lane)-1
    print(f"⏳ Green signal for {current_lane}: {green_time} seconds...\n")

    # Step 4: Wait for that green signal duration
    time.sleep(green_time)

    # Step 5: Switch to next lane
    next_lane = move_to_next_lane()
    print(f"➡️ Switching to next lane: {next_lane}")
