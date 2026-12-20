import io
import base64
import torch
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from diffusers import AutoPipelineForText2Image
import uvicorn

app = FastAPI(title="PerGenie Own AI Image Engine")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_ID = "stabilityai/sdxl-turbo"
pipe = AutoPipelineForText2Image.from_pretrained(
    MODEL_ID,
    torch_dtype=torch.float16,
    variant="fp16"
).to("cuda")

class ImageReq(BaseModel):
    prompt: str
    width: int = 768
    height: int = 768

@app.get("/")
def health():
    return {"status": "PerGenie Own AI Image Software Running"}

@app.post("/generate")
def generate_image(req: ImageReq):
    enhanced = (
        f"Photorealistic studio DSLR photograph of {req.prompt.strip()}, "
        "accurate natural shape and authentic proportions, crisp fine details, "
        "natural studio lighting, 8k resolution, sharp focus"
    )
    image = pipe(
        prompt=enhanced,
        num_inference_steps=4,
        guidance_scale=0.0,
        width=req.width,
        height=req.height
    ).images[0]

    buf = io.BytesIO()
    image.save(buf, format="PNG")
    b64 = base64.b64encode(buf.getvalue()).decode("utf-8")
    return {"imageDataUrl": f"data:image/png;base64,{b64}", "engine": "PerGenie-GPU-v1"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=7860)
  
