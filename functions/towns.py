import re
import unicodedata

CYRILLIC_TO_LATIN = {
    "а": "a", "б": "b", "в": "v", "г": "g", "д": "d", "ђ": "dj", "е": "e", "ж": "z",
    "з": "z", "и": "i", "ј": "j", "к": "k", "л": "l", "љ": "lj", "м": "m", "н": "n",
    "њ": "nj", "о": "o", "п": "p", "р": "r", "с": "s", "т": "t", "ћ": "c", "у": "u",
    "ф": "f", "х": "h", "ц": "c", "ч": "c", "џ": "dz", "ш": "s", "đ": "dj",
}

# Words OCM adds around a town name: "Novi Sad Municipality", "Градска општина Гроцка".
NOISE_WORDS = ("urban municipality", "municipality", "gradska opstina")

TOWN_ALIASES = {"belgrade": "beograd", "belgrad": "beograd"}

# Serbian postal codes 11000-11999 belong to the City of Belgrade.
BELGRADE_POSTCODE_PREFIX = "11"


def normalize_town(text):
    """'  Београд ', 'Belgrade', 'BEOGRAD' -> 'beograd'. Used both when writing and when searching."""
    # TODO: one step at a time, checking each on the towns you see in the table:
    #   1. no spaces at the ends, lower case                                  (done)
    text = (text or "").strip().lower()
    #   2. Cyrillic to Latin (CYRILLIC_TO_LATIN)
    text_pom = ""
    for letter in text:
        text_pom += CYRILLIC_TO_LATIN.get(letter, letter)
    text = text_pom
    #   3. no diacritics: unicodedata.normalize("NFKD", text) splits "č" into "c" + a mark you can drop
    text = unicodedata.normalize("NFKD", text)
    text_pom = ""
    for letter in text:
        if not unicodedata.combining(letter):
            text_pom += letter
    text = text_pom
    #   4. without NOISE_WORDS, single spaces
    for word in NOISE_WORDS:
        text = text.replace(word, " ")
    text = re.sub(r"\s+", " ", text).strip()
    #   5. TOWN_ALIASES
    return TOWN_ALIASES.get(text, text)


def town_from_address(address):
    """The town we store for a charger: OCM's town text, normalized."""
    # TODO: many chargers have no town at all. When the text is missing, a postal code
    #       that starts with BELGRADE_POSTCODE_PREFIX still tells us it is Belgrade.
    town = normalize_town(address.get("Town"))
    if town:
        return town
    postal = (address.get("Postcode") or "").strip()
    if postal.startswith(BELGRADE_POSTCODE_PREFIX):
        return "beograd"

    return "nepoznat"