"""Kịch bản viết tay, dạng văn bản đơn giản → StoryScript (không cần AI).

Định dạng (mỗi dòng một ý, dòng trống bỏ qua, dòng bắt đầu bằng // là ghi chú):

    Tiêu đề: Ông Ba Keo
    Nguồn: Truyện hài tự viết
    Mô tả: Một ngày của ông lão keo kiệt nhất xóm.
    #hashtag #truyen

    [Nhân vật]
    Ông Ba: nam, già — mũ phớt, kính tròn, râu dê, áo nâu
    Bé Na: nữ, trẻ con — tóc hai bím, áo vàng, váy hồng
    Bà bán hàng: nữ, già — khăn vành, áo dài tím

    [Bối cảnh]
    san: sân làng có giếng, lũy tre, nhà mái ngói — bình minh, sương mù
    pho: phố có nhà ống, quán vỉa hè — buổi sáng, nắng
    nha: trong nhà gỗ cũ có bàn thờ — đêm, bão

    == Chương 1: Buổi sáng ==
    @san
    Người kể: Năm giờ sáng, ông Ba Keo đếm heo đất lần thứ ba.
    Ông Ba (mưu mô, cầm heo đất): Một, hai, ba… đủ cả!
    @pho cận
    - đạo cụ: xe kem, ghế nhựa
    Bé Na (vẫy tay): Ông ơi, cho con năm nghìn mua kem!
    Ông Ba (cười, đưa tăm cho Bé Na): Kem thì không, tăm thì ông có! *có
    + Bà bán hàng (chống nạnh)

    == Short: Ông Ba Keo và cây kem ==
    @pho
    Bé Na (vẫy tay): Ông ơi, cho con kem!
    Ông Ba (cười, đưa tăm cho Bé Na): Tăm thì có!

Quy tắc:
  - `@<bối cảnh> [rộng|vừa|cận]`: chuyển cảnh (và cỡ cảnh). Ai đã nói trong cảnh thì ở lại cảnh đó tới khi đổi cảnh.
  - `+ Tên (tư thế, cầm …)`: thêm người có mặt mà chưa nói.
  - `Tên (ghi chú): lời`: ghi chú gồm cảm xúc / tư thế (vui, cười, buồn, khóc, giận, lo, sợ, ngạc nhiên, mưu mô, vẫy tay,
    chỉ, chống nạnh, ngồi, ngủ, chạy…), `cầm <đồ>`, `đưa <đồ> cho <tên>`, `giật <đồ> của <tên>`, `ôm <tên>`, `đi tới <tên>`…
  - `*<cụm từ>` ở cuối lời: lúc nói tới cụm từ đó thì hành động / hiệu ứng xảy ra (điểm nhấn).
  - `!` ở đầu lời: rung hình khi tới điểm nhấn.   `…` ở đầu lời: ngừng một nhịp trước câu.
  - `- đạo cụ: bàn nhựa, cây thông, chõng tre` trong một cảnh: đặt đạo cụ vào cảnh (tên tiếng Việt hoặc mã trong Thư viện).
  - `> …` ngay TRƯỚC một câu: câu đó hiện hình gì (hình phải khớp lời). Nhiều ý cách nhau dấu phẩy:
      `> cận Tũn (cười)` quay cận người đó (đang làm việc trong ngoặc) · `> cận đèn pin` máy quay tới đồ vật ngay trong cảnh
      (trên tay người cầm, hoặc đồ đặt trong cảnh) chừng 2 giây rồi quay lại người ·
      `> toàn cảnh` / `> trên cao` máy quay từ trên cao · `> cảnh trống` không có người · `> hồi tưởng` màu hồi tưởng ·
      `> Tũn (chạy), Bin (bò lom khom)` trong lúc người kể nói, ai làm gì · `> đẩy vào` / `kéo ra` / `lia trái` / `lia phải` cách máy chạy.
  - `Vện: con chó, vàng — …` trong [Nhân vật]: con vật (chó, mèo, gà, trâu, lợn, ngựa…).
  - Câu người kể KHÔNG có dòng `>` thì hình tự chọn theo lời: nhắc tên ai → cận người đó làm đúng việc trong câu (cầm luôn
    đồ được nhắc) · "cả làng / mọi người" → từ trên cao · nhắc đồ đặt trong cảnh (giếng, khúc gỗ, con đò) → đặt vào cảnh và
    quay tới · "nó / ông ấy" → người vừa được quay · câu tả đêm, gió, cánh đồng → cảnh không người · còn lại → người trong
    cảnh phản ứng; không bao giờ một khung hình ba câu liền. `story make` dừng nếu quá 8% số câu hình chưa khớp lời.
"""

from __future__ import annotations

import json
import copy
import re
import unicodedata
from pathlib import Path

from . import StoryError
from .schema import NARRATOR, VOCAB, StoryScript

# ── Vietnamese words → vocabulary ────────────────────────────────────────────
def sound_key(name: str) -> str:
    """'gạo đổ' / 'tiếng chó sủa' / 'rice-pour' → a sound key (stories/sfx.py rules + sfxlib), '' if none"""
    from .sfx import STORY_SFX_KEYS, _STORY_RULES
    n = name.strip().lower()
    if n.replace(" ", "-") in STORY_SFX_KEYS:
        return n.replace(" ", "-")
    n = SOUND_ALIASES.get(n, n)
    for pat, key in _STORY_RULES:
        if pat.search(n):
            return key
    return n if n in STORY_SFX_KEYS else ""


# the Short's music moods (`~ nhạc <mood>`): music/stories/index.json tags each track with one or more of these
MUSIC_MOODS = ("vui", "lén lút", "căng", "hỗn loạn", "nhẹ", "buồn", "hoành tráng")
_MOOD_ALIASES = {"vui": "vui", "vui vẻ": "vui", "tưng tửng": "vui", "lén lút": "lén lút", "rón rén": "lén lút", "mưu mô": "lén lút",
                 "căng": "căng", "căng thẳng": "căng", "hồi hộp": "căng", "bí ẩn": "căng", "hỗn loạn": "hỗn loạn", "loạn": "hỗn loạn",
                 "náo loạn": "hỗn loạn", "rượt đuổi": "hỗn loạn", "nhẹ": "nhẹ", "nhẹ nhàng": "nhẹ", "êm": "nhẹ", "quê": "nhẹ",
                 # 2026-12-18: a sad stretch (the comic "thảm" moment) and mock-epic (a kid's plan told like a battle)
                 "buồn": "buồn", "thảm": "buồn", "tủi": "buồn", "sầu": "buồn", "hoành tráng": "hoành tráng", "sử thi": "hoành tráng",
                 "hùng tráng": "hoành tráng", "anh hùng": "hoành tráng", "kế hoạch lớn": "hoành tráng"}


def music_mood(name: str) -> str:
    return _MOOD_ALIASES.get(unicodedata.normalize("NFC", name.strip().lower()), "")


# short names a script may use for a sound that its trigger words don't cover
SOUND_ALIASES = {"ngã": "thud", "huỵch": "thud", "rơi bịch": "thud", "vút": "swoosh", "chạy": "run", "bỏ chạy": "run",
                 "sai": "buzzer-wrong", "chuông sai": "buzzer-wrong", "đúng": "correct", "kỷ lục": "power-up",
                 "liếm": "slurp", "chó liếm": "slurp", "ho": "cough", "trống trường": "school-bell", "chợ": "crowd-murmur",
                 "giật mình": "gasp", "hét": "gasp", "bụp": "pop", "nảy": "boing", "tát": "slap", "vỗ vai": "sack-pat",
                 "nhồi rơm": "rustle", "rơm": "rustle", "bao gạo": "rustle", "điện tử": "arcade", "phấn": "chalk",
                 "roi": "whip", "roi mây": "whip", "lăn": "roll", "buộc": "rope-tie", "gạo": "rice-pour", "xe đạp": "bicycle-bell",
                 # the YouTuber comedy set (sfxlib batch 4)
                 "boom": "vine-boom", "bùm": "vine-boom", "đĩa rít": "record-scratch", "khựng": "record-scratch",
                 "tèn tèn": "dun-dun", "kịch tính": "dun-dun", "ba dum tss": "rimshot", "chốt": "rimshot", "còi hơi": "airhorn",
                 "cốc đầu": "bonk", "vèo": "zip", "thiên thần": "angel-choir", "tiền": "ka-ching", "trống dồn": "drumroll",
                 "sốc": "dramatic-hit", "thất bại": "fail-horn", "ting": "glint"}


def fold(s: str) -> str:
    s = unicodedata.normalize("NFD", s.lower().replace("đ", "d"))
    return "".join(c for c in s if unicodedata.category(c) != "Mn").strip()


VOCAL_CUE = re.compile(r"\[(cười|thở dài|hắng giọng)\]", re.I)
# a speaker's note (folded) → the voice's emotion (voice.EMOTION / EMO_FX); first match wins
EMO_NOTE = [(r"\b(het|quat|gao|la toang|la lon|rong|thet|keu to|goi to)\b", "shout"),
            (r"\b(thi tham|thi tham|ri tai|noi kho|kho)\b", "whisper"),
            (r"\b(tuc|gian|cau|bực|buc)\b", "angry"),
            (r"\b(khoc|meu|buon|nghen)\b", "sad"),
            (r"\b(so|run|hoang)\b", "scared"),
            (r"\b(reo|mung|phan khich|hon ho|vui)\b", "excited")]

