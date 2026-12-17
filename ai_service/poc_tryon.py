"""
Phase 4 Standalone Python Proof-of-Concept Script:
Run virtual try-on inference on one real person photograph and one real garment image.

Usage:
  ai_service\.venv\Scripts\python.exe ai_service\poc_tryon.py \
      --person path/to/person.jpg \
      --garment frontend/public/garments/heather-grey-heavyweight-tee.png \
      --category tshirts \
      --output out_tryon.png
"""

from __future__ import annotations

import argparse
import asyncio
import base64
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))

from app.config import get_settings
from app.services.quality_checker import evaluate_tryon_quality
from app.services.tryon_engine import get_tryon_provider


async def run_poc(person_path: Path, garment_path: Path, category: str, output_path: Path) -> None:
    settings = get_settings()
    provider = get_tryon_provider(settings)

    print(f"Active Provider: {provider.provider_name} (is_generative_ai={provider.is_generative_ai})")
    if not provider.is_generative_ai:
        print(
            "NOTE: No cloud GPU VTON API key configured in ai_service/.env "
            "(set FASHN_API_KEY or REPLICATE_API_TOKEN for full diffusion generation)."
        )

    person_bytes = person_path.read_bytes()
    garment_bytes = garment_path.read_bytes()

    result = await provider.run_tryon(
        person_bytes=person_bytes,
        garment_bytes=garment_bytes,
        garment_category=category,
    )

    b64_data = result["result_image_base64"]
    raw_out = base64.b64decode(b64_data.split(",", 1)[1] if "," in b64_data else b64_data)
    output_path.write_bytes(raw_out)

    quality = evaluate_tryon_quality(person_bytes, garment_bytes, raw_out)
    print(f"Saved result to {output_path} ({result['processing_ms']} ms)")
    print(f"Quality Check: {quality}")


def main() -> None:
    parser = argparse.ArgumentParser(description="ATELIER V Virtual Try-On Proof-of-Concept CLI")
    parser.add_argument("--person", required=True, type=Path, help="Path to customer photograph")
    parser.add_argument("--garment", required=True, type=Path, help="Path to garment image")
    parser.add_argument("--category", default="tshirts", help="Garment category (tshirts, shirts, jackets, dresses, trousers, hoodies)")
    parser.add_argument("--output", default=Path("poc_tryon_output.png"), type=Path, help="Output image path")
    args = parser.parse_args()

    asyncio.run(run_poc(args.person, args.garment, args.category, args.output))


if __name__ == "__main__":
    main()

