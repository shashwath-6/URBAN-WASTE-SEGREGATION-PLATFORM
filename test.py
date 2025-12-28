import torch

model_path = r"C:\Users\shashwath\Desktop\model_- 14 october 2025 12_40.pt"
obj = torch.load(model_path, map_location="cpu")
print(type(obj))