GESTURE_WORDS = [  # visible gestures / postures win over a plain emotion word
    # 2026-12-15: verbs a told line is full of that no one acted ("quẹt diêm", "dội nước", "ôm rơm" — the figures stood still)
    ("quet diem", "lighting"), ("nhom lua", "lighting"), ("nhom bep", "lighting"), ("dot lua", "lighting"), ("bat lua", "lighting"),
    ("phe phay", "fanning"), ("quat nan", "fanning"), ("quat quat", "fanning"), ("doi nuoc", "pouring"), ("tat nuoc", "pouring"),
    ("hat nuoc", "pouring"), ("xoi nuoc", "pouring"), ("xach xo", "carrying"), ("xach", "carrying"), ("om rom", "carrying"),
    ("khuan", "carrying"), ("ganh", "carrying-pole"), ("boi tro", "digging"), ("boi dat", "digging"), ("boi ra", "digging"), ("cuoc dat", "digging"),
    ("can thu", "eating"), ("can mot", "eating"), ("nhai", "eating"), ("nham nhap", "eating"), ("an vung", "eating"), ("nuot", "eating"),
    ("quat lua", "fighting"), ("dap lua", "fighting"), ("dam", "fighting"),
    ("nhat len", "showing"), ("moc tui", "showing"), ("moc ra", "showing"), ("chia ra", "showing"), ("gio cao", "showing"),
    ("go mam", "shouting"), ("go keng", "shouting"), ("goi to", "shouting"), ("la to", "shouting"),
    ("tro minh", "sleeping"), ("thiu thiu", "sleepy"), ("lach qua", "tiptoeing"), ("chui", "crawling"),
    ("vo tay", "excited"), ("nhay cang", "jumping"), ("nhay len", "jumping"), ("nga chong vo", "falling"), ("vap", "falling"),
    ("nam sap", "lying-face-down"), ("quay mat di", "covering-mouth"), ("nhin cuoi", "covering-mouth"), ("lac dau", "confused"), ("gai dau", "confused"),
    # what the hands are busy with (vocab "uses"): checked first, they are the most specific
    ("goi dien", "phoning"), ("nghe dien thoai", "phoning"), ("doc sach", "reading"), ("doc thong bao", "reading"), ("doc bao", "reading"),
    ("viet", "writing"), ("quet", "sweeping"), ("nau", "cooking"), ("dao dat", "digging"), ("cau ca", "fishing"), ("khau", "sewing"),
    ("rot", "pouring"), ("dem tien", "counting-money"), ("chau lua", "lighting"), ("thap", "lighting"), ("khoe", "showing"), ("gio len", "showing"),
    ("nem", "throwing"), ("danh roi", "dropping"), ("thoi sao", "playing-flute"), ("nam ngu", "sleeping"), ("nam dai", "lying"),
    ("quy", "kneeling"), ("ngoi bet", "sitting-ground"), ("tron", "hiding"),
    ("chong nanh", "hands-on-hips"), ("nhun vai", "shrugging"), ("dang tay", "open-arms"), ("cau nguyen", "praying"), ("chap tay", "praying"),
    ("chi vao minh", "pointing-self"), ("chi tay", "pointing"), ("vay tay", "waving"), ("vay", "waving"), ("che mieng", "covering-mouth"),
    ("ngoi xom", "crouching"), ("ngoi", "sitting"), ("ngap", "yawning"), ("ngu gat", "sleepy"), ("nhon chan", "tiptoeing"), ("rinh", "tiptoeing"),
    ("dam chan", "stomping"), ("chay", "walking"), ("di bo", "walking"), ("nhay", "excited"), ("an", "eating"), ("uong", "eating"), ("mang", "carrying"),
    ("vac", "carrying"), ("nga", "falling"), ("bo lom", "crawling"), ("bo tren", "crawling"), ("bay", "flying"), ("leo", "climbing"), ("dang boi", "swimming"), ("boi loi", "swimming"), ("cuoi ngua", "riding"),
    ("danh nhau", "fighting"), ("dam", "fighting"), ("ngam", "aiming"), ("het", "shouting"), ("quat", "shouting"),
]
POSE_WORDS = GESTURE_WORDS + [
    ("xau ho", "embarrassed"), ("ngai ngung", "embarrassed"), ("khoanh tay", "arms-crossed"), ("suy nghi", "thinking"), ("nghi ngoi", "thinking"),
    ("tram ngam", "thinking"), ("gai dau", "confused"), ("lac dau", "confused"), ("thi tham", "covering-mouth"), ("ri tai", "covering-mouth"),
    ("len lut", "tiptoeing"), ("tho dai", "worried"), ("vo tay", "excited"), ("gio tay", "waving"), ("doc", "reading"),
    ("cuoi lon", "laughing"), ("cuoi", "laughing"), ("vui", "grinning"), ("hao hung", "grinning"), ("hi hung", "grinning"), ("mim", "smug"),
    ("dac y", "smug"), ("khoc", "crying"), ("buon", "crying"), ("gian", "angry"), ("tuc", "angry"), ("lo", "worried"), ("so", "nervous"),
    ("run", "nervous"), ("ngac nhien", "confused"), ("bat ngo", "confused"), ("boi roi", "confused"), ("muu", "scheming"), ("gian xao", "scheming"),
    ("ngu", "sleeping"), ("met", "sleepy"), ("lay", "praying"), ("om", "hugging"), ("di", "walking"),
]
TONED_VERBS = {"đánh rơi": "dropping", "buông rơi": "dropping", "quật": "fighting", "đập": "fighting", "quạt": "fanning", "bới": "digging", "cắn": "eating", "vác": "carrying",
               "khiêng": "carrying", "bê": "carrying", "đốt": "lighting", "nhóm": "lighting", "quẹt": "lighting",
               "dội": "pouring", "tạt": "pouring", "múc": "pouring", "ném": "throwing", "nhặt": "showing", "móc": "showing",
               "gõ": "shouting", "ngáy": "sleeping", "vỗ tay": "excited", "vấp": "falling", "ngã": "falling", "nướng": "cooking"}
# body changes for "(đứng, rồi ngã)" notes — the blocky figures act them (BlockyCast bodyAct, 2026-12-14). Last, so a
# feeling word in the same note still wins ("lo, đứng nhìn" stays worried)
POSE_WORDS += [
    ("dung bat day", "standing"), ("dung day", "standing"), ("dung len", "standing"), ("bat day", "standing"),
    ("nam vat", "lying"), ("nam xuong", "lying"), ("nam dai", "lying"), ("ngat xiu", "unconscious"), ("bat tinh", "unconscious"),
    ("giat minh", "scared"), ("giat nay", "scared"), ("nhay len", "jumping"), ("nhay cang", "jumping"),
]
# a listener keeps their mood between lines, not their gesture
LASTING = {"laughing", "grinning", "smug", "crying", "angry", "worried", "nervous", "confused", "scheming", "sleepy", "sitting", "crouching",
           "hands-on-hips",
           # body postures stay until the person does something else: a child lying in bed for the nap does not stand up
           # between two lines (2026-12-14)
           "lying", "sleeping", "sitting-ground", "kneeling", "hiding"}
ITEM_WORDS = {
    "heo dat": "piggy-bank", "vi": "wallet", "ban tinh": "abacus", "may tinh": "calculator", "bao": "newspaper", "kem": "ice-cream",
    "banh mi": "banh-mi", "chuoi": "banana", "dua hau": "watermelon", "dua": "coconut", "ca": "fish", "ga": "chicken", "qua": "gift", "hop qua": "gift",
    "bong bay": "balloon", "loa": "megaphone", "may anh": "camera", "bua": "hammer", "co le": "wrench", "ve so": "lottery-ticket", "tam": "toothpick",
    "ao mua": "raincoat", "quat": "electric-fan", "xo": "bucket", "bao tai": "sack", "tui": "bag", "dong xu": "coin", "xu": "coin", "tien": "money",
    "banh": "cake", "tao": "apple", "bat": "bowl", "thia": "spoon", "coc": "cup", "chai": "bottle", "am tra": "teapot", "dia": "plate", "noi": "pot",
    "nen": "candle", "duoc": "torch", "den long": "lantern", "den dau": "oil-lamp", "den pin": "flashlight", "nhang": "incense", "thu": "letter",
    "phong bi": "envelope", "sach": "book", "but": "pen", "chia khoa": "key", "nhan": "ring", "bup be": "doll", "hoa": "flower", "em be": "baby",
    "hop": "box", "day thung": "rope", "luoi": "net", "khan": "cloth", "kim": "needle", "choi": "broom", "can cau": "rod", "roi": "rod", "roi may": "rod", "cuoc": "hoe", "riu": "axe",
    "dao": "knife", "don ganh": "carrying-pole", "sao": "flute", "guong": "mirror", "luoc": "comb", "o": "umbrella", "dien thoai": "phone",
    "may tinh xach tay": "laptop", "cap": "briefcase", "va li": "suitcase", "ve": "ticket", "kiem": "sword", "giao": "spear", "gay": "staff",
    "cung": "bow", "ten": "arrow", "khien": "shield", "gio": "basket", "cay giong": "seedling",
    "dien thoai tu suong": "smartphone-selfie", "may tinh bang": "tablet", "tai nghe": "headphones", "micro": "microphone", "mic": "microphone",
    "dan ghi ta": "guitar", "ghi ta": "guitar", "dan vi cam": "violin", "dui trong": "drum-sticks", "co ve": "paint-brush", "bang mau": "palette",
    "choi long ga": "feather-duster", "chao": "frying-pan", "muoi": "ladle", "bat dua": "chopsticks-bowl", "chen tra": "teacup", "tach tra": "teacup",
    "ly ca phe": "coffee-cup", "ca phe": "coffee-cup", "tra sua": "bubble-tea", "to pho": "noodle-bowl", "bat pho": "noodle-bowl", "pho": "noodle-bowl",
    "com nam": "rice-ball", "banh trung thu": "mooncake", "banh chung": "banh-chung", "li xi": "red-envelope", "bao li xi": "red-envelope",
    "den ong sao": "star-lantern", "kinh lup": "magnifying-glass", "ban do": "map-scroll", "kiem go": "sword-wooden", "quat giay": "fan-paper",
    "non la": "conical-hat", "tui xach": "handbag", "tui mua sam": "shopping-bag", "bang tot nghiep": "diploma", "giay khen": "diploma",
    "cup": "trophy", "huy chuong": "medal", "qua bong": "football", "bong da": "football", "vot cau long": "badminton-racket",
    "gau bong": "teddy-bear", "binh sua": "baby-bottle", "ban chai": "toothbrush", "lo thuoc": "pill-bottle", "thuoc": "pill-bottle",
    "nhiet ke": "thermometer", "ong nghe": "stethoscope", "bia ho so": "clipboard", "keo": "scissors", "binh tuoi": "watering-can",
    "liem": "sickle", "con chim": "bird-in-hand", "con meo": "cat-in-arms", "meo": "cat-in-arms", "cun con": "puppy-in-arms", "con cho": "puppy-in-arms",
    "dua phep": "magic-wand", "qua cau pha le": "crystal-orb", "den long do": "lantern-paper",
    "sung laser": "ray-gun", "sung tia": "ray-gun", "sung ban tia": "ray-gun", "tinh the nang luong": "energy-crystal", "vien tinh the": "energy-crystal",
    "bo dam": "walkie-talkie", "may bo dam": "walkie-talkie", "may lien lac": "walkie-talkie",
    # 2026-12-14: the stone age and the royal court
    "gay da": "club", "chuy": "club", "dui cui": "club", "gay go to": "club", "riu da": "stone-axe", "giao da": "stone-spear", "mui giao da": "stone-spear",
    "khuc xuong": "bone", "cuc xuong": "bone", "thit song": "raw-meat", "mieng thit": "raw-meat", "tang thit": "raw-meat",
    "an vua": "royal-seal", "ngoc ty": "royal-seal", "an tin": "royal-seal", "chieu chi": "royal-decree", "chieu thu": "royal-decree", "sac phong": "royal-decree",
    "the bai nga": "hot", "cai hot": "hot", "hot nga": "hot",
}
ACT_WORDS = [  # (folded verb, act, takes an item)
    ("dui", "give", True), ("nhet vao tay", "give", True), ("dua", "give", True), ("tang", "give", True), ("cho", "give", True), ("tra tien", "pay", False), ("tra", "give", True),
    ("giat", "snatch", True), ("lay", "take", True), ("an trom", "steal-from", True), ("nem", "throw-at", True),
    ("om", "hug", False), ("xoa dau", "pat-head", False), ("an ui", "comfort", False), ("bat tay", "shake-hands", False), ("cung ly", "toast", False),
    ("keo", "pull", False), ("duoi", "chase", False), ("tron", "flee-from", False), ("nap", "hide-from", False), ("ri tai", "whisper-to", False),
    ("chi vao", "point-at", False), ("cuoi nhao", "laugh-at", False), ("vay chao", "wave-to", False), ("goi", "call-to", False), ("nhin", "look-at", False),
    ("mang", "scold", False), ("can", "argue", False), ("xin", "beg", False), ("cui chao", "bow-to", False), ("quy", "kneel-before", False),
    ("day", "push", False), ("danh", "hit", False), ("da", "kick", False), ("cong", "carry", False), ("do day", "help-up", False), ("cuu", "rescue", False),
    ("di toi", "lead", False), ("di theo", "follow", False), ("nhay voi", "dance-with", False), ("choi voi", "play-with", False), ("vuot ve", "pet", False),
]
TIME_WORDS = {"binh minh": "dawn", "rang sang": "dawn", "sang som": "dawn", "buoi sang": "morning", "sang": "morning", "trua": "noon",
              "chieu": "afternoon", "hoang hon": "sunset", "chieu ta": "sunset", "chang vang": "dusk", "toi": "night", "dem": "night", "khuya": "night"}
