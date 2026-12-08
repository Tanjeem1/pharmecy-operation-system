from sqlalchemy.orm import Session

from app.models import Branch, Product

BRANCHES = [
    {
        "name": "Uttara",
        "slug": "uttara",
        "location": "Uttara, Dhaka — Main branch",
        "is_main": 1,
        "price_delta": 0,
        "catalog": "full",
    },
    {
        "name": "Mohakhali",
        "slug": "mohakhali",
        "location": "Mohakhali, Dhaka",
        "is_main": 0,
        "price_delta": 2,
        "catalog": "mohakhali",
    },
    {
        "name": "Farmgate",
        "slug": "farmgate",
        "location": "Farmgate, Dhaka",
        "is_main": 0,
        "price_delta": 5,
        "catalog": "farmgate",
    },
    {
        "name": "Banani",
        "slug": "banani",
        "location": "Banani, Dhaka",
        "is_main": 0,
        "price_delta": 8,
        "catalog": "banani",
    },
]

MEDICINES = {
    "paracetamol": {
        "name": "Paracetamol 500mg",
        "description": "Film-coated paracetamol tablets in a blister strip. Each tablet contains 500mg of paracetamol, a widely used analgesic and antipyretic.",
        "used_for": "Mild to moderate pain such as headache, toothache, muscle ache, and to reduce fever.",
        "price_bdt": 18,
        "image_url": "/images/medicines/paracetamol.svg",
    },
    "omeprazole": {
        "name": "Omeprazole 20mg",
        "description": "Delayed-release omeprazole capsules. A proton-pump inhibitor that reduces stomach acid production.",
        "used_for": "Heartburn, acid reflux, gastritis, and stomach-ulcer related acidity as advised by a pharmacist or doctor.",
        "price_bdt": 80,
        "image_url": "/images/medicines/omeprazole.svg",
    },
    "cetirizine": {
        "name": "Cetirizine 10mg",
        "description": "Cetirizine hydrochloride tablets. A non-drowsy daytime antihistamine for allergy relief.",
        "used_for": "Sneezing, runny nose, itchy eyes, and other common allergy symptoms.",
        "price_bdt": 25,
        "image_url": "/images/medicines/cetirizine.svg",
    },
    "amoxicillin": {
        "name": "Amoxicillin 500mg",
        "description": "Amoxicillin capsules (antibiotic). Dispense only when prescribed. Complete the full course unless a doctor says otherwise.",
        "used_for": "Bacterial infections of the ear, throat, chest, or urinary tract when prescribed.",
        "price_bdt": 120,
        "image_url": "/images/medicines/amoxicillin.svg",
    },
    "ors": {
        "name": "ORS Sachet",
        "description": "WHO-formula oral rehydration salts in a single-use sachet. Mix with the stated amount of clean water.",
        "used_for": "Dehydration from diarrhoea, vomiting, or heat — restores fluids and electrolytes.",
        "price_bdt": 12,
        "image_url": "/images/medicines/ors.svg",
    },
    "vitamin-c": {
        "name": "Vitamin C 500mg",
        "description": "Chewable / swallowable ascorbic acid tablets to support daily vitamin C intake.",
        "used_for": "Vitamin C deficiency support and as a daily supplement when recommended.",
        "price_bdt": 45,
        "image_url": "/images/medicines/vitamin-c.svg",
    },
    "ibuprofen": {
        "name": "Ibuprofen 400mg",
        "description": "Ibuprofen film-coated tablets. A non-steroidal anti-inflammatory medicine (NSAID).",
        "used_for": "Pain, inflammation, menstrual cramps, and fever. Take with food. Avoid if you have stomach-ulcer history unless a doctor agrees.",
        "price_bdt": 30,
        "image_url": "/images/medicines/ibuprofen.svg",
    },
    "metformin": {
        "name": "Metformin 500mg",
        "description": "Metformin hydrochloride tablets used in type-2 diabetes care. Use only under medical advice.",
        "used_for": "Blood-sugar control in type-2 diabetes as prescribed.",
        "price_bdt": 55,
        "image_url": "/images/medicines/metformin.svg",
    },
    "azithromycin": {
        "name": "Azithromycin 500mg",
        "description": "Azithromycin tablets (macrolide antibiotic). Prescription medicine — do not self-medicate.",
        "used_for": "Certain bacterial infections of the chest, throat, or sinus when prescribed.",
        "price_bdt": 95,
        "image_url": "/images/medicines/azithromycin.svg",
    },
    "losartan": {
        "name": "Losartan 50mg",
        "description": "Losartan potassium tablets. An angiotensin-receptor blocker used in blood-pressure treatment.",
        "used_for": "High blood pressure and related heart-protection regimens as prescribed.",
        "price_bdt": 70,
        "image_url": "/images/medicines/losartan.svg",
    },
    "zinc": {
        "name": "Zinc 20mg",
        "description": "Zinc sulfate tablets. A mineral supplement often used during recovery from diarrhoea.",
        "used_for": "Zinc deficiency and as supportive care in acute diarrhoea (especially in children, as advised).",
        "price_bdt": 22,
        "image_url": "/images/medicines/zinc.svg",
    },
    "cough-syrup": {
        "name": "Cough Syrup 100ml",
        "description": "Soothing cough syrup in a 100ml amber bottle with measuring cup. Follow the label dose.",
        "used_for": "Dry or irritating cough and throat discomfort. Not a substitute for medical review if fever or breathing difficulty is present.",
        "price_bdt": 90,
        "image_url": "/images/medicines/cough-syrup.svg",
    },
}

CATALOGS = {
    "full": list(MEDICINES.keys()),
    "mohakhali": [
        "paracetamol",
        "cetirizine",
        "ors",
        "vitamin-c",
        "ibuprofen",
        "zinc",
        "cough-syrup",
        "omeprazole",
        "amoxicillin",
        "azithromycin",
    ],
    "farmgate": [
        "paracetamol",
        "omeprazole",
        "cetirizine",
        "vitamin-c",
        "ibuprofen",
        "metformin",
        "losartan",
        "ors",
        "cough-syrup",
        "zinc",
    ],
    "banani": [
        "paracetamol",
        "omeprazole",
        "amoxicillin",
        "azithromycin",
        "metformin",
        "losartan",
        "vitamin-c",
        "cetirizine",
        "ibuprofen",
        "cough-syrup",
        "ors",
    ],
}


def seed_if_empty(db: Session) -> None:
    if db.query(Branch).first() is not None:
        return

    for item in BRANCHES:
        branch = Branch(
            name=item["name"],
            slug=item["slug"],
            location=item["location"],
            is_main=item["is_main"],
        )
        db.add(branch)
        db.flush()
        for key in CATALOGS[item["catalog"]]:
            med = MEDICINES[key]
            db.add(
                Product(
                    branch_id=branch.id,
                    name=med["name"],
                    description=med["description"],
                    used_for=med["used_for"],
                    price_bdt=med["price_bdt"] + int(item["price_delta"]),
                    image_url=med["image_url"],
                )
            )
    db.commit()
