"""
Complete 50-Class Mapping for Bangla Handwritten Characters (BanglaLekha-Isolated Dataset).
Maps folder indices ('1' through '50') to:
- Bangla Character Symbol
- Bengali Name / English Transliteration
- Character Category (Vowel, Consonant, Compound/Diacritic)
- Unicode Hex Code
"""

BANGLA_CLASSES = {
    "1":  {"char": "অ", "name": "Shoro O", "type": "Vowel", "example": "অলি"},
    "2":  {"char": "আ", "name": "Shoro Aa", "type": "Vowel", "example": "আম"},
    "3":  {"char": "ই", "name": "Hrosho I", "type": "Vowel", "example": "ইঁদুর"},
    "4":  {"char": "ঈ", "name": "Dirgho I", "type": "Vowel", "example": "ঈগল"},
    "5":  {"char": "উ", "name": "Hrosho U", "type": "Vowel", "example": "উট"},
    "6":  {"char": "ঊ", "name": "Dirgho U", "type": "Vowel", "example": "ঊর্মি"},
    "7":  {"char": "ঋ", "name": "Ri", "type": "Vowel", "example": "ঋষি"},
    "8":  {"char": "এ", "name": "E", "type": "Vowel", "example": "এক"},
    "9":  {"char": "ঐ", "name": "Oi", "type": "Vowel", "example": "ঐক্য"},
    "10": {"char": "ও", "name": "O", "type": "Vowel", "example": "ওল"},
    "11": {"char": "ঔ", "name": "Ou", "type": "Vowel", "example": "ঔষধ"},
    "12": {"char": "ক", "name": "Ka", "type": "Consonant", "example": "কলম"},
    "13": {"char": "খ", "name": "Kha", "type": "Consonant", "example": "খাতা"},
    "14": {"char": "গ", "name": "Ga", "type": "Consonant", "example": "গরু"},
    "15": {"char": "ঘ", "name": "Gha", "type": "Consonant", "example": "ঘাস"},
    "16": {"char": "ঙ", "name": "Umo", "type": "Consonant", "example": "রঙ"},
    "17": {"char": "চ", "name": "Cha", "type": "Consonant", "example": "চোখ"},
    "18": {"char": "ছ", "name": "Chha", "type": "Consonant", "example": "ছাতা"},
    "19": {"char": "জ", "name": "Borgiyo Ja", "type": "Consonant", "example": "জল"},
    "20": {"char": "ঝ", "name": "Jha", "type": "Consonant", "example": "ঝড়"},
    "21": {"char": "ঞ", "name": "Iyo", "type": "Consonant", "example": "মিঞা"},
    "22": {"char": "ট", "name": "Ta", "type": "Consonant", "example": "টাকা"},
    "23": {"char": "ঠ", "name": "Tha", "type": "Consonant", "example": "ঠোঁট"},
    "24": {"char": "ড", "name": "Da", "type": "Consonant", "example": "ডাব"},
    "25": {"char": "ঢ", "name": "Dha", "type": "Consonant", "example": "ঢাক"},
    "26": {"char": "ণ", "name": "Murdhonno No", "type": "Consonant", "example": "বাণ"},
    "27": {"char": "ত", "name": "Ta", "type": "Consonant", "example": "তারা"},
    "28": {"char": "থ", "name": "Tha", "type": "Consonant", "example": "থালা"},
    "29": {"char": "দ", "name": "Da", "type": "Consonant", "example": "দই"},
    "30": {"char": "ধ", "name": "Dha", "type": "Consonant", "example": "ধান"},
    "31": {"char": "ন", "name": "Donto No", "type": "Consonant", "example": "নদী"},
    "32": {"char": "প", "name": "Pa", "type": "Consonant", "example": "পাতা"},
    "33": {"char": "ফ", "name": "Pha", "type": "Consonant", "example": "ফুল"},
    "34": {"char": "ব", "name": "Ba", "type": "Consonant", "example": "বই"},
    "35": {"char": "ভ", "name": "Bha", "type": "Consonant", "example": "ভাত"},
    "36": {"char": "ম", "name": "Ma", "type": "Consonant", "example": "মা"},
    "37": {"char": "য", "name": "Antostho Jo", "type": "Consonant", "example": "যান"},
    "38": {"char": "র", "name": "Ra", "type": "Consonant", "example": "রং"},
    "39": {"char": "ল", "name": "La", "type": "Consonant", "example": "লাল"},
    "40": {"char": "শ", "name": "Talobbo Sho", "type": "Consonant", "example": "শাপলা"},
    "41": {"char": "ষ", "name": "Murdhonno Sho", "type": "Consonant", "example": "ষাঁড়"},
    "42": {"char": "স", "name": "Donto Sho", "type": "Consonant", "example": "সূর্য"},
    "43": {"char": "হ", "name": "Ha", "type": "Consonant", "example": "হাত"},
    "44": {"char": "ড়", "name": "Dae Re", "type": "Consonant", "example": "বাড়ি"},
    "45": {"char": "ঢ়", "name": "Dhae Re", "type": "Consonant", "example": "আষাঢ়"},
    "46": {"char": "য়", "name": "Antostho O", "type": "Consonant", "example": "ময়না"},
    "47": {"char": "ৎ", "name": "Khanda Ta", "type": "Diacritic", "example": "উৎসব"},
    "48": {"char": "ং", "name": "Anusvara", "type": "Diacritic", "example": "সিংহ"},
    "49": {"char": "ঃ", "name": "Visarga", "type": "Diacritic", "example": "দুঃখ"},
    "50": {"char": "ঁ", "name": "Chandrabindu", "type": "Diacritic", "example": "চাঁদ"}
}

def get_class_meta(folder_id: str) -> dict:
    """Returns metadata dictionary for a given folder id ('1'-'50')."""
    fid = str(folder_id).strip()
    return BANGLA_CLASSES.get(fid, {
        "char": f"#{fid}",
        "name": f"Character {fid}",
        "type": "Unknown",
        "example": ""
    })