WEATHER_WORDS = {"nang": "sunny", "quang": "clear", "may": "cloudy", "u am": "overcast", "mua": "rain", "bao": "thunderstorm", "sam": "thunderstorm",
                 "tuyet": "snow", "suong": "fog", "gio": "windy"}
PROP_WORDS = {
    "ban nhua": "plastic-table", "ghe nhua": "plastic-stool", "can": "market-scale", "may tinh tien": "cash-register", "heo dat": "piggy-bank",
    "hu tien": "coin-jar", "bep than": "coal-stove", "day phoi": "clothesline", "chuong gio": "wind-chime", "den duong": "street-light",
    "mai ton": "tin-eave", "bia hoi": "bia-hoi-set", "meo than tai": "lucky-cat", "ban": "table", "ghe": "chair", "giuong": "bed", "tu lanh": "fridge",
    "ti vi": "tv", "tivi": "tv", "bep": "stove", "gieng": "well", "cay": "tree", "xe dap": "bicycle", "xe may": "motorbike", "o to": "car",
    "thuyen": "boat", "ban tho": "altar", "rom": "haystack", "hang rao": "fence", "cong": "gate", "chum": "water-jar", "lua trai": "campfire",
    "sofa": "sofa", "ke sach": "bookshelf", "quay": "counter", "sap": "stall",
}
def _prop_vi() -> dict[str, str]:
    """folded Vietnamese name → prop key: prop_vi.json (every library piece) over the hand-made PROP_WORDS"""
    out: dict[str, str] = {}
    f = Path(__file__).with_name("prop_vi.json")
    if f.exists():
        try:
            for k, names in json.loads(f.read_text(encoding="utf-8")).items():
                if k in VOCAB["props"]:
                    for n in names:
                        out.setdefault(fold(n), k)
        except (ValueError, AttributeError):
            pass
    out.update(PROP_WORDS)
    return out


_PROP_VI: dict[str, str] | None = None
_TONED: dict[str, str] | None = None


def _PROP_TONED() -> dict[str, str]:
    """exact (toned) Vietnamese name → prop key: 'ô chợ' and 'ổ chó' fold to the same letters"""
    global _TONED
    if _TONED is None:
        _TONED = {}
        f = Path(__file__).with_name("prop_vi.json")
        if f.exists():
            try:
                for k, names in json.loads(f.read_text(encoding="utf-8")).items():
                    if k in VOCAB["props"]:
                        for n in names:
                            _TONED.setdefault(unicodedata.normalize("NFC", n.lower()), k)
            except (ValueError, AttributeError):
                pass
        for pre in ("cái ", "chiếc ", "con ", "một "):  # 'cái ô chợ' → 'ô chợ'
            for n, k in list(_TONED.items()):
                _TONED.setdefault(pre + n, k)
    return _TONED


def _prop_key(w: str) -> str | None:
    """'cái chõng tre' → 'bamboo-daybed': exact name, then the longest library name inside the words (whole words)"""
    global _PROP_VI
    if _PROP_VI is None:
        _PROP_VI = _prop_vi()
    w = w.strip()
    if w in _PROP_VI:
        return _PROP_VI[w]
    w = re.sub(r"^(?:cai|chiec|con|mot|nhung|cac|may|vai|bo|toa|ngoi)\s+", "", w)
    if w in _PROP_VI:
        return _PROP_VI[w]
    hits = [n for n in _PROP_VI if len(n) > 3 and re.search(rf"(?<!\w){re.escape(n)}(?!\w)", w)]
    return _PROP_VI[max(hits, key=len)] if hits else None


HAT_WORDS = {"mu phot": "fedora", "non la": "non_la", "mu coi": "mu_coi", "khan dong": "khan_dong", "khan vanh": "khan_vanh", "mu cong an": "police_cap",
             "mu y ta": "nurse_cap", "mu cu nhan": "grad_cap", "mu bao ho": "hard_hat", "mu dau bep": "chef_hat", "mu sinh nhat": "party_hat",
             "mu noel": "santa_hat", "mu rong vanh": "sun_hat", "mu luoi trai": "cap", "mu len": "beanie", "mu rom": "straw_hat", "vuong mien": "crown",
             "khan tram": "kerchief", "mu cao boi": "cowboy_hat", "mu phu thuy": "witch_hat",
             "mu xung thien": "xung_thien", "mu vua": "xung_thien", "mu canh chuon": "canh_chuon", "mu quan": "canh_chuon",
             "non chop": "non_chop", "non linh": "non_chop", "bang long vu": "feather_band", "bang da thu": "feather_band", "long vu": "feather_band",
             "mu phi hanh": "space_helmet", "mu du hanh": "space_helmet", "phi hanh gia": "space_helmet", "mu kinh vu tru": "space_helmet"}
TOP_WORDS = {"ao da thu": "fur", "khoac da thu": "fur", "da thu": "fur", "vay da thu": "fur", "long bao": "long_bao", "hoang bao": "long_bao", "ao vua": "long_bao",
             "ao rong": "long_bao", "hoang de": "long_bao", "nha vua": "long_bao", "vien quan": "quan_phuc", "quan lai": "quan_phuc", "ao quan": "quan_phuc", "quan phuc": "quan_phuc", "ao bo tu": "quan_phuc", "trieu phuc": "quan_phuc",
             "do phi hanh": "spacesuit", "bo do phi hanh": "spacesuit", "do du hanh": "spacesuit", "phi hanh gia": "spacesuit", "do vu tru": "spacesuit",
             "ao khoac jean": "tee_jacket", "ao khoac": "tee_jacket", "ao gio": "tee_jacket", "ao polo": "polo", "ao ba lo": "tank", "ao 3 lo": "tank",
             "ao so mi hoa": "ao_so_mi_hoa", "ao hoa": "ao_so_mi_hoa", "ao the thao": "ao_the_thao", "ao dau": "ao_the_thao", "ao gile": "ao_gile",
             "ao yem": "yem", "ao mua": "ao_toi", "yem": "overalls", "quan yem": "overalls", "dong phuc": "shirt", "ao co tau": "ao_co_tau",
             "ao blouse": "lab_coat", "ao trang bac si": "lab_coat", "tap de": "apron", "kimono": "kimono", "ao dai": "ao_dai", "com le": "suit",
             "vest": "suit", "ao ba ba": "ba_ba", "ao linh": "ao_linh", "ao hoc sinh": "ao_hoc_sinh", "ao thun": "tshirt", "ao phong": "tshirt",
             "so mi": "shirt", "ao len": "sweater", "hoodie": "hoodie", "vay lien": "dress", "ao tu than": "tu_than", "ao yem": "yem", "ao the": "ao_the"}
# checked in order: the first (most specific) match wins
HAIR_WORDS = [("de chom", "chom"), ("toc chom", "chom"), ("trai dao", "chom"), ("toc bu xu dai", "wild"), ("toc rung", "wild"), ("toc nguyen thuy", "wild"), ("toc xoa", "wild"), ("hai bim", "pigtails"), ("toc duoi ngua", "ponytail"), ("duoi ngua", "ponytail"), ("buoi toc", "ponytail"), ("cot toc", "ponytail"),
              ("bui toc", "bun_f"), ("toc bui", "bun_f"), ("toc bob", "bob"), ("toc ngang vai", "bob"), ("toc xoan", "curly"), ("toc uon", "wavy"),
              ("toc xu", "afro"), ("toc roi", "messy"), ("toc bu xu", "messy"), ("dau dinh", "buzz"), ("toc cat cua", "buzz"), ("toc dung", "spiky"),
              ("toc vuot", "side_part"), ("toc re ngoi", "side_part"), ("toc mohican", "mohawk"), ("hoi dau", "receding"), ("dau hoi", "bald"), ("bi hoi", "bald"), ("dau troc", "bald"), ("troc", "bald"),
              ("toc bac", "white_long"), ("toc dai", "long"), ("toc ngan", "short"), ("toc tem", "pixie")]
FEET_WORDS = {"di ung": "boots", "ung cao su": "boots", "giay bot": "boots", "guoc": "clogs", "chan dat": "bare", "chan tran": "bare", "dep to ong": "sandals", "dep le": "sandals", "dep lao": "sandals", "dep cao su": "sandals", "di dep": "sandals", "sandal": "sandals", "giay the thao": "shoes", "giay": "shoes", "sneaker": "shoes"}
BOTTOM_WORDS = {"quan jean": "pants", "quan bo": "pants", "quan dai": "pants", "quan tay": "pants", "quan au": "pants", "quan kaki": "pants",
                "quan short": "shorts", "quan dui": "shorts", "quan ngan": "shorts", "quan dui soc": "shorts_striped", "quan xa lon": "quan_xa_lon",
                "chan vay": "skirt", "vay ngan": "skirt", "vay xoe": "skirt"}
NECK_WORDS = {"tai nghe": "headphones", "ca vat": "tie", "no co": "bowtie", "that no": "bowtie", "khan quang co": "scarf", "khan choang": "scarf",
              "khan len": "scarf", "day chuyen": "necklace", "chuoi ngoc": "pearls", "huy chuong": "medal"}
COLORS = {"do": "#C8352E", "vang": "#F2C94C", "xanh la": "#5FA34A", "xanh duong": "#3D6B8F", "xanh": "#3D6B8F", "tim": "#6A3E5A", "hong": "#E07A8C",
          "nau": "#7A6A4E", "den": "#2A2E35", "trang": "#F4F1EA", "xam": "#8A8F96", "cam": "#E8893A"}
# clothes colours for a character whose description names none (main, trim): earthy village tones and a few bright ones
TOP_PALETTE = [("#C8352E", "#7E1F1A"), ("#3D6B8F", "#25445E"), ("#5FA34A", "#3A6A2C"), ("#E8893A", "#9A5420"), ("#6A3E5A", "#432638"),
               ("#F2C94C", "#A8862A"), ("#4F8F8A", "#2F5B57"), ("#9C5B3F", "#5E3726"), ("#E07A8C", "#9A4A58"), ("#7A6A4E", "#4A3F2E"),
               ("#2F5E8E", "#1C3A58"), ("#B5523B", "#6E3022"), ("#D9A13B", "#8A6222")]  # no grey / white: dull on screen
SHOT_WORDS = {"rong": "wide", "toan canh": "wide", "vua": "medium", "trung": "medium", "can": "closeup"}
SLOTS = ["left", "right", "center", "far-left", "far-right"]


def _find(table, text: str, toned: dict[str, str] | None = None):
    """first table entry whose folded words are in `text`; a key in `toned` also needs its real spelling there"""
    f = fold(text)
    low = unicodedata.normalize("NFC", text.lower())
    for k, v in (table.items() if isinstance(table, dict) else table):
        if re.search(rf"(?<![a-z]){re.escape(k)}(?![a-z])", f):
            if toned and k in toned and not re.search(rf"(?<!\w){toned[k]}(?!\w)", low):
                continue
            return v
    return None


# weather words that fold onto everyday ones: "mùa xuân" is not "mưa" (2026-12-18: every Tết set rained), "giờ" not "gió"
WEATHER_TONED = {"mua": "mưa", "bao": "bão", "may": "mây", "nang": "nắng", "sam": "sấm", "gio": "gió", "suong": "sương",
                 "quang": "quang", "tuyet": "tuyết", "u am": "u ám"}


# folded words that mean two things: only taken when the real spelling (with its tone mark) is there
TONE_CHECK = {"keo": "kéo", "ca": "cá", "ga": "gà", "dua": "dừa", "o": "ô", "tam": "tăm", "can": "cần", "bat": "bát", "dao": "dao", "ten": "tên", "roi": "roi"}


