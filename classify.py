from ultralytics import YOLO
import sys
import os

classes = ["biodegradable", "recyclable", "hazardous"]

# Get image path from Node.js
if len(sys.argv) < 2:
    print("Error: No image path provided")
    sys.exit(1)

image_path = sys.argv[1]
if not os.path.exists(image_path):
    print("Error: Image file not found")
    sys.exit(1)

# YOLO model path
model_path = r"C:\Users\shashwath\Desktop\model_- 14 october 2025 12_40.pt"
if not os.path.exists(model_path):
    print("Error: Model file not found")
    sys.exit(1)

try:
    model = YOLO(model_path)
    results = model(image_path, verbose=False, show=False)

    if results[0].boxes is not None and len(results[0].boxes) > 0:
        predicted_class_index = int(results[0].boxes.cls[0].item())
        print(classes[predicted_class_index])
    else:
        print("Classification failed")

except Exception:
    print("Classification failed")
    sys.exit(1)
