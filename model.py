import torch
import torchvision.transforms as transforms
from PIL import Image
import sys
import os

# Ensure a valid model path
model_path = r"C:\Users\shashwath\Desktop\model_- 14 october 2025 12_40.pt"
if not os.path.exists(model_path):
    print(f"Error: Model file not found at {model_path}")
    sys.exit(1)

# Load model
try:
    model = torch.load(model_path, map_location=torch.device("cpu"))
    model.eval()
except Exception as e:
    print(f"Error loading model: {e}")
    sys.exit(1)

# Check image argument
if len(sys.argv) < 2:
    print("Error: No image path provided")
    sys.exit(1)

image_path = sys.argv[1]
if not os.path.exists(image_path):
    print(f"Error: Image file not found at {image_path}")
    sys.exit(1)

# Transform pipeline
transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor()
])

# Classify image
classes = ["biodegradable", "recyclable", "hazardous"]
try:
    image = Image.open(image_path).convert("RGB")
    image = transform(image).unsqueeze(0)

    with torch.no_grad():
        outputs = model(image)
        _, predicted = torch.max(outputs, 1)

    print(classes[predicted.item()])

except Exception as e:
    print(f"Classification failed: {e}")
    sys.exit(1)