def _item(text: str) -> str:
    f = fold(text)
    low = text.lower()
    best = ""
    for k, v in ITEM_WORDS.items():  # longest match wins ("may tinh xach tay" over "may tinh")
        if k in TONE_CHECK and not re.search(rf"(?<!\w){TONE_CHECK[k]}(?!\w)", low):
            continue
        if re.search(rf"(?<![a-z]){re.escape(k)}(?![a-z])", f) and len(k) > len(best):
            best = k
    if best:
        return ITEM_WORDS[best]
    # the close-up words that are hand items ("nắm xôi", "ấm chè")
    low_n = unicodedata.normalize("NFC", low)
    hits = [w for w, k in INSERT_WORDS.items() if k in VOCAB["items"] and len(fold(w)) > 3
            and (re.search(rf"(?<!\w){re.escape(w)}(?!\w)", low_n) or re.search(rf"(?<![a-z]){re.escape(fold(w))}(?![a-z])", low_n))]
    if hits:
        return INSERT_WORDS[max(hits, key=len)]
    # the library's own names also work: "cầm smartphone-selfie"
    for k in re.findall(r"[a-z][a-z0-9-]+", low):
        if k in VOCAB["items"]:
            return k
    return ""


# words that put a script in today's world: unnamed clothes then default to modern ones, not folk-tale tunics and clogs
MODERN = re.compile(r"(?<![a-z])(?:dien thoai|smartphone|may tinh|laptop|internet|facebook|tiktok|cong ty|van phong|sep|shipper|grab|xe may|o to|"
                    r"chung cu|can ho|phong tro|sieu thi|ca phe|tra sua|jean|ao thun|ao khoac|hoodie|so mi|giay the thao|balo|tai nghe|"
                    r"sinh vien|dai hoc|benh vien|bac si|cong an|tau dien|may bay|wifi|game|youtube|livestream)(?![a-z])")


def _modernize(kit: dict, f: str, female: bool, age: str) -> None:
    """fill what the description left out with today's clothes"""
    if not _find(TOP_WORDS, f) and kit["top"]["kind"] in ("tunic", "ba_ba", "tu_than", "ao_dai", "short_shirt"):
        kit["top"]["kind"] = "tshirt" if age == "child" else ["tshirt", "polo", "shirt", "hoodie", "tee_jacket"][len(f) % 5]
    if not _find(BOTTOM_WORDS, f) and not re.search(r"(?<![a-z])vay(?![a-z])", f):
        kit["bottom"] = {"kind": "shorts" if age == "child" else "pants", "color": kit.get("bottom", {}).get("color", "#2B3550")}
    if not _find(FEET_WORDS, f) and kit.get("feet") in ("bare", "clogs"):
        kit["feet"] = "shoes"
    if kit["hair"]["style"] in ("topknot", "man_bun") and not re.search(r"bui|tui", f):
        kit["hair"]["style"] = "short"
    if not re.search(r"(?<![a-z])(?:rau|ria)(?![a-z])", f) and age != "old":
        kit.pop("beard", None)


def _kit_from(desc: str, female: bool, age: str, name: str, modern: bool = False, salt: str = "") -> dict:
    from .art import _fallback_kit

    kit = _fallback_kit(name, female, age)
    f = fold(desc)
    if modern or MODERN.search(f):
        _modernize(kit, f, female, age)
    if hat := _find(HAT_WORDS, desc):
        kit["head"] = hat
    elif re.search(r"(?<!\w)toc(?!\w)|dau troc|hoi dau", f) or "khong mu" in f:
        kit.pop("head", None)  # the hair was described and no hat named: show the hair, not a random head covering
    if re.search(r"(?<![a-z])kinh(?![a-z])", f) and not re.search(r"kinh (?:doanh|te|nghiem|di)", f):
        kit["glasses"] = "round"
    if re.search(r"rau de", f):
        kit["beard"] = {"style": "goatee", "color": kit["hair"]["color"]}
    elif re.search(r"rau quai non|rau rap", f):
        kit["beard"] = {"style": "full", "color": kit["hair"]["color"]}
    elif re.search(r"ria", f):
        kit["beard"] = {"style": "moustache", "color": kit["hair"]["color"]}
    elif re.search(r"rau dai|rau", f):
        kit["beard"] = {"style": "long", "color": kit["hair"]["color"]}
    for k, st in HAIR_WORDS:
        if re.search(rf"(?<![a-z]){re.escape(k)}(?![a-z])", f):
            kit["hair"]["style"] = st
            break
    # a shaved Northern village kid keeps a tuft at the front (đầu trọc để chỏm): a plain bald cube read as a marshmallow
    # (user 2026-12-15 "nhân vật, hình ảnh vẫn chưa được")
    if kit["hair"]["style"] == "bald" and re.search(r"tre|be|child|kid|nho", fold(age or "")):
        kit["hair"]["style"] = "chom"
    if top := _find(TOP_WORDS, desc):
        kit["top"]["kind"] = top
    if re.search(r"(?<![a-z])kinh vuong|kinh can|kinh gong vuong", f):
        kit["glasses"] = "square"
    if feet := _find(FEET_WORDS, desc):
        kit["feet"] = feet
    if bottom := _find(BOTTOM_WORDS, desc):
        kit["bottom"] = {**kit.get("bottom", {}), "kind": bottom, "color": kit.get("bottom", {}).get("color", "#2B3550")}
        if re.search(r"jean|bo", f) and bottom == "pants":
            kit["bottom"]["color"] = "#4F6D8F"
    if neck := _find(NECK_WORDS, desc):
        kit["neck"] = neck
    if kit["top"]["kind"] == "spacesuit":  # a whole suit: white top and legs, boots, the helmet unless said otherwise
        kit["top"].update({"main": "#F2F4F7", "under": "#D9DDE2", "trim": "#2E5EAA"})
        kit["bottom"] = {"kind": "pants", "color": "#E4E7EC"}
        if not feet:
            kit["feet"] = "boots"
        if not hat:
            kit["head"] = "space_helmet"
    # the old days, dressed the way they were unless said otherwise: hide and bare feet; the king in yellow; a mandarin
    top_k = kit["top"]["kind"]
    if top_k == "fur":
        kit["top"].update({"main": "#9A6A3C", "trim": "#6E4524"})
        kit["bottom"] = {"kind": "none", "color": kit.get("skin", "#E8B48A")}
        kit["feet"] = feet or "bare"
    elif top_k == "long_bao":
        kit["top"].update({"main": "#F2C230", "trim": "#C8352E"})
        kit["feet"] = feet or "boots"
        if not hat:
            kit["head"] = "xung_thien"
    elif top_k == "quan_phuc":
        kit["top"].update({"main": "#2F5E8E" if "xanh" in f else "#8E2F3A", "trim": "#E8B83A"})
        kit["feet"] = feet or "boots"
        if not hat:
            kit["head"] = "canh_chuon"
    elif kit.get("head") == "non_chop" and not top:  # a guard / bailiff (lính lệ): black tunic, red sash
        kit["top"].update({"kind": "tunic", "main": "#2A2A30", "trim": "#C8352E"})
        kit["bottom"] = {"kind": "pants", "color": "#2A2A30"}
        kit["feet"] = feet or "bare"
    # an alien / robot is still a vector puppet: a skin colour says what it is
    if re.search(r"(?<![a-z])(?:nguoi ngoai hanh tinh|sinh vat ngoai hanh tinh|alien)(?![a-z])", f):
        kit["skin"] = "#8FD18A"
    elif re.search(r"(?<![a-z])(?:nguoi may|robot|android)(?![a-z])", f):
        kit["skin"] = "#C9D1DA"
    if re.search(r"(?<![a-z])(?:ba lo|balo|tui deo cheo|tui deo|cap sach)(?![a-z])", f):
        kit["bag"] = "satchel"
    if re.search(r"(?<![a-z])ao khoac jean|ao bo(?![a-z])", f):
        kit["top"]["main"] = "#4F6D8F"
    # "áo vàng", "váy hồng": colours of top / bottom. The top's colour comes only from "áo / váy …" itself: "quần" was in
    # this pattern and "áo khoác bông, quần đen" put Mẹ in black from head to foot in every story (2026-12-18)
    named_top = re.search(r"(?:ao|vay)\s+[a-z ]*?(do|vang|xanh la|xanh duong|xanh|tim|hong|nau|den|trang|xam|cam)(?![a-z])", f)
    if named_top:
        kit["top"]["main"] = COLORS[named_top.group(1)]
    elif salt and kit["top"]["kind"] not in ("spacesuit", "fur", "long_bao", "quan_phuc"):
        # no colour named: a colour of THIS story, not of the name — "Mẹ" / "Tũn" came out in the same clothes in every
        # video and every cover looked like the last one (user 2026-12-18 "lúc nào cũng chỉ có 2 người giống hệt nhau")
        import hashlib
        hh = int(hashlib.sha1(f"{salt}|{name}".encode("utf-8")).hexdigest(), 16)
        main, trim = TOP_PALETTE[hh % len(TOP_PALETTE)]
        kit["top"].update({"main": main, "trim": trim})
    if m := re.search(r"(vay|quan)\s+(do|vang|xanh la|xanh duong|xanh|tim|hong|nau|den|trang|xam|cam)(?![a-z])", f):
        kit["bottom"] = {"kind": "skirt" if m.group(1) == "vay" else kit["bottom"]["kind"] if kit["bottom"]["kind"] != "skirt" else "pants", "color": COLORS[m.group(2)]}
    return kit


def _english_place(desc: str) -> str:
    """vectorbg.compose reads Vietnamese and English; a few key words in English help it pick the right kind of place.
    Matched WITH tone marks (2026-12-14): folded, "chấn song" (window bars) read as "sông" (river bank) and turned a
    bedroom into a river bank; "cho" (give / dog) as "chợ", "chưa" as "chùa", "săn" as "sân", "phở" as "phố"."""
    t = unicodedata.normalize("NFC", desc.lower())
    has = lambda k: re.search(rf"(?<!\w){k}(?!\w)", t) is not None  # noqa: E731
    tags = []
    indoor = any(has(k) for k in ("trong nhà", "phòng", "bếp", "lớp học", "bệnh viện", "văn phòng", "căn hộ", "chung cư", "nhà tắm", "thư viện",
                                  "gian buồng", "buồng ngủ", "trong buồng", "gian nhà", "nhà trên", "gian giữa", "gian bên"))
    # "nhà bác Thìn, bàn uống nước, cây quất, tủ gỗ": a house named with its furniture is its inside (it came out as a
    # garden, 2026-12-18); "sân nhà", "ngõ", "vườn" stay outside
    if not indoor and has("nhà") and not any(has(k) for k in ("sân", "vườn", "ngõ", "cổng", "ngoài", "hiên")) \
            and any(has(k) for k in ("tủ", "bàn thờ", "giường", "phản", "sập", "bàn uống nước", "bàn nước", "ghế", "salon", "tivi", "giá sách", "chạn")):
        indoor = True
    if indoor:
        tags.append("inside, interior room")
    for k, v in (("trong nhà", "inside a house"), ("phố", "town street pavement with shop houses"), ("chợ", "market street with stalls"),
                 ("làng", "vietnamese village yard"), ("sân", "yard"), ("rừng", "forest"), ("núi", "mountains"), ("biển", "beach and sea"),
                 ("sông", "river bank"), ("đồng lúa", "rice fields"), ("trường", "school"), ("bệnh viện", "hospital"), ("văn phòng", "office"),
                 ("bếp", "kitchen"), ("chùa", "pagoda"), ("công viên", "park"),
                 ("ngõ xóm", "vietnamese village lane, countryside"), ("đường làng", "vietnamese village lane, countryside"),
                 ("rặng tre", "village bamboo hedges"), ("lũy tre", "village bamboo hedges")):
        if indoor and v in ("yard", "vietnamese village yard", "vietnamese village lane, countryside", "village bamboo hedges", "garden", "town street pavement with shop houses", "market street with stalls", "forest", "beach and sea", "river bank"):
            continue
        if has(k):
            tags.append(v)
    return (", ".join(dict.fromkeys(tags)) + " — " if tags else "") + desc


