"""Generate simple medicine-packaging SVG samples for the catalog."""

from pathlib import Path

OUT = Path(__file__).resolve().parents[1] / "frontend" / "public" / "images" / "medicines"
OUT.mkdir(parents=True, exist_ok=True)


def blister(path: Path, color: str, accent: str, label: str) -> None:
    path.write_text(
        f"""<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480">
  <rect width="640" height="480" fill="#e8f3ee"/>
  <rect x="90" y="70" width="460" height="340" rx="28" fill="{color}"/>
  <rect x="110" y="90" width="420" height="300" rx="18" fill="#f8fffb"/>
  <text x="320" y="130" text-anchor="middle" font-family="Georgia, serif" font-size="22" fill="{accent}">JIM Pharmacy</text>
  <text x="320" y="162" text-anchor="middle" font-family="Arial, sans-serif" font-size="26" font-weight="700" fill="#16332a">{label}</text>
  {"".join(
            f'<ellipse cx="{170 + col * 75}" cy="{230 + row * 70}" rx="24" ry="18" fill="{accent}" opacity="0.85"/>'
            for row in range(2)
            for col in range(4)
        )}
  <text x="320" y="365" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" fill="#4d6a60">Blister pack · sample</text>
</svg>
""",
        encoding="utf-8",
    )


def bottle(path: Path, color: str, cap: str, label: str) -> None:
    path.write_text(
        f"""<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480">
  <rect width="640" height="480" fill="#eaf4fb"/>
  <rect x="275" y="55" width="90" height="38" rx="8" fill="{cap}"/>
  <rect x="292" y="90" width="56" height="28" fill="{cap}"/>
  <rect x="230" y="118" width="180" height="280" rx="40" fill="{color}"/>
  <rect x="250" y="175" width="140" height="150" rx="12" fill="#fff"/>
  <text x="320" y="220" text-anchor="middle" font-family="Georgia, serif" font-size="16" fill="{cap}">JIM Pharmacy</text>
  <text x="320" y="255" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="700" fill="#16332a">{label}</text>
  <text x="320" y="285" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" fill="#4d6a60">Capsule bottle</text>
</svg>
""",
        encoding="utf-8",
    )


def sachet(path: Path, color: str, label: str) -> None:
    path.write_text(
        f"""<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480">
  <rect width="640" height="480" fill="#fff6e8"/>
  <rect x="190" y="60" width="260" height="360" rx="8" fill="{color}"/>
  <rect x="210" y="150" width="220" height="180" rx="8" fill="#fffdf8"/>
  <text x="320" y="200" text-anchor="middle" font-family="Georgia, serif" font-size="18" fill="#8a4b12">JIM Pharmacy</text>
  <text x="320" y="240" text-anchor="middle" font-family="Arial, sans-serif" font-size="24" font-weight="700" fill="#16332a">{label}</text>
  <text x="320" y="275" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" fill="#6b5340">Oral rehydration salts</text>
</svg>
""",
        encoding="utf-8",
    )


def syrup(path: Path, color: str, label: str) -> None:
    path.write_text(
        f"""<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480">
  <rect width="640" height="480" fill="#f3eef8"/>
  <rect x="285" y="40" width="70" height="36" rx="10" fill="#5b3d7a"/>
  <rect x="300" y="76" width="40" height="24" fill="#5b3d7a"/>
  <path d="M250 110 h140 l18 250 a40 40 0 0 1 -40 36 h-96 a40 40 0 0 1 -40 -36 z" fill="{color}"/>
  <rect x="270" y="180" width="100" height="120" rx="8" fill="#fff"/>
  <text x="320" y="225" text-anchor="middle" font-family="Georgia, serif" font-size="13" fill="#5b3d7a">JIM Pharmacy</text>
  <text x="320" y="255" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" font-weight="700" fill="#16332a">{label}</text>
  <text x="320" y="280" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" fill="#6a5a78">100ml syrup</text>
</svg>
""",
        encoding="utf-8",
    )


blister(OUT / "paracetamol.svg", "#1f8a70", "#14725b", "Paracetamol 500mg")
bottle(OUT / "omeprazole.svg", "#2f6fed", "#1d4ed8", "Omeprazole 20mg")
blister(OUT / "cetirizine.svg", "#3aa0d8", "#1d6f9a", "Cetirizine 10mg")
bottle(OUT / "amoxicillin.svg", "#e07a2f", "#b45309", "Amoxicillin 500mg")
sachet(OUT / "ors.svg", "#f0b429", "ORS Sachet")
blister(OUT / "vitamin-c.svg", "#e24b4b", "#b91c1c", "Vitamin C 500mg")
blister(OUT / "ibuprofen.svg", "#4b7bec", "#3867d6", "Ibuprofen 400mg")
blister(OUT / "metformin.svg", "#0f766e", "#115e59", "Metformin 500mg")
blister(OUT / "azithromycin.svg", "#7c3aed", "#5b21b6", "Azithromycin 500mg")
blister(OUT / "losartan.svg", "#0e7490", "#155e75", "Losartan 50mg")
blister(OUT / "zinc.svg", "#ca8a04", "#a16207", "Zinc 20mg")
syrup(OUT / "cough-syrup.svg", "#6d28d9", "Cough Syrup")

print(f"Wrote {len(list(OUT.glob('*.svg')))} SVGs to {OUT}")