# close-up objects named the way people say them (checked before the looser item / set-piece word search)
INSERT_WORDS = {"diều": "kite-flying", "diều sáo": "kite-flying", "đèn diều": "kite-flying", "chuông": "temple-bell", "chuông đồng": "temple-bell",
                "xôi": "rice-ball", "nắm xôi": "rice-ball", "ấm chè": "teapot", "ấm trà": "teapot", "đèn pin": "flashlight", "loa": "megaphone",
                "đuốc": "torch", "nồi": "pot", "nồi đồng": "pot", "gà": "chicken", "gà mái": "chicken", "đèn bão": "oil-lamp", "đèn dầu": "oil-lamp",
                "trứng": "egg-tray-stack", "thư": "letter", "sách": "book", "tiền": "money", "chìa khóa": "key", "chìa khoá": "key"}
ANIMAL_WORDS = [("con cho", "dog"), ("cho", "dog"), ("con meo", "cat"), ("meo", "cat"), ("ga trong", "rooster"), ("con ga", "rooster"), ("trau", "buffalo"),
                ("con lon", "pig"), ("ngua", "horse"), ("de", "goat"), ("con chuot", "mouse"), ("tho", "rabbit"), ("khi", "monkey"), ("rua", "turtle"),
                ("ech", "frog"), ("con chim", "bird"), ("con ca", "fish"), ("ho", "tiger"), ("cao", "fox"), ("gau", "bear"), ("voi", "elephant")]
CAMERA_WORDS = {"day vao": "dolly-in", "keo ra": "dolly-out", "lia trai": "truck-left", "lia phai": "truck-right", "vong quanh": "orbit-left",
                "ha xuong": "crane-down", "nang len": "crane-up", "goc thap": "low", "rung": "handheld"}


# ── the automatic picture of a narrator line (no `>` line above it): what the words are about is what is seen ──
CROWD_RE = re.compile(r"(?<![a-z])(?:ca lang|dan lang|moi nguoi|ca xom|dam dong|bo con|ai nay|ca dam|ca bon|tat ca bon|nguoi lang)(?![a-z])")
SCENERY_RE = re.compile(r"(?<![a-z])(?:dem|man dem|trang|gio|bau troi|canh dong|dong lua|ruong|dong song|con song|nui|khu rung|mua|suong|binh minh|"
                        r"hoang hon|mat troi|ngoi sao|vi sao|lang que|xom|con duong|ngoai dong|tieng)(?![a-z])")
# "tôi" as the one doing something: at the start of a clause ("Tôi móc túi", "rồi tôi chạy"), not "mẹ tôi", "nhìn tôi"
_ME_RE = re.compile(r"(?:^|[.,;:!?…]\s*|(?<!\w)(?:thì|rồi|nhưng|còn|và|lúc|khi|mà|vì|nên|chỉ có)\s+)((?:[Tt]ôi|[Mm]ình))(?!\w)")
PRONOUN_RE = re.compile(r"(?<![a-z])(?:no|ong ay|ba ay|co ay|anh ay|chi ay|ong ta|ba ta|han|thang be|con be|thang nho|ong lao|ba lao)(?![a-z])")
IDIOMS_RE = re.compile(r"da gà|gà gáy|ngồi trên đống lửa|nước đổ lá khoai|đầu tàu|mặt trời mọc")  # words that name no thing
_THINGS: list = []


def _named_piece(low: str) -> str | None:
    """a set piece (vocab props) a line names — "cái giếng", "khúc gỗ", "con đò" — longest name first"""
    if not _THINGS:
        words = {w: k for w, k in _PROP_TONED().items() if len(w) > 3 and k in VOCAB["props"]}
        _THINGS.append((re.compile(r"(?<!\w)(" + "|".join(re.escape(w) for w in sorted(words, key=len, reverse=True)) + r")(?!\w)"), words))
    rx, words = _THINGS[0]
    mm = rx.search(IDIOMS_RE.sub(" ", low))
    return words[mm.group(1)] if mm else None


TITLES = {"ong", "ba", "co", "chu", "bac", "anh", "chi", "em", "be", "thang", "con", "cu", "lao", "me", "bo", "di", "thim", "mu", "co", "cau"}


def _directive(part: str, d: dict, char_name) -> str:
    """one part of a `> …` picture line, read into `d` (applied to the next spoken line); returns an error or ''"""
    f = fold(part)
    if f in ("toan canh", "tren cao", "tu tren cao", "ca lang", "nhin tu tren"):
        d["aerial"] = True
        return ""
    if f in ("canh trong", "khong nguoi", "vang nguoi"):
        d["empty"] = True
        return ""
    if f in ("hoi tuong", "nho lai", "ngay xua"):
        d["flashback"] = True
        return ""
    if f in ("rong", "canh rong"):
        d["shot"] = "wide"
        return ""
    if f in ("vua", "canh vua", "hai nguoi"):
        d["shot"] = "medium"
        return ""
    if f in CAMERA_WORDS:
        d["camera"] = CAMERA_WORDS[f]
        return ""
    if m := re.match(r"(?:can|can mat|soi)\s+(.+)$", f):
        rest = part.split(None, 2 if f.startswith("can mat") else 1)[-1].strip()
        if who := char_name(re.sub(r"\s*\(.*\)\s*$", "", rest)):
            d["close"] = who
            if mm := re.search(r"\((.*)\)", rest):
                d.setdefault("acts", []).append((who, mm.group(1)))
            return ""
        low = unicodedata.normalize("NFC", re.sub(r"^(?:cái|chiếc|con|quả|một|cục|nắm)\s+", "", rest.lower()).strip())
        key = (rest if rest in VOCAB["items"] or rest in VOCAB["props"] else "") or INSERT_WORDS.get(low) or _PROP_TONED().get(low) \
            or _PROP_TONED().get(unicodedata.normalize("NFC", rest.lower())) or _item(rest) or _prop_key(fold(rest))
        if not key:
            return f"không có đồ vật '{rest}' để quay cận — xem Thư viện đạo cụ"
        d["insert"] = key
        return ""
    m = re.match(r"([^(]+?)\s*(?:\((.*)\))?\s*$", part)
    if m and (who := char_name(m.group(1))) and who != NARRATOR:
        d.setdefault("acts", []).append((who, m.group(2) or ""))
        return ""
    return f"không hiểu chỉ định hình '{part}' (cận <tên|đồ>, toàn cảnh, cảnh trống, hồi tưởng, <Tên> (việc làm))"


_REST = {"lying", "sleeping", "sitting", "sitting-ground", "kneeling", "unconscious", "lying-face-down", "dead"}
# what the hands do while the body rests (lying, sitting): the renderer keeps the body where it was (cli sitAs)
_HANDS = {"fanning", "eating", "reading", "showing", "throwing", "dropping", "lighting", "phoning", "pouring", "waving", "pointing",
          "covering-mouth", "praying", "writing", "sewing", "counting-money", "cooking", "fighting"}
_SEATED = {"sitting", "sitting-ground", "crouching", "squatting", "kneeling"}
_MOVES = {"standing", "walking", "running", "jumping", "falling", "stomping", "tiptoeing", "climbing", "flying", "swimming", "hiding",
          "carrying", "digging", "carrying-pole", "crawling", "talking"}
_GETUP_RE = re.compile(r"dậy|đứng lên|ra khỏi giường|xuống giường|tỉnh giấc|tỉnh dậy|choàng tỉnh")


def _kept(pose: str, before: str | None) -> str:
    """the pose someone keeps for the next lines: a lasting one, else — when the hands did something (fanned, struck a
    match, ate) while lying or sitting — that lying / sitting, else standing (2026-12-15)"""
    if pose in LASTING:
        return pose
    if before in (_REST | _SEATED) and pose not in _MOVES:
        return before
    return "standing"


def _apply_directive(beat: dict, d: dict, scene: dict, member) -> None:
    """the `>` line onto its beat: who is seen doing what, how close, from where"""
    for who, note in d.get("acts", []):
        m = member(who, note, who == beat["speaker"])
        if who not in scene["present"]:
            scene["present"].append(who)
        slot = scene.setdefault("slots", {}).get(who)
        cur = next((c for c in beat["cast"] if c["who"] == who), None)
        # a narrator line nobody directed does not get someone up: "Lần trước mẹ đi theo, đứng chờ ngoài cửa" is a memory,
        # Mẹ still lies there now (2026-12-14). Only words of getting up (dậy, đứng lên, tỉnh…) end a lying / seated posture.
        # someone sitting who does something with the hands keeps the new pose: the renderer keeps them seated (sitAs)
        hands_only = cur and cur.get("pose") in _SEATED and m.get("pose") not in _MOVES
        if d.get("auto") and cur and cur.get("pose") in _REST and m.get("pose") not in _REST and not hands_only and not _GETUP_RE.search(note.lower()):
            m["pose"] = cur["pose"]
            m.pop("to", None)
            if str(m.get("action", "")).startswith(("walk", "run", "exit", "enter")):
                m["action"] = "idle"
        if cur:
            m["at"] = cur["at"]
            beat["cast"][beat["cast"].index(cur)] = m
        elif len(beat["cast"]) < 5:
            used = {c["at"] for c in beat["cast"]}
            m["at"] = slot if slot and slot not in used else next(x for x in SLOTS if x not in used)
            beat["cast"].append(m)
        if m.get("to") == "away" or str(m.get("action", "")).startswith("exit"):  # ran off: not in the next line
            scene["present"] = [w for w in scene["present"] if w != who]
            scene["slots"].pop(who, None)
            scene.setdefault("poses", {}).pop(who, None)
            beat.setdefault("focus", who)
            continue
        scene["slots"].setdefault(who, m.get("at", "center"))
        keep = {"who": who, "pose": _kept(m["pose"], m.get("sit_as") or scene.get("poses", {}).get(who, {}).get("pose"))}
        if m.get("holding") and not m.get("act"):
            keep["holding"] = m["holding"]
        scene.setdefault("poses", {})[who] = keep
        beat.setdefault("focus", who)
    if d.get("shot"):
        beat["shot"] = d["shot"]
    if d.get("close"):
        beat["shot"], beat["focus"] = "closeup", d["close"]
        if d["close"] not in [c["who"] for c in beat["cast"]] and len(beat["cast"]) < 5:
            used = {c["at"] for c in beat["cast"]}
            beat["cast"].append({"who": d["close"], "pose": "standing", "at": next(x for x in SLOTS if x not in used)})
    if d.get("insert"):
        beat["shot"], beat["object"] = "insert", d["insert"]
    if d.get("aerial"):
        beat["shot"], beat["camera"] = "wide", "aerial"
    if d.get("camera"):
        beat["camera"] = d["camera"]
    if d.get("flashback"):
        beat["mood"] = "flashback"
    if d.get("empty"):
        beat["cast"], beat["empty"] = [], True


def _same_room_same_things(raw: dict) -> None:
    """A place keeps its furniture every time the story comes back to it: a second `@nha` that listed fewer things made
    the tea table vanish between two shots of the same room (user 2026-12-18 "chuyển cảnh còn bị mất đạo cụ"). Every
    thing ever listed for a place is added (where it first stood) to its other beats, unless that spot is taken; a
    burning / burnt state stays only where the script set it."""
    beats = [b for c in raw.get("chapters", []) for b in c["beats"]] + list((raw.get("short") or {}).get("beats") or [])
    seen: dict[str, list[dict]] = {}
    for b in beats:
        for pr in b.get("props") or []:
            lst = seen.setdefault(b.get("place") or "", [])
            if not any(q["kind"] == pr["kind"] for q in lst):
                lst.append({k: v for k, v in pr.items() if k not in ("burning", "burnt")})
    for b in beats:
        if not b.get("place") or b.get("empty") is True and not b.get("props"):
            continue
        have = list(b.get("props") or [])
        if not have:  # a scene the script left bare on purpose ("cảnh trống") keeps nothing; a scene with no list gets the room's
            if b.get("empty"):
                continue
        kinds = {q["kind"] for q in have}
        spots = {(q.get("at"), bool(q.get("back"))) for q in have}
        for pr in seen.get(b["place"], []):
            if pr["kind"] in kinds or (pr.get("at"), bool(pr.get("back"))) in spots:
                continue
            have.append({**pr, "id": f"pr{len(have) + 1}"})
            kinds.add(pr["kind"])
            spots.add((pr.get("at"), bool(pr.get("back"))))
        b["props"] = have


def plain_to_script(text: str) -> tuple[StoryScript, list[str]]:
    notes: list[str] = []
    modern = bool(MODERN.search(fold(text)))  # a story set today: unnamed clothes are today's
    raw: dict = {"title": "", "source": "", "description": "", "hashtags": [], "characters": [], "places": [], "chapters": []}
    section = ""
    chars: dict[str, dict] = {}
    places: dict[str, dict] = {}
    cur_beats: list[dict] | None = None
    short: dict | None = None
    scene = {"place": "", "shot": "medium", "present": [], "props": []}
    pending: dict = {}  # the `>` picture line waiting for the next spoken line
    pending_cuts: list[tuple[str, dict, int]] = []  # `> <picture> @words`: cuts inside the next spoken line
    sounds: list[dict] = []  # the `~` sound line waiting for the next spoken line
    music_cue = ""  # a `~ nhạc …` cue waiting for the next spoken line

    def new_scene(place: str, shot: str):
        scene.update(place=place, shot=shot, present=[], props=[], slots={}, poses={}, fresh=True)

    def char_name(s: str) -> str | None:
        s = s.strip()
        if fold(s) in ("nguoi ke", "nguoi ke chuyen", "ke", "narrator", "dan truyen"):
            return NARRATOR
        for n in chars:
            if fold(n) == fold(s):
                return n
        return None

    def member(name: str, note: str, talking: bool) -> dict:
        bare = note
        for n in sorted(chars, key=len, reverse=True):  # "đưa cho Bố Tũn": a name is never read as a pose ("bò")
            bare = re.sub(rf"(?<!\w){re.escape(n)}(?!\w)", " ", bare, flags=re.I)
        # "nằm" folds to "nam" like "nắm" (a handful: "nắm xôi") and "năm": checked with its tone marks
        lying = re.search(r"(?<!\w)nằm(?!\w)", unicodedata.normalize("NFC", bare.lower()))
        found = _find(POSE_WORDS, bare)
        # verbs whose folded spelling is another word ("quật" / "quát", "quạt", "bới" / "bơi"): read with their tones first
        nfc = unicodedata.normalize("NFC", bare.lower())
        toned = [(mt.start(), v) for w, v in TONED_VERBS.items() if (mt := re.search(rf"(?<!\w){w}(?!\w)", nfc))]
        if toned and found not in ("lying", "sleeping", "falling", "crawling", "hiding"):
            found = min(toned)[1]
        # "(ngồi, ăn)": the sitting is the body, the eating is what is seen — the hands' word wins, the body stays seated
        if found in _SEATED:
            rest_txt = fold(re.sub(r"(?<!\w)ngồi( bệt| xổm| chồm hổm)?(?!\w)", " ", nfc))
            for v, _a, _t in ACT_WORDS:  # "an ủi Tí" is comforting, not "ăn"
                if " " in v:
                    rest_txt = re.sub(rf"(?<![a-z]){re.escape(v)}(?![a-z])", " ", rest_txt)
            alt = _find(POSE_WORDS, rest_txt)
            if alt and alt not in _MOVES and alt not in _REST and alt not in _SEATED:
                found = alt
        # a body posture ("nằm") beats a feeling word ("vui, nằm"): the body has to lie there to get up later (2026-12-14)
        if lying and found not in ("sleeping", "lying", "unconscious", "lying-face-down") and found not in _HANDS:
            found = "lying"
        m: dict = {"who": name, "pose": found or ("talking" if talking else "standing")}
        # "(ngồi, quẹt diêm)", "(nằm, phe phẩy quạt)": the hands act, the body stays seated / lying
        if found and found not in _MOVES and found not in _REST and found not in _SEATED:
            fb = fold(bare)
            if lying:
                m["sit_as"] = "lying"
            elif re.search(r"(?<![a-z])(ngoi bet|ngoi xom|ngoi chom hom)(?![a-z])", fb):
                m["sit_as"] = "sitting-ground"
            elif re.search(r"(?<![a-z])ngoi(?![a-z])", fb):
                m["sit_as"] = "sitting"
        f = fold(note)
        for verb, act, takes in ACT_WORDS:
            mm = re.search(rf"(?<![a-z]){re.escape(verb)}(?![a-z])\s*(.*)", f)
            if not mm:
                continue
            rest = mm.group(1)
            partner = None
            for n in chars:
                if fold(n) in rest:
                    partner = n
            if partner:
                m["act"], m["with"] = act, partner
                if takes and (it := _item(rest)):
                    m["holding"] = it
                break
        if "holding" not in m and (mm := re.search(r"(?<![a-z])(?:cam|om|xach|deo|giu)\s+(.*)", f)):
            # look the item up in the words WITH their tone marks: "cầm con cá" is a fish only if "cá" keeps its accent
            # (TONE_CHECK); the folded "con ca" never matched (2026-12-16: the mother's fish was never in her hand)
            raw = unicodedata.normalize("NFC", note.lower())
            vm = re.search(r"(?<!\w)(?:cầm|ôm|xách|đeo|giữ)\s+(.*)", raw)
            if it := _item(vm.group(1) if vm else mm.group(1)):
                m["holding"] = it
        if mm := re.search(r"(?<![a-z])(?:di toi|chay toi|lai gan|chay lai|di lai)\s+(.*)", f):
            for n in chars:
                if fold(n) in mm.group(1):
                    m["to_who"] = n
        if re.search(r"(?<![a-z])(?:chay mat|bo chay|chay bien|chay tan|chay toan loan|chay tran)(?![a-z])", f):
            m["action"] = ("exit-left", "exit-right")[sum(map(ord, name)) % 2]  # runs off the side of the picture
        elif re.search(r"(?<![a-z])(?:bo di|di ra|chay di|ra ve)(?![a-z])", f):
            m["to"] = "away"
        # "(cười, rồi khóc)": a second pose that comes on the hit
        if (mm := re.search(r"(?<![a-z])roi\s+(.*)", f)) and re.search(r"(?<!\w)rồi(?!\w)", unicodedata.normalize("NFC", note.lower())):
            # "rồi nằm" / "rồi đứng": single words checked with their tone marks ("nam" is also "nắm", "dung" "đúng")
            tail = unicodedata.normalize("NFC", note.lower()).split("rồi", 1)[-1]
            after = _find(POSE_WORDS, mm.group(1)) or ("lying" if re.search(r"(?<!\w)nằm(?!\w)", tail)
                                                        else "standing" if re.search(r"(?<!\w)đứng(?!\w)", tail) else None)
            if after and after != m["pose"]:
                m["pose_after"] = after
        return m

    def place_cast(beat: dict, speaker: str, note: str):
        if speaker != NARRATOR and speaker not in scene["present"]:
            scene["present"].append(speaker)
        cast = []
        for i, who in enumerate(scene["present"][:5]):
            m = member(who, note if who == speaker else "", who == speaker) if who == speaker else dict(scene.get("poses", {}).get(who, {"who": who, "pose": "standing"}))
            m["at"] = scene.setdefault("slots", {}).get(who) or SLOTS[i]
            cast.append(m)
        for m in cast:  # a give / hug partner must be on screen
            if m.get("with") and m["with"] not in [c["who"] for c in cast] and len(cast) < 5:
                cast.append({"who": m["with"], "pose": "standing", "at": SLOTS[len(cast)]})
                scene["present"].append(m["with"])
        for m in cast:  # walking up to someone: to the free slot beside them
            if (tw := m.get("to_who")) and (them := next((c for c in cast if c["who"] == tw), None)):
                near = {"left": "center", "right": "center", "center": "left", "far-left": "left", "far-right": "right"}[them["at"]]
                if near != m["at"] and near not in [c["at"] for c in cast if c is not m]:
                    m["to"] = near
        beat["cast"] = [{k: v for k, v in m.items() if k != "to_who"} for m in cast]
        for m in beat["cast"]:  # where they end up is where they stand next line; gone is gone
            if m.get("to") == "away" or str(m.get("action", "")).startswith("exit"):
                scene["present"] = [w for w in scene["present"] if w != m["who"]]
                scene["slots"].pop(m["who"], None)
            elif m.get("to"):
                scene["slots"][m["who"]] = m["to"]
            else:
                scene["slots"].setdefault(m["who"], m["at"])

    def named_in(text: str) -> list[tuple[str, int]]:
        """people named in a line, in order: the full name in any case ("ông Tư Lù"), or without its title when written
        with its capital ("Tư Lù", "Lẫm" — never "năm" the number for "Bà Năm")"""
        out: dict[str, int] = {}
        for n in sorted(chars, key=len, reverse=True):
            if n == NARRATOR:
                continue
            pats = [(n, re.I)]
            parts = n.split()
            # "Bố Tèo" is not called "Tèo" when Tèo is someone else (2026-12-14: every "Tèo" put his father on stage)
            if len(parts) >= 2 and fold(parts[0]) in TITLES and " ".join(parts[1:]) not in chars:
                pats.append((" ".join(parts[1:]), 0))
            for pat, fl in pats:
                if mm := re.search(rf"(?<!\w){re.escape(pat)}(?!\w)", text, fl):
                    if not any(o <= mm.start() < o + len(k) for k, o in out.items()):
                        out[n] = mm.start()
                    break
        # first person: "Tôi móc túi…" is the hero doing it (2026-12-15: every "tôi" line left Tí standing idle)
        if (me := me_char()) and me not in out and (mm := _ME_RE.search(text)):
            out[me] = mm.start(1)
        return sorted(out.items(), key=lambda x: x[1])

    def me_char() -> str | None:
        """who "tôi" is in a first-person story: the character described "là tôi / người kể", else (when the teller says
        "tôi" three times or more) the one with the most spoken lines"""
        if "me" in scene:
            return scene["me"]
        me = next((n for n, c in chars.items() if re.search(r"(?<!\w)(là tôi|người kể|ngôi thứ nhất|chính tôi)(?!\w)", c.get("look", ""), re.I)), None)
        if not me and len(re.findall(r"(?<!\w)[Tt]ôi(?!\w)", text)) >= 3:
            lines = {n: len(re.findall(rf"^\s*{re.escape(n)}\s*[(:]", text, re.M)) for n in chars
                     if not chars[n].get("kit", {}).get("animal") and fold(n) not in ("dan lang", "moi nguoi", "dam dong", "ca lang")}
            me = max(lines, key=lambda n: lines[n], default=None) if lines and max(lines.values()) >= 2 else None
        scene["me"] = me
        return me

    crowd_char = next((n for n in chars if fold(n) in ("dan lang", "moi nguoi", "dam dong", "ca lang", "nguoi lang", "bo con")), None)

    def auto_picture(beat: dict) -> dict:
        """the picture of a narrator line nobody directed: whoever it names, doing what it says (close on one, the
        group for several); a crowd line from above; a thing someone holds / the set has, close; "nó / ông ấy" on the
        last one seen; a line about the night, the field, the wind, the place alone; else the listener's reaction —
        and never the same framing three lines running"""
        text, f = beat["line"], fold(beat["line"])
        d: dict = {}
        last = scene.get("auto_last")
        names = named_in(text)
        low = unicodedata.normalize("NFC", IDIOMS_RE.sub(" ", text.lower()))
        if names:
            # a hand thing the line names ("cái đèn pin của Tũn", "nắm xôi") is in the hand of the one it is about
            thing = next((w for w in sorted(INSERT_WORDS, key=len, reverse=True) if re.search(rf"(?<!\w){re.escape(w)}(?!\w)", low)
                          and INSERT_WORDS[w] in VOCAB["items"]), None)
            for i, (n, pos) in enumerate(names[:3]):
                clause = re.split(r"[.;!?…:]", text[pos:], maxsplit=1)[0]
                if i == 0 and thing and thing not in clause.lower():
                    clause += f", cầm {thing}"
                d.setdefault("acts", []).append((n, clause))
            # close on the one the line is about (the next named one if the last line was already on them)
            pick = next((n for n, _ in names if last != ("close", n)), None)
            if pick:
                d["close"] = pick
            else:
                d["shot"] = "medium"
            return d
        # a set piece the line names ("cái giếng", "khúc gỗ", "con đò"): put it in the place and go to it
        if (piece := _named_piece(low)) and last != ("insert", piece):
            if not any(p["kind"] == piece for p in scene["props"]):
                scene["props"].append({"id": f"pr{len(scene['props']) + 1}", "kind": piece, "at": ["center", "far-left", "far-right"][len(scene["props"]) % 3]})
                beat["props"] = list(scene["props"])
            d["insert"] = piece
            return d
        if CROWD_RE.search(f):
            if crowd_char:
                d.setdefault("acts", []).append((crowd_char, text))
            if last != ("aerial",):
                d["aerial"] = True
            else:
                d["shot"] = "wide"
            return d
        held = {c.get("holding"): c["who"] for c in beat["cast"] if c.get("holding")}
        have = set(held) | {p["kind"] for p in beat["props"]}
        for w in sorted(INSERT_WORDS, key=len, reverse=True):
            if re.search(rf"(?<!\w){re.escape(w)}(?!\w)", low) and INSERT_WORDS[w] in have and last != ("insert", INSERT_WORDS[w]):
                d["insert"] = INSERT_WORDS[w]
                return d
        focus = scene.get("focus_last")
        if focus and focus in scene["present"] and PRONOUN_RE.search(f):
            d.setdefault("acts", []).append((focus, text))
            if last != ("close", focus):
                d["close"] = focus
            return d
        present = [w for w in scene["present"] if w != NARRATOR]
        if (SCENERY_RE.search(f) or not present) and last != ("empty",):
            d["empty"] = True  # the place itself: the night, the field, the wind — or nobody is here yet
            return d
        if not present:  # still nobody: the place again, from above this time
            d["empty"], d["aerial"] = True, True
            return d
        # nothing named: someone in the scene takes it in (a reaction), the framing turning from line to line
        if present:
            k = scene.get("auto_n", 0)
            scene["auto_n"] = k + 1
            who = focus if focus in present and k % 2 == 0 else present[k % len(present)]
            pose = _find(POSE_WORDS, text)
            d.setdefault("acts", []).append((who, pose and next((w for w, p in POSE_WORDS if p == pose), "") or ""))
            if k % 3 != 2 and last != ("close", who):
                d["close"] = who
            else:
                d["shot"] = "medium"
        return d

    for ln, line in enumerate(text.splitlines(), 1):
        s = line.strip()
        if not s or s.startswith("//"):
            continue
        f = fold(s)
        if m := re.match(r"\[(.+)\]$", s):
            section = fold(m.group(1))
            continue
        if m := re.match(r"==+\s*(.*?)\s*==+$", s):
            head = m.group(1)
            if fold(head).startswith("short"):
                short = {"title": head.split(":", 1)[1].strip() if ":" in head else "", "beats": []}
                cur_beats = short["beats"]
            else:
                title = head.split(":", 1)[1].strip() if ":" in head else head
                raw["chapters"].append({"title": title or f"Chương {len(raw['chapters']) + 1}", "beats": []})
                cur_beats = raw["chapters"][-1]["beats"]
            section = "story"
            new_scene(scene["place"], "medium")
            continue
        # "Chữ bìa: CHÁY RỒI" — the few words on the thumbnail (optional; none = a picture-only cover, user 2026-12-15)
        if section not in ("story",) and re.match(r"chu bia\s*:", f):
            raw["thumb"] = {**raw.get("thumb", {}), "text": s.split(":", 1)[1].strip()}
            continue
        # "Ảnh bìa: Mẹ xách tai tôi" — words of the line whose scene the thumbnail shows (optional; none = the most acted
        # scene, studio/src/story/Thumb3D.tsx pickBeat)
        if section not in ("story",) and re.match(r"anh bia\s*:", f):
            raw["thumb"] = {**raw.get("thumb", {}), "pick": s.split(":", 1)[1].strip()}
            continue
        # "Chữ mở đầu: Mẹ đem tôi ra cân" — a few words over the Short's first ~2.5 s (A/B test 2026-12-18, [captions] short_headline)
        if section not in ("story",) and re.match(r"chu mo dau\s*:", f):
            raw["thumb"] = {**raw.get("thumb", {}), "hook": s.split(":", 1)[1].strip()}
            continue
        if section not in ("story",) and (m := re.match(r"(tieu de|ten truyen|nguon|mo ta)\s*:\s*(.+)", f)):
            val = s.split(":", 1)[1].strip()
            raw[{"tieu de": "title", "ten truyen": "title", "nguon": "source", "mo ta": "description"}[m.group(1)]] = val
            continue
        if s.startswith("#") and section != "story":
            raw["hashtags"] += [h for h in re.findall(r"#(\S+)", s)]
            continue
        if section.startswith("nhan vat"):
            name, _, rest = s.partition(":")
            if not rest:
                notes.append(f"dòng {ln}: nhân vật cần dạng 'Tên: nam/nữ, tuổi — mô tả'")
                continue
            info, _, desc = rest.partition("—") if "—" in rest else rest.partition(" - ")
            fi = fold(info)
            female = bool(re.search(r"(?<![a-z])nu(?![a-z])|ba |co |chi |be gai|me ", fi + " "))
            age = "old" if re.search(r"gia|cu|lao", fi) else "child" if re.search(r"tre con|tre em|be|nho", fi) else "young" if "tre" in fi else "adult"
            name = name.strip()
            if fold(info).strip().startswith("con ") and (animal := _find(ANIMAL_WORDS, info)):  # "Vện: con chó, vàng — …": an animal puppet
                col = next((c for k, c in COLORS.items() if re.search(rf"(?<![a-z]){k}(?![a-z])", fold(f"{info} {desc}"))), "#C9A16A")
                chars[name] = {"name": name, "look": (desc or info).strip(), "gender": "male", "age": "adult", "kit": {"animal": animal, "color": col}}
                continue
            chars[name] = {"name": name, "look": (desc or info).strip(), "gender": "female" if female else "male", "age": age,
                           "kit": _kit_from(f"{info} {desc}", female, age, name, modern, raw["title"] or text[:120])}
            continue
        if section.startswith("boi canh") or section.startswith("canh"):
            pid, _, rest = s.partition(":")
            look, _, light = rest.partition("—") if "—" in rest else rest.partition(" - ")
            pid = re.sub(r"[^a-z0-9-]+", "-", fold(pid)).strip("-") or f"p{len(places) + 1}"
            tm, we = _find(TIME_WORDS, light) or _find(TIME_WORDS, look), _find(WEATHER_WORDS, light, WEATHER_TONED) or _find(WEATHER_WORDS, look, WEATHER_TONED)
            places[pid] = {"id": pid, "look": _english_place(look.strip() or pid), "light": " ".join(x for x in (tm, we, light.strip()) if x)}
            continue
        if section != "story" or cur_beats is None:
            if section != "story":
                notes.append(f"dòng {ln}: không hiểu '{s[:40]}' (chưa vào chương — thêm '== Chương 1: … ==')")
                continue
        if s.startswith("@"):
            parts = s[1:].split()
            pid = re.sub(r"[^a-z0-9-]+", "-", fold(parts[0])).strip("-") if parts else ""
            if pid not in places:
                places[pid] = {"id": pid, "look": _english_place(parts[0] if parts else pid), "light": ""}
                notes.append(f"dòng {ln}: bối cảnh '{pid}' chưa khai báo — tạo tạm từ tên")
            new_scene(pid, SHOT_WORDS.get(fold(" ".join(parts[1:])), "medium") if len(parts) > 1 else "medium")
            continue
        if s.startswith("+"):
            m = re.match(r"\+\s*([^(]+?)\s*(?:\((.*)\))?\s*$", s)
            who = char_name(m.group(1)) if m else None
            if not who or who == NARRATOR:
                notes.append(f"dòng {ln}: không có nhân vật '{s[1:].strip()}'")
                continue
            if who not in scene["present"]:
                scene["present"].append(who)
            scene.setdefault("poses", {})[who] = member(who, m.group(2) or "", False)
            continue
        if s.startswith("~"):
            # `~ gạo đổ @Gạo chảy ra, ngã @tôi`: sounds this line's scene makes, each on the words after @ (else at the
            # line's *hit, else as it starts) — user 2026-12-15: "hiệu ứng âm thanh phải phù hợp với cảnh chứ"
            for part in [x.strip() for x in s[1:].split(",") if x.strip()]:
                # `~ nhạc lén lút`: the Short's music changes mood from this line; `~ tắt nhạc`: silent for this line
                # (stories/shortmusic.py, user 2026-12-16 "thêm nhiều nhạc nền và xử lý cho nó tốt")
                mm = re.match(r"(?:nhạc|nhac)\s+(.+)$|(?:tắt|tat)\s+(?:nhạc|nhac)$", unicodedata.normalize("NFC", part.lower()))
                if mm:
                    mood = "off" if mm.group(1) is None else music_mood(mm.group(1))
                    if not mood:
                        notes.append(f"dòng {ln}: không có kiểu nhạc '{mm.group(1)}' — {', '.join(MUSIC_MOODS)}")
                    else:
                        music_cue = mood
                    continue
                name, _, at = part.partition("@")
                key = sound_key(name)
                if not key:
                    notes.append(f"dòng {ln}: không có âm thanh '{name.strip()}' — xem bookvid/stories/sfxlib.py")
                    continue
                sounds.append({"key": key, "at": at.strip()})
            continue
        if s.startswith(">"):
            # `> cận thùng gạo @vơi đi`: a cut inside the next line, from those words on (the picture before the @)
            body, cut_at = s[1:], ""
            if mc := re.search(r"\s@([^@]+)$", body):
                body, cut_at = body[: mc.start()], mc.group(1).strip()
            target: dict = {} if cut_at else pending
            for part in [x.strip() for x in re.split(r",(?![^(]*\))", body) if x.strip()]:
                if err := _directive(part, target, char_name):
                    notes.append(f"dòng {ln}: {err}")
            if cut_at:
                pending_cuts.append((cut_at, target, ln))
            continue
        if m := re.match(r"-\s*(?:dao cu|do vat|props?)\s*:\s*(.+)", f):
            toned = s.split(":", 1)[1].split(",") if ":" in s else []
            for i, w in enumerate(x.strip() for x in m.group(1).split(",")):
                # "cây rơm đang cháy": the piece burns on screen (three/Fire3D, 2026-12-14)
                burn = bool(re.search(r"\s(dang chay|boc chay|chay rui|chay ruc|chay)$", w))
                w = re.sub(r"\s(dang chay|boc chay|chay rui|chay ruc|chay)$", "", w).strip()
                raw_w = w.replace(" ", "-")
                tw = toned[i].strip().lower() if i < len(toned) else ""
                tw = re.sub(r"\s(đang cháy|bốc cháy|cháy rụi|cháy rực|cháy)$", "", tw).strip()
                k = (raw_w if raw_w in VOCAB["props"] else None) or _PROP_TONED().get(unicodedata.normalize("NFC", tw)) or _prop_key(w)
                if not k:
                    notes.append(f"dòng {ln}: không có đạo cụ '{w}' — xem Thư viện đạo cụ")
                    continue
                if k:
                    # the first three stand in front (center, then the edges); more pieces fill the row behind the cast
                    # ("thêm các đạo cụ vào", user 2026-12-16): left, right, center, deeper in the place
                    j = len(scene["props"])
                    scene["props"].append({"id": f"pr{j + 1}", "kind": k, "at": (["center", "far-left", "far-right"][j] if j < 3 else ["left", "right", "center", "far-left", "far-right"][(j - 3) % 5]),
                                           **({"back": True} if j >= 3 else {}), **({"burning": True} if burn else {})})
            continue
        m = re.match(r"([^():]+?)\s*(?:\(([^)]*)\))?\s*:\s*(.+)$", s)
        if not m:
            notes.append(f"dòng {ln}: không hiểu '{s[:40]}' (lời thoại cần dạng 'Tên: lời')")
            continue
        who = char_name(m.group(1))
        if who is None:
            # an undeclared speaker: declare on the fly with a default look
            name = m.group(1).strip()
            chars[name] = {"name": name, "look": name, "gender": "male", "age": "adult", "kit": _kit_from("", False, "adult", name, modern, raw["title"] or text[:120])}
            who = name
            notes.append(f"dòng {ln}: '{name}' chưa khai báo trong [Nhân vật] — dùng tạo hình mặc định")
        note, line_txt = m.group(2) or "", m.group(3).strip()
        effect, pause = "none", False
        if line_txt.startswith("!"):
            effect, line_txt = "shake", line_txt[1:].strip()
        if line_txt.startswith("…") or line_txt.startswith("..."):
            pause, line_txt = True, line_txt.lstrip(".…").strip()
        hit = ""
        if mm := re.search(r"\s\*([^*]+)$", line_txt):
            hit, line_txt = mm.group(1).strip(), line_txt[: mm.start()].strip()
            if hit not in line_txt:
                notes.append(f"dòng {ln}: điểm nhấn '*{hit}' không có trong lời — bỏ")
                hit = ""
        # VieNeu cues ("[cười]", "[thở dài]", "[hắng giọng]") are voiced but never written on screen
        vocal = ""
        if VOCAL_CUE.search(line_txt):
            vocal, line_txt = line_txt, re.sub(r"\s{2,}", " ", VOCAL_CUE.sub(" ", line_txt)).strip()
        beat = {"speaker": who, "line": line_txt, "shot": scene["shot"], "place": scene["place"], "mood": "warm", "camera": "static",
                "effect": effect, "pause": pause, "hit": hit, "props": list(scene["props"]), **({"vocal": vocal} if vocal else {})}
        fn = fold(note)
        # how the line is voiced, from the note in brackets (user 2026-12-19: "khi nói tôi hét … thì nó hét thật")
        beat["emotion"] = next((e for pat, e in EMO_NOTE if re.search(pat, fn)), "normal")
        beat["mood"] = "sad" if re.search(r"khoc|buon", fn) else "shock" if re.search(r"so|het|bat ngo", fn) else "joy" if re.search(r"cuoi|vui", fn) else "warm"
        if who == NARRATOR:
            beat["cast"] = [dict(scene.get("poses", {}).get(w, {"who": w, "pose": "standing"}), at=SLOTS[i]) for i, w in enumerate(scene["present"][:5])]
            beat["shot"] = "wide" if scene["shot"] == "medium" else scene["shot"]
        else:
            place_cast(beat, who, note)
            me = next((c for c in beat["cast"] if c["who"] == who), None)
            if me:
                keep = {"who": who, "pose": _kept(me["pose"], me.get("sit_as") or scene.get("poses", {}).get(who, {}).get("pose"))}
                if me.get("holding") and not me.get("act"):
                    keep["holding"] = me["holding"]
                scene.setdefault("poses", {})[who] = keep
        if scene.pop("fresh", False):
            beat["new_scene"] = True
        if not pending and who == NARRATOR and scene["place"]:
            pending = auto_picture(beat)
            pending = {**pending, "auto": True} if pending else pending
        if pending:
            _apply_directive(beat, pending, scene, member)
            pending = {}
        if pending_cuts:
            cuts, last = [], -1
            for at, d, cln in pending_cuts:
                pos = fold(beat["line"]).find(fold(at), last + 1)  # words said again later: the next time after the last cut
                if pos < 0 and fold(at) in fold(beat["line"]):
                    pos = last  # only before the last cut
                if pos < 0:
                    notes.append(f"dòng {cln}: cắt hình @'{at}' — không có chữ này trong lời câu sau, bỏ")
                    continue
                if pos <= last:
                    notes.append(f"dòng {cln}: cắt hình @'{at}' đứng trước cắt hình liền trên trong câu — xếp theo thứ tự lời, bỏ")
                    continue
                last = pos
                sub = copy.deepcopy({k: v for k, v in beat.items() if k != "cuts"})
                sub.pop("empty", None)
                _apply_directive(sub, d, scene, member)
                # a close-up on a thing the room does not have (`> cận basin`): a set piece is put in for this cut only;
                # a hand-held thing (bowl, lamp) goes into the hands of whoever the cut is about
                obj = sub.get("object") if sub.get("shot") == "insert" else ""
                if obj and obj in VOCAB["props"] and not any(pr["kind"] == obj for pr in sub["props"]):
                    sub["props"] = list(sub["props"]) + [{"id": f"cut-{obj}", "kind": obj, "at": "center"}]
                elif obj and obj in VOCAB["items"] and sub["cast"] and not any(c.get("holding") == obj for c in sub["cast"]):
                    who = next((c for c in sub["cast"] if c["who"] == (sub.get("focus") or beat["speaker"])), sub["cast"][0])
                    who["holding"] = obj
                cuts.append({"cut_at": at, **{k: sub[k] for k in ("shot", "focus", "object", "cast", "empty", "camera", "mood", "props") if k in sub}})
            if cuts:
                beat["cuts"] = cuts
            pending_cuts = []
        if sounds:
            for snd in sounds:
                if snd["at"] and snd["at"] not in beat["line"]:
                    notes.append(f"dòng {ln}: âm thanh '{snd['key']}' @'{snd['at']}' không có trong lời — phát ở điểm nhấn")
                    snd["at"] = ""
            beat["sounds"], sounds = sounds, []
        if music_cue:
            beat["music"], music_cue = music_cue, ""
        # what this line showed, so the next one never repeats it
        scene["auto_last"] = (("empty",) if beat.get("empty") and beat.get("camera") != "aerial" else ("aerial",) if beat.get("camera") == "aerial" else
                              ("insert", beat.get("object")) if beat["shot"] == "insert" else ("close", beat.get("focus")) if beat["shot"] == "closeup"
                              else (beat["shot"],))
        if beat.get("focus") or who != NARRATOR:
            scene["focus_last"] = beat.get("focus") or who
        cur_beats.append(beat)
    if not raw["title"]:
        raise StoryError("thiếu 'Tiêu đề: …' ở đầu kịch bản")
    if not raw["chapters"] or not any(c["beats"] for c in raw["chapters"]):
        if short and short["beats"]:
            raw["chapters"] = [{"title": short.get("title") or raw["title"], "beats": list(short["beats"])}]
            notes.append("không có chương — dùng phần short làm video dài")
        else:
            raise StoryError("chưa có câu thoại nào — thêm '== Chương 1: … ==' rồi các dòng 'Tên: lời'")
    raw["chapters"] = [c for c in raw["chapters"] if c["beats"]]
    # a narrator line opening a scene shows the people who are about to speak there (not an empty set)
    for beats in [c["beats"] for c in raw["chapters"]] + ([short["beats"]] if short else []):
        for i, b in enumerate(beats):
            if b["cast"] or b.get("empty"):
                continue
            who: list[str] = []
            for n in beats[i + 1:]:
                if n["place"] != b["place"]:
                    break
                who += [c["who"] for c in n["cast"] if c["who"] not in who]
            b["cast"] = [{"who": w, "pose": "standing", "at": SLOTS[k]} for k, w in enumerate(who[:5])]
    raw["characters"] = list(chars.values())
    raw["places"] = list(places.values())
    if short and short["beats"]:
        short["title"] = short["title"] or raw["title"]
        short["hashtags"] = raw["hashtags"]
        raw["short"] = short
    else:
        # no short section: the first ~45 s of the story becomes the short
        beats, words = [], 0
        for c in raw["chapters"]:
            for b in c["beats"]:
                if words > 110:
                    break
                beats.append(b)
                words += len(b["line"].split())
        raw["short"] = {"title": raw["title"], "beats": beats, "hashtags": raw["hashtags"]}
        notes.append("không có phần '== Short ==' — lấy đoạn đầu truyện làm short")
    # TikTok / Shorts are won or lost in the first 1–2 s (user 2026-12-15: six seconds of the camera circling "tôi" doing
    # nothing). The Short opens on a punch-in, and a first picture with nobody acting and nothing burning is flagged
    sb = (raw.get("short") or {}).get("beats") or []
    if sb:
        b0 = sb[0]
        if b0.get("camera") in (None, "", "static", "orbit-left", "orbit-right", "truck-left", "truck-right"):
            b0["camera"] = "punch"
        calm = {"", "standing", "idle", "walking", "tiptoeing", "talking", "sitting", "lying", "sleeping"}
        lively = any(str(c.get("act") or "") or str(c.get("pose") or "").lower() not in calm for c in b0.get("cast") or []) \
            or any(pr.get("burning") for pr in b0.get("props") or [])
        if not lively or len((b0.get("line") or "").split()) > 30:
            notes.append(f"{b0.get('id', 's01')}: Short mở đầu chưa đủ gây chú ý — 1–2 giây đầu phải là cảnh gay cấn nhất (lửa, "
                         "đuổi đánh, ngã, hét…) có người đang làm, câu đầu ngắn; câu dẫn kể đè lên chính cảnh đó")
    _same_room_same_things(raw)
    raw["source"] = raw["source"] or raw["title"]
    script = StoryScript.from_dict(raw)
    notes += script.fixes
    return script, notes


EXAMPLE = __doc__.split("Định dạng (mỗi dòng một ý, dòng trống bỏ qua, dòng bắt đầu bằng // là ghi chú):", 1)[1].split("Quy tắc:", 1)[0]
EXAMPLE = "\n".join(l[4:] if l.startswith("    ") else l for l in EXAMPLE.strip("\n").splitlines()).strip() + "\n"
