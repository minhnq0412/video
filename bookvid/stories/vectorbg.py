"""Vector backdrops ([image] bg_mode = "vector"): a place's look → a BgSet the studio draws from the prop library
(studio/src/story/VectorBg.tsx), so set, puppets and props are one drawing and no background picture is generated.

compose(look, seed) reads keywords: indoor or outdoor, ground / sky / far band, day or night, and which set pieces stand in
it (only pieces that exist in vocab.json). A place in the script can give its own: "set": {mode, pieces: [{kind, x, d}], …}."""
from __future__ import annotations

import hashlib
import json
import random
import re

from .schema import VOCAB

KINDS = set(VOCAB["props"])
# bump when compose() changes in a way old cached backdrops (work/bgsets.json) should pick up
COMPOSER_VERSION = 17  # 17: coloured Vietnamese lime-wash walls (2026-12-18)
INDOOR = re.compile(r"\b(inside|interior|indoors?|room|coffee ?house|tavern|lecture hall|study|hall|shop|store|kitchen|bedroom|chamber|cell|prison|library|office|"
                    r"classroom|hospital|temple interior|cave|cavern|tent interior|workshop|dining|house interior|throne hall|courtroom|court room|sewer|tunnel|crypt|"
                    r"trong nhà|buồng ngủ|gian buồng|trong buồng|buồng trong|gian nhà|nhà trên|phòng|bếp|lớp học|bệnh viện|hang|căn hộ|chung cư|văn phòng|nhà tắm|apartment|trung tâm thương mại|mall|khu trò chơi|trò chơi điện tử|quán net|tiệm net|phòng net|pc ?bang|phòng karaoke|barber|salon|gym|arcade|cinema|rạp chiếu|rạp phim|rạp hát|basement|tầng hầm|attic|gác mái|izakaya|laundromat|bakery|pharmacy|nhà thuốc|tiệm vàng|bưu điện|lobby|terminal|đám giỗ|ngày giỗ|mâm cơm|bữa cơm|bên mâm|gác bếp|bếp củi|bếp rơm|bảo tàng|museum|phòng thí nghiệm|laboratory|đài thiên văn|observatory|nhà hát|theatre|trong chùa|chính điện|tàu ngầm|submarine|phòng trọ|nhà trọ|ký túc xá|kí túc xá|dorm|nhà tắm|nhà vệ sinh|ban công|cầu thang|hành lang|nhà máy|xưởng|factory|nhà kho|warehouse|căng tin|canteen|tòa án|toà án|courtroom|doanh trại|barracks|trại giam|sảnh|quầy|cửa hàng|tiệm|siêu thị|nhà hàng|thư viện|phòng khám|nhà sách)\b", re.I)
INDOOR_FURN = re.compile(r"\b(clay floor|wooden floor|tiled floor|stone floor|dirt floor|ancestral altar|wooden bed|bunk bed|dining table|oil lamp|desk|sofa|fireplace|"
                         r"wardrobe|bookshelf|curtain|ceiling|nền đất|giường gỗ|bàn thờ)\b", re.I)
OUTDOOR_HOME = re.compile(r"\b(yard|courtyard|garden|street|lane|alley|road|outside|exterior|facade|porch|step|between two|squeezed between|sân|ngõ|hẻm|vườn|ngoài)\b", re.I)
# keyword → pieces (most specific first). Each entry: (pattern, [kinds…]); kinds that do not exist are skipped.
OUT_PIECES: list[tuple[str, list[str]]] = [
    # 2026-12-13 batches 33 + 35 (wild animals / folk-tale pieces)
    (r"cây khế|ăn khế trả vàng|chim thần", ["khe-tree-giant-bird"]), (r"quả thị|cây thị|tấm cám", ["thi-tree-golden-fruit"]), (r"tre trăm đốt|khắc nhập|khắc xuất", ["hundred-knot-bamboo"]),
    (r"chú cuội|cung trăng|mặt trăng|thỏ ngọc|moon", ["cuoi-moon-banyan", "moon-rabbit-pounding-cloud"]), (r"trầu cau|sự tích trầu", ["betel-areca-lime-rock"]),
    (r"thánh gióng|gióng|tre đằng ngà", ["giong-burning-bamboo"]), (r"hồ gươm|trả gươm|rùa vàng|hoàn kiếm", ["golden-turtle-sword-rock", "turtle-tower-islet"]),
    (r"sơn tinh|thủy tinh|núi tản", ["son-tinh-mountain-ridge", "thuy-tinh-storm-wave"]), (r"mai an tiêm|dưa hấu|hoang đảo", ["an-tiem-melon-islet"]), (r"vọng phu|chờ chồng", ["vong-phu-mother-rock"]),
    (r"cá chép hóa rồng|vũ môn|vượt vũ môn", ["carp-dragon-gate-falls"]), (r"thạch sanh|lý thông|chằn tinh", ["thach-sanh-banyan-hut", "chan-tinh-python-cave", "giant-eagle-crag-nest", "thach-sanh-magic-rice-pot"]),
    (r"bụt hiện|ông bụt|bà tiên|tiên hiện", ["but-apparition-cloud-lotus"]), (r"thiên đình|ngọc hoàng|thiên giới|heaven", ["heaven-court-cloud-gate"]), (r"cáo thị|chiếu vua|bảng vàng|yết bảng", ["cao-thi-proclamation-board"]),
    (r"chiếc hài|hài vàng|kén vợ", ["tam-golden-slipper-stand"]),
    (r"hổ|cọp|tiger", ["tiger-crouching-in-grass"]), (r"voi|elephant", ["elephant-with-howdah"]), (r"nai|hươu|deer", ["deer-pair-at-stream"]), (r"khỉ|monkey", ["monkeys-on-a-branch"]),
    (r"gấu|bear", ["black-bear-scratching-tree"]), (r"lợn rừng|heo rừng|boar", ["wild-boar-rooting"]), (r"công múa|chim công|peacock", ["peacock-displaying-tail"]), (r"sếu|crane bird|tràm chim", ["sarus-crane-pair-in-marsh"]),
    (r"cò trắng|con cò|egret", ["egret-flock-in-paddy"]), (r"cáo|fox", ["red-fox-by-a-log"]), (r"thỏ|rabbit|hare", ["rabbit-family-at-burrow"]), (r"sói|wolf", ["wolf-howling-on-rock"]),
    (r"cú mèo|chim cú|owl", ["owl-pair-in-hollow-tree"]), (r"đại bàng|eagle", ["eagle-on-a-crag"]), (r"trăn|python|rắn", ["python-coiled-on-branch"]), (r"cá sấu|crocodile", ["crocodile-on-riverbank"]),
    (r"rùa|turtle", ["turtles-sunning-on-log"]), (r"ếch|nhái|frog", ["frogs-on-lily-pads"]), (r"sóc|squirrel", ["squirrel-on-tree-stump"]), (r"hồng hoàng|hornbill", ["hornbill-on-a-branch"]),
    (r"rừng già|rừng rậm|jungle|rừng sâu", ["hornbill-on-a-branch", "monkeys-on-a-branch", "python-coiled-on-branch"]),
    # 2026-12-13 batch 34 (parked vehicles / carts)
    (r"chuyển nhà|ba gác|moving day", ["ba-gac-furniture-load"]), (r"xe lôi|miền tây|bến xe lôi", ["xe-loi-mekong-motorcart"]), (r"xe ngựa|hà nội xưa|phố cổ xưa", ["pony-cart-shafts-down"]),
    (r"xe quệt|chở rơm", ["buffalo-hay-sled"]), (r"vespa|cà phê cổ|retro", ["vintage-vespa-parked"]), (r"chợ hoa tết|chở đào|chở quất|tết", ["honda-cub-tet-blossom", "kumquat-tree-motorbike"]),
    (r"giao nước|nước bình", ["water-jug-delivery-moto"]), (r"chở lợn|chợ trâu bò|chợ phiên", ["pig-cage-motorbike", "chicken-cage-bicycle"]), (r"kem que|bán kem|cổng trường cũ", ["popsicle-box-bicycle"]),
    (r"bó củi|chở củi", ["firewood-bundle-bicycle"]), (r"xe lam|bao cấp|thập niên|ngày xưa|1980|1990", ["xe-lam-three-wheeler", "zil-soviet-truck"]), (r"minsk|phượt|tây bắc", ["minsk-motorbike-mountain"]),
    (r"xe rác|lao công|quét đường", ["garbage-hand-cart-bell"]), (r"máy cày|kéo lúa|đường ruộng", ["hand-tractor-trailer"]), (r"tuốt lúa|đập lúa|thresh", ["rice-threshing-machine"]),
    (r"thời chiến|kháng chiến|wartime|nông trường", ["zil-soviet-truck"]), (r"thời pháp|thuộc địa|colonial|1930|1940", ["citroen-traction-avant", "pony-cart-shafts-down"]), (r"xe giường nằm|bến xe|bus station|xe khách", ["sleeper-bus-parked"]),
    # 2026-12-13 batch 36 (weather-worn: storm / flood / snow / drought)
    (r"bão|typhoon|hurricane|gió lớn|storm", ["storm-bent-palm", "storm-fallen-tree-road", "storm-leaning-power-pole", "storm-tied-down-roof", "wind-broken-umbrella"]),
    (r"chằng chống|trước bão|chuẩn bị bão", ["storm-tied-down-roof", "flood-sandbag-doorway"]), (r"lụt|ngập|flood", ["flood-street-sunk-motorbike", "flood-lane-tin-boat", "flood-floating-junk", "flood-sandbag-doorway"]),
    (r"sau mưa|after rain|vũng nước", ["puddle-paper-boat", "muddy-road-ruts"]), (r"đường đất|đường làng lầy|lầy lội|muddy", ["muddy-road-ruts"]),
    (r"tuyết|snow|winter|mùa đông", ["snow-covered-car", "snowy-bench-lamp", "icicle-porch-eave", "snow-drift-fence"]), (r"mùa thu|autumn|lá rụng", ["autumn-rake-wheelbarrow"]),
    (r"mùa gặt|gặt lúa|sau gặt|harvest|cây rơm", ["harvest-straw-rick", "rice-sheaves"]), (r"hạn hán|khô hạn|drought|nứt nẻ", ["drought-cracked-field", "drought-dry-well", "dust-devil-swirl"]),
    (r"nắng nóng|heatwave|nắng gắt|giữa trưa hè", ["heat-haze-mirage-road"]), (r"lốc|dust devil|gió cát", ["dust-devil-swirl"]), (r"sáng hôm sau|tàn lửa|bỏ hoang trại", ["burnt-out-campfire"]),
    # 2026-12-13 batch 30 (meals / cooking, outdoors)
    (r"nấu bánh chưng|luộc bánh chưng|đêm giao thừa", ["banh-chung-drum-fire"]), (r"quán nướng|đồ nướng|nướng than", ["nuong-charcoal-grill-table"]), (r"bún riêu|gánh bún|bún bò", ["bun-rieu-pot-stall"]),
    (r"bánh cuốn", ["banh-cuon-steamer-stall"]), (r"vịt quay|heo quay|xá xíu|roast duck", ["roast-duck-display-oven"]), (r"dã ngoại|picnic|cắm trại công viên", ["picnic-mat-spread"]),
    (r"tiệc nướng|bbq party|barbecue", ["bbq-party-long-table"]), (r"hải sản|seafood|quán ốc", ["beach-seafood-feast-table"]), (r"chõng tre|hóng mát|ăn cơm ngoài sân", ["chong-tre-family-meal"]),
    (r"vo gạo|bờ giếng|giếng làng", ["well-rice-washing-basin"]), (r"rửa bát|rửa chén", ["dish-washing-water-tank"]), (r"xôi|gánh xôi", ["xoi-steamer-clay-stove"]),
    # 2026-12-13 batch 29 (landscape features / bridges / roads)
    (r"hạ long|vịnh|karst|đá vôi|tràng an|ninh bình", ["halong-karst-islet", "halong-karst-islet", "karst-cliff-grotto", "fish-cage-raft-farm"]), (r"phong nha|cửa hang|cave mouth|hang động", ["karst-cliff-grotto"]),
    (r"vách đá biển|sea cliff|cliff by the sea|ghềnh", ["sea-cliff-crashing-waves", "sea-stack-arch", "basalt-column-coast"]), (r"gành đá đĩa|basalt", ["basalt-column-coast"]),
    (r"đồi cát|mũi né|sand dune|dunes", ["sand-dune-ridge", "sand-dune-ridge", "desert-cactus-cluster"]), (r"núi lửa|lava|dung nham|volcan", ["lava-field-glowing-cracks"]),
    (r"sông băng|glacier|bắc cực|nam cực|polar", ["glacier-ice-wall"]), (r"thác ghềnh|ghềnh|rapids|vượt thác", ["river-rapids-boulders"]), (r"suối nước nóng|hot spring|onsen", ["hot-spring-steam-pool"]),
    (r"núi bùn|mud volcano|tắm bùn", ["mud-volcano-bubbling"]), (r"hẻm núi|canyon|grand canyon", ["canyon-wall-strata", "boulder-scree-slope"]), (r"đỉnh núi|summit|chinh phục đỉnh|fansipan", ["summit-marker-cairn", "boulder-scree-slope"]),
    (r"sạt lở|lở đất|bờ sông lở|landslide", ["eroded-riverbank-roots", "rockfall-net-slope"]), (r"cầu khỉ|cầu ván|qua mương", ["plank-footbridge-ditch"]), (r"cầu ngói|covered bridge|chùa cầu", ["tile-roof-covered-bridge"]),
    (r"cầu treo|suspension bridge", ["cable-suspension-footbridge"]), (r"long biên|cầu sắt|railway bridge", ["iron-truss-railway-bridge"]), (r"chân cầu|gầm cầu sông|bridge pier", ["river-bridge-pier"]),
    (r"cầu phao|pontoon", ["pontoon-float-bridge"]), (r"cầu tre", ["bamboo-pole-bridge"]), (r"cầu gỗ|khúc gỗ|log bridge|qua suối", ["log-bridge-over-brook"]),
    (r"đập thủy điện|đập nước|\bdam\b|xả lũ", ["dam-spillway-gates"]), (r"cống tưới|kênh mương|thủy lợi|sluice|irrigation", ["irrigation-sluice-gate", "low-weir-overflow"]),
    (r"đê sông|bờ đê|trên đê|đê điều|levee|dyke", ["river-dyke-revetment"]), (r"cầu máng|aqueduct", ["stone-aqueduct-arches"]), (r"đập tràn|weir", ["low-weir-overflow"]),
    (r"bến phà|phà|ferry", ["ferry-landing-ramp"]), (r"lũ lụt|ngập lụt|mùa lũ|flood", ["flood-depth-gauge-post"]), (r"đèo|mountain pass|hải vân|mã pí lèng|khau phạ", ["mountain-pass-sign", "hairpin-bend-mirror", "rockfall-net-slope"]),
    (r"khúc cua|hairpin|đường núi|mountain road", ["hairpin-bend-mirror", "rockfall-net-slope"]), (r"đường hầm|tunnel", ["road-tunnel-portal"]), (r"cống thoát nước|culvert", ["road-culvert-headwall"]),
    (r"điện gió|wind farm|bạc liêu|offshore", ["offshore-wind-turbines"]), (r"lồng bè|nuôi cá|fish farm", ["fish-cage-raft-farm"]),
    # 2026-12-13 batch 32 (island / fishing life)
    (r"làng chài|fishing village|xóm chài|bãi ngang", ["fisher-stilt-huts-water", "seine-net-drying-poles", "boat-on-repair-trestles", "lobster-cage-stack", "whale-shrine-ca-ong"]),
    (r"làng nổi|nhà bè|bè cá|vịnh hạ long|floating village", ["floating-fish-farm-house", "pearl-farm-raft", "seaweed-farm-ropes"]), (r"đảo|island|hoang đảo", ["coconut-leaf-beach-hut", "islet-rock-lighthouse", "starfish-shell-sand-patch"]),
    (r"lăng ông|cá ông|whale shrine|cá voi", ["whale-shrine-ca-ong", "whale-bone-arch"]), (r"câu mực|squid boat|biển đêm", ["squid-boat-lamps"]), (r"trại ngọc|ngọc trai|pearl farm", ["pearl-farm-raft"]),
    (r"bờ biển|bãi biển|beach|seaside", ["starfish-shell-sand-patch"]),
    # 2026-12-13 batch 28 (city fronts / night life)
    (r"karaoke", ["karaoke-building-neon"]), (r"club|bar|vũ trường|quẩy|nightlife|phố đêm|đêm thành phố", ["club-entrance-neon", "karaoke-building-neon", "rooftop-neon-letters", "manhole-steam-vent"]),
    (r"phố bia|bia tươi|bia hơi|beer street", ["beer-street-shopfront", "plastic-stool"]), (r"nhà nghỉ|guesthouse|motel", ["nha-nghi-vertical-sign"]), (r"trà sữa|bubble tea", ["bubble-tea-shop-front"]),
    (r"khách sạn|hotel", ["hotel-revolving-entrance"]), (r"cổng bệnh viện|trước bệnh viện|hospital (?:entrance|front)|ngoài bệnh viện", ["hospital-er-entrance", "ambulance-bay-entrance"]),
    (r"ngân hàng|bank|atm", ["bank-front-atm"]), (r"trung tâm thương mại|mall|plaza", ["mall-glass-entrance", "led-billboard-pole"]), (r"chung cư|apartment (?:block|tower|building)|tòa nhà", ["apartment-lobby-entrance", "gatehouse-boom-barrier"]),
    (r"quán phở|tiệm phở|pho shop", ["pho-shop-doorway"]), (r"tiệm hoa|shop hoa|flower shop", ["flower-shop-front"]), (r"quán cà phê|cafe|coffee shop|cà phê vỉa hè", ["cafe-terrace-fairy-lights", "phin-coffee-table"]),
    (r"hội an|phố cổ|old town|old quarter", ["hoi-an-lantern-lane", "gaslight-moths-lamp"]), (r"graffiti|mural|tranh tường", ["street-mural-wall"]), (r"ga metro|metro station|tàu điện", ["metro-station-entrance"]),
    (r"đầu hẻm|đầu ngõ(?! xóm)|ngõ nhỏ|hẻm nhỏ|alley", ["alley-mouth-wires", "electric-box-posters"]), (r"cổng chợ|market gate", ["market-arch-gate"]), (r"cổng trường|school gate|trước cổng trường", ["school-gate-guardhouse"]),
    (r"sân thượng quán|rooftop bar|bar sân thượng", ["rooftop-bar-railing"]), (r"chợ đêm|night market", ["night-market-tent-row"]), (r"bờ sông|bờ kè|riverside|promenade|ven sông|ven hồ", ["riverside-lamp-railing"]),
    (r"trên cầu|cây cầu|bridge", ["bridge-lamp-railing"]), (r"cầu thê húc|hồ gươm|hoàn kiếm", ["huc-bridge-railing", "willow-by-pond"]), (r"ngã tư|đèn giao thông|crossroads|intersection|vạch qua đường", ["pedestrian-signal-pole", "led-billboard-pole"]),
    (r"gầm cầu|cầu vượt|flyover|overpass", ["overpass-pillar"]), (r"trạm xe buýt|xe buýt|bus stop", ["bus-stop-route-pole"]), (r"giữ xe|bãi xe|parking", ["moto-parking-attendant-stand"]),
    (r"quốc khánh|2/9|cờ đỏ sao vàng|national day", ["street-flag-banner-pole"]),
    # 2026-12-13 batch 27 (rooftops / balconies seen outside)
    (r"sân thượng|rooftop|mái nhà", ["rooftop-solar-water-heater", "rooftop-clothesline-frame", "styrofoam-veg-garden", "aircon-outdoor-unit"]), (r"cửa xếp|shutter|accordion gate", ["accordion-iron-gate"]),
    # 2026-12-13 batch 25 (trees / plants / gardens / seasons)
    (r"hoa sữa|hà nội mùa thu", ["milk-flower-tree", "sidewalk-tree-painted-trunk"]), (r"hoa anh đào|sakura|cherry blossom", ["weeping-cherry-tree"]), (r"mùa thu|autumn|lá đỏ|lá phong|fall leaves", ["autumn-red-maple", "golden-ginkgo-tree", "autumn-leaf-pile"]),
    (r"bạch quả|ginkgo", ["golden-ginkgo-tree"]), (r"mùa đông|winter|giáng sinh|christmas", ["snowy-bare-oak"]), (r"liễu|willow|hồ gươm|hồ hoàn kiếm|bờ hồ", ["willow-by-pond"]),
    (r"hoa sứ|frangipani", ["frangipani-tree"]), (r"phượng|mùa hè|hè về|summer|chia tay", ["flame-tree-petal-rain"]), (r"bằng lăng|crape myrtle", ["crape-myrtle-tree"]),
(r"cau vua|đại lộ|boulevard|royal palm", ["royal-palm-tree"]), (r"bao ?báp|baobab|hoàng tử bé|savanna", ["baobab-tree"]),
    (r"tiền sử|khủng long|prehistoric|jurassic|rừng mưa|rainforest", ["giant-tree-fern", "moss-boulder-ferns"]),
    (r"sầu riêng|durian|miệt vườn|vườn trái cây|orchard|nhà vườn", ["durian-tree", "jackfruit-tree", "pomelo-tree", "guava-tree"]), (r"vườn mít|cây mít|jackfruit", ["jackfruit-tree"]),
    (r"cây ổi|vườn ổi|guava", ["guava-tree"]), (r"bưởi|pomelo", ["pomelo-tree"]), (r"vải thiều|lychee|lục ngạn", ["lychee-tree"]),
    (r"cao su|rubber plantation", ["rubber-tree-row", "rubber-tree-row"]), (r"vườn cà phê|đồi cà phê|rẫy cà phê|coffee (?:farm|plantation)|buôn ma thuột|đắk lắk", ["coffee-bushes-ripe", "pepper-vine-poles"]),
    (r"hồ tiêu|pepper", ["pepper-vine-poles"]), (r"thanh long|dragon fruit|bình thuận", ["dragon-fruit-poles"]), (r"khoai mì|sắn|cassava", ["cassava-patch"]), (r"mía|sugarcane", ["purple-sugarcane-clump"]),
    (r"hướng dương|sunflower", ["sunflower-giants-row"]), (r"đầm sen|hồ sen|lotus", ["lotus-stem-clump"]), (r"hoa giấy|bougainvillea|biệt thự|villa", ["bougainvillea-wall-cascade"]),
    (r"vườn rau|rau sạch|vegetable garden|sân thượng trồng", ["raised-veg-beds", "garden-tools-compost-corner"]), (r"giàn bí|giàn bầu|bí ngô|pumpkin", ["pumpkin-vine-trellis"]),
    (r"vườn hoa|hoa hồng|rose garden|đà lạt", ["rose-bush-hedge", "polytunnel-greenhouse"]), (r"mê cung|maze|labyrinth", ["hedge-maze-section"]), (r"cây cảnh|bonsai", ["bonsai-bench", "orchid-rack"]),
    (r"phong lan|orchid", ["orchid-rack"]), (r"nhà kính|nhà màng|greenhouse", ["polytunnel-greenhouse", "raised-veg-beds"]), (r"sa mạc|desert|cao bồi|wild west|xương rồng|cactus", ["desert-cactus-cluster"]),
    (r"vườn nhật|zen garden|tiểu cảnh|hồ cá", ["garden-pond-stone-rim"]), (r"tết|xuân|new year", ["marigold-pots-tet", "chrysanthemum-pot-pair"]),
    # 2026-12-13 batch 26 (civic / emergency / work sites, outdoors)
    (r"công an phường|đồn công an|police station", ["ward-police-station-front", "neighbourhood-notice-case"]), (r"csgt|cảnh sát giao thông|chốt giao thông|checkpoint", ["csgt-checkpoint-tent", "cone"]),
    (r"cứu hỏa|pccc|fire station|trạm cứu hỏa", ["fire-station-bay", "fire-hose-cabinet"]), (r"cấp cứu|emergency room|bệnh viện.*ngoài|cổng bệnh viện", ["ambulance-bay-entrance"]),
    (r"công trường|construction|xây dựng|đang xây", ["crane-mast-base", "rebar-bundles", "bamboo-scaffold-facade", "brick-pallet-stack", "sand-pile-shovel", "construction-hoarding", "mortar-tray-hoe", "site-safety-sign", "site-worker-shack"]),
    (r"đào đường|sửa đường|roadworks?", ["roadworks-trench", "construction-hoarding"]), (r"ủy ban|uỷ ban|ubnd|commune office|ward office", ["ubnd-office-front", "neighbourhood-notice-case", "loa-phuong-pole"]),
    (r"loa phường|khu tập thể|xóm lao động", ["loa-phuong-pole", "neighbourhood-notice-case"]), (r"doanh trại|military camp|barracks|đơn vị bộ đội|cổng quân đội", ["sentry-box", "gatehouse-boom-barrier"]),
    (r"cổng (?:nhà máy|công ty|khu)|bảo vệ|gatehouse", ["gatehouse-boom-barrier"]), (r"ve chai|đồng nát|bãi phế liệu|scrap", ["ve-chai-scrap-heap"]),
    (r"sửa xe|tiệm xe máy|motorbike repair", ["motorbike-repair-shopfront"]), (r"rửa xe|car wash", ["car-wash-bay"]), (r"trạm biến áp|substation|khu công nghiệp|industrial", ["electric-substation", "water-tower-tank", "pallet-racking"]),
    (r"tháp nước|water tower", ["water-tower-tank"]),
    # 2026-12-13 batches 21–24 (sports / craft villages / highlands / animals / US / Japan / Korea, outdoors)
    (r"sân cầu lông|badminton|cầu lông", ["badminton-net-shuttle", "plastic-stool"]), (r"beach volley|bóng chuyền bãi biển", ["beach-volleyball-net"]),
    (r"golf", ["golf-putting-green"]), (r"archery|bắn cung", ["archery-target-stand"]), (r"pool|hồ bơi|bể bơi", ["pool-ladder-edge", "diving-board-springy", "swim-starting-blocks"]),
    (r"stadium|sân vận động", ["stadium-scoreboard"]), (r"fun ?fair|hội chợ|carnival|khu vui chơi|công viên giải trí", ["ring-toss-stall", "shooting-gallery-stall", "balloon-dart-stall", "popcorn-cart", "carousel-horse-pole"]),
    (r"campsite|cắm trại|camping", ["camp-chairs-cooler", "tent-campfire"]), (r"câu cá|fishing pond|ao cá|bờ ao", ["pond-fishing-chair", "dragonfly-reeds", "geese-pair"]),
    (r"cờ tướng|vỉa hè|sidewalk", ["sidewalk-co-tuong-crate", "plastic-stool"]),
    (r"tây bắc|sa ?pa|mù cang chải|ruộng bậc thang|terraces?|bản làng|vùng cao|highland|h'?mông|dân tộc", ["corn-drying-eave", "terrace-step-section", "pack-horse-saddlebags", "indigo-dye-vats", "water-rice-pounder", "goat-on-rock", "grazing-pony"]),
    (r"tây nguyên|nhà rông|cồng chiêng|rượu cần", ["cong-chieng-gong-rack", "ruou-can-jar", "brocade-weaving-loom"]),
    (r"bát tràng|làng gốm|pottery|gốm", ["dragon-kiln-slope", "clay-pot-drying-yard"]), (r"làng nón|nón lá làng", ["non-la-making-frame"]),
    (r"đan lát|mây tre|làng nghề|basket weav", ["bamboo-weaving-station", "noodle-drying-lines", "incense-sticks-fan"]), (r"sơn mài|lacquer", ["lacquer-panels-rack"]),
    (r"ruộng muối|đồng muối|salt (?:field|pan)", ["salt-pan-heaps"]), (r"nước mắm|fish sauce", ["fish-sauce-wood-barrels", "squid-drying-line"]),
    (r"làng chài|fishing village", ["squid-drying-line", "fish-sauce-wood-barrels"]), (r"làng hương|nhang|incense village", ["incense-sticks-fan"]),
    (r"làng bún|làng miến|phơi bún|noodle", ["noodle-drying-lines"]), (r"hội an|đèn lồng hội an|lantern (?:shop|workshop)", ["silk-lantern-workshop"]),
    (r"chuồng lợn|lợn|heo|pig", ["pot-bellied-pig-family"]), (r"bò|cow|pasture|đồng cỏ", ["cow-resting", "grazing-pony"]), (r"dê|goat", ["goat-on-rock"]),
    (r"gà gáy|rooster|bình minh ở quê", ["rooster-crowing-post"]), (r"ngỗng|goose|geese", ["geese-pair"]), (r"chim bồ câu|pigeon", ["pigeon-loft-pole"]),
    (r"cá koi|koi", ["koi-stone-pool"]), (r"lồng chim|chim chào mào|songbird", ["hanging-songbird-cage"]), (r"tổ ong|beehive|ong mật", ["log-beehive"]),
    (r"suburb|ngoại ô mỹ|american (?:house|street|town)|front yard|nhà ở mỹ", ["rural-mailbox-post", "front-porch-steps", "gnome-picket-gate", "curbside-trash-bins", "push-lawn-mower"]),
    (r"backyard|bbq|tiệc nướng sân sau", ["backyard-kettle-grill", "backyard-trampoline"]), (r"garage|nhà để xe", ["garage-door-rollup"]), (r"motel|nhà nghỉ ven đường", ["roadside-motel-sign", "rusty-pickup-front"]),
    (r"japan|nhật bản|tokyo|osaka|kyoto", ["jidohanbaiki-pair", "jizo-red-bib"]), (r"shinto|đền nhật|jinja", ["saisen-bell-box", "jizo-red-bib"]),
    (r"korea|hàn quốc|seoul", ["store-patio-parasol-table"]), (r"subway|metro|tàu điện ngầm", ["metro-screen-doors"]),
    # 2026-12-13 batch 20 (ghost / fantasy)
    (r"graveyard|cemetery|nghĩa địa|nghĩa trang|bãi tha ma|mộ|grave", ["crooked-gravestones", "earth-mound-grave", "crow-perch-tree", "will-o-wisps", "ground-mist"]),
    (r"crypt|mausoleum|lăng mộ|hầm mộ", ["crypt-mausoleum", "cemetery-gate-fence", "graveyard-lantern-post"]),
    (r"ma trơi|will-?o|ghost lights?", ["will-o-wisps", "ground-mist"]), (r"rằm tháng bảy|cô hồn|vu lan|cúng", ["wandering-souls-offering", "votive-paper-burner", "spirit-house-post"]),
    (r"hoa đăng|floating lanterns?|thả đèn", ["floating-flower-lanterns"]), (r"enchanted|fairy|phép thuật|tiên|thần tiên|cổ tích", ["fairy-ring", "enchanted-spring", "owl-branch-perch"]),
    (r"dragon|rồng", ["dragon-egg-hatching", "treasure-chest-open"]), (r"treasure|kho báu|vàng bạc", ["treasure-chest-open"]), (r"bats?|dơi|cave mouth|cửa hang", ["bat-cave-mouth"]),
    (r"thorn|bụi gai|sleeping (?:beauty|princess)|công chúa ngủ", ["thorn-hedge"]), (r"haunted|ma ám|rùng rợn|creepy", ["crow-perch-tree", "haunted-tree-swing", "ground-mist", "sinister-scarecrow"]),
    # 2026-12-13 batches 17–19 (folk tale & history / festivals / transport)
    (r"harbou?r|port|cảng|bến cảng|dock|quay", ["container-stack", "quay-crane", "mooring-bollard", "moored-wooden-boat", "fish-crate-stack"]),
    (r"train station|railway|platform|ga tàu|nhà ga|sân ga|đường ray", ["platform-bench-sign", "departure-board", "station-clock-post", "rail-signal-post"]),
    (r"bus station|coach station|bến xe", ["bus-station-gate", "coach-bus-door", "station-ticket-window", "xe-om-corner"]),
    (r"petrol|gas station|cây xăng|trạm xăng", ["fuel-dispenser", "fuel-price-sign", "oil-drums"]), (r"garage|repair shop|tiệm sửa xe|vá xe", ["roadside-tire-repair", "tire-stack", "car-lift"]),
    (r"highway|expressway|cao tốc|quốc lộ|toll", ["sign-gantry", "highway-guardrail", "speed-limit-sign", "toll-booth"]), (r"ferry|bến phà|phà", ["car-ferry", "mooring-bollard"]),
    (r"tết|lunar new year|new year|năm mới", ["cay-neu-pole", "apricot-pot", "lion-dance-drum", "peach-branch-vase"]),
    (r"mid-?autumn|trung thu", ["star-lantern-pole", "carp-lantern", "rabbit-lantern-cart"]), (r"wedding|đám cưới|lễ cưới", ["double-happiness-backdrop", "wedding-gift-trays", "balloon-bunch"]),
    (r"concert|stage|sân khấu|ca nhạc|lễ hội|festival", ["concert-truss-stage", "trolley-speaker", "fan-flags", "kite-rack"]), (r"halloween", ["jack-o-lanterns"]),
    (r"countdown|giao thừa", ["countdown-board", "fireworks-battery"]), (r"kite|thả diều", ["kite-rack"]),
    (r"citadel|thành cổ|cổng thành|kinh thành|frontier|biên ải", ["citadel-gate-tower", "halberd-rack-banners", "war-drum-frame", "bamboo-lookout-post"]),
    (r"mandarin|quan lớn|kiệu|procession|rước", ["kieu-sedan-chair", "honour-parasols"]), (r"tấm cám|giếng|golden fish|cá bống", ["bong-fish-well"]),
    (r"an dương vương|nỏ thần|cổ loa", ["magic-crossbow-stand", "citadel-gate-tower"]), (r"banyan|cây đa|gốc đa|miếu", ["banyan-root-shrine"]),
    (r"văn miếu|temple of literature|stele|bia đá", ["tortoise-stele", "crane-on-tortoise", "bronze-tripod-censer"]),
    (r"rice pound|giã gạo|cối giã|xay lúa", ["treadle-rice-pounder", "stone-quern-mill"]), (r"weav|dệt|khung cửi|silk|ươm tơ", ["kinh-loom-shuttle", "silk-reeling-wheel"]),
    (r"palace garden|vườn ngự|pond pavilion|thủy đình|moon gate", ["lotus-water-pavilion", "moon-gate-wall", "carp-spout-fountain", "nghe-guardian-pair"]),
    # 2026-12-13 batches 13–16 (market / street food / park / city / farm / river / beach / snow)
    (r"wet market|morning market|chợ sáng|chợ quê|chợ làng|chợ cóc|chợ", ["market-sap", "fruit-pyramid-stall", "fish-basin", "vegetable-mat", "live-chicken-basket"]),
    (r"street food|food street|phố ẩm thực|quán vỉa hè|ăn vặt|hàng rong", ["bun-cha-grill", "tra-da-corner", "hu-tieu-cart", "quan-neon-sign"]),
    (r"coffee|cà phê|cafe", ["phin-coffee-table", "tra-da-corner", "plastic-stool"]), (r"butcher|hàng thịt", ["butcher-table", "tarp-canopy"]),
    (r"playground|sân chơi|khu vui chơi", ["spiral-slide", "spring-rider", "playground-spinner", "climbing-dome"]),
    (r"park|công viên", ["lamp-bench", "jet-fountain", "planter-box", "park-gym", "big-tree"]),
    (r"bus stop|trạm xe buýt|bến xe buýt", ["glass-bus-shelter", "city-map-board"]), (r"crossroads?|intersection|ngã tư", ["traffic-signal-mast", "crosswalk-sign", "bollard-chain"]),
    (r"convenience store|mini ?mart|cửa hàng tiện lợi|siêu thị mini", ["mini-mart-front", "atm-booth", "e-scooter"]),
    (r"pharmacy|nhà thuốc|hiệu thuốc", ["pharmacy-shopfront", "planter-box"]), (r"school ?yard|sân trường|cổng trường", ["school-bike-shed", "school-drum", "flag-pole", "big-tree"]),
    (r"roadworks?|construction|công trường|sửa đường", ["blinker-barrier", "traffic-cone", "scaffolding"]),
    (r"rice fields?|paddy|cánh đồng|đồng lúa|ruộng", ["rice-sheaves", "scarecrow-flapping", "rice-seedling-bundles", "buffalo-grazing"]),
    (r"buffalo|con trâu|chăn trâu", ["buffalo-grazing", "hay-mound-pitchfork"]), (r"farm|trang trại|nông trại|vườn nhà", ["hen-chicks", "duck-flock", "beehive-boxes", "firewood-stack"]),
    (r"riverside|river bank|bờ sông|bến sông|bến đò|bến nước", ["bamboo-jetty", "river-skiff", "lift-net", "reed-clump"]),
    (r"water ?wheel|guồng nước|suối|stream|creek", ["bamboo-noria", "mossy-river-rocks", "reed-clump"]),
    (r"waterfall|thác", ["waterfall-cascade", "mossy-river-rocks", "fern"]), (r"camp|cắm trại|campfire|lửa trại", ["tent-campfire", "firewood-stack", "fallen-log"]),
    (r"autumn|mùa thu|lá vàng|fallen leaves", ["autumn-leaf-pile", "maple-tree"]), (r"mountain top|cliff|vách núi|đỉnh núi", ["rock-outcrop", "wind-bent-grass"]),
    (r"beach|bãi biển|biển|seaside|shore", ["sandcastle-flag", "beach-towel-spot", "leaning-coconut-palm", "crab-shells-patch", "surf-rocks"]),
    (r"snow|tuyết|winter|mùa đông", ["snowman-pair", "snowy-bush", "frozen-pond"]), (r"rain|mưa|puddle|vũng nước", ["rain-puddle"]),
    (r"airport|runway|tarmac|airfield|sân bay|đường băng", ["jet-airliner", "fuel-truck", "control-tower"]),
    (r"flower beds?|flower garden|gardener|nursery garden|vườn hoa", ["flower-bed", "flower-bed", "well", "timber-house"]),
    (r"country house|manor|english garden|estate garden", ["stone-house", "flowering-bush", "big-tree", "flower-bed"]),
    (r"back ?alley|london|slum", ["brick-building", "washing-line", "lamp-post-old", "brick-building"]),
    (r"streetlamp|street ?lamp|lamppost|flickering .*lamp|đèn đường", ["lamp-post-old"]),
    (r"old-fashioned house|squeezed between|abandoned house|haunted house|ngôi nhà cũ|nhà hoang", ["wooden-house", "dead-tree"]),
    (r"circus|fairground|travell?ing (?:show|troupe)|gánh xiếc|rạp xiếc", ["circus-tent", "circus-wagon", "flag-pole"]),
    (r"mine entrance|coal mine|mining town|hầm mỏ|mỏ than", ["mine-entrance", "mine-cart", "woodpile"]),
    (r"canal|barge|towpath|kênh đào|sà lan", ["barge", "poplar-tree", "poplar-tree"]), (r"poplars?|cây dương", ["poplar-tree", "poplar-tree"]),
    (r"mountain pass|snowy pass|mountain road|đèo", ["pine-tree", "boulder", "milestone", "pine-tree"]), (r"country road|dirt road|highway|đường làng|con đường", ["milestone", "big-tree"]),
    (r"ruins?|ruined|đổ nát", ["ruined-wall", "roman-column", "big-tree"]), (r"city wall|town wall|tường thành", ["city-wall", "war-banner", "city-wall"]),
    (r"bridge over|stone bridge|river bridge|bridge|cầu đá", ["stone-bridge", "reeds"]), (r"greek|olympus|athens|hy lạp", ["greek-temple", "roman-column", "big-tree"]),
    (r"prison yard|jail yard|bagne|sân tù", ["city-wall", "watchtower", "barbed-fence"]),
    (r"mansion|manor|wealthy|dinh thự|nhà giàu|phủ", ["communal-house", "rockery", "bonsai", "kumquat-tree"]),
    (r"tea hills?|tea plantation|đồi chè|chè", ["tea-bushes", "tea-basket", "big-tree"]), (r"night market|chợ đêm", ["night-market-stall", "night-market-stall", "paper-lanterns"]),
    (r"tấm cám|golden fish|cá bống", ["golden-fish-pond", "banana-tree", "water-jar"]), (r"thánh gióng|iron horse|ngựa sắt", ["iron-horse", "bamboo-grove-gold"]),
    (r"sơn tinh|thủy tinh|flood|lũ", ["flood-waves", "mountain-god-rock"]), (r"khế|starfruit", ["star-fruit-tree", "straw-hut"]),
    (r"festival|lễ hội|celebration|party", ["balloon-arch", "paper-lanterns", "dragon-dance"]), (r"new year night|giao thừa|fireworks|pháo hoa", ["fireworks"]),
    (r"rockery|non bộ", ["rockery", "bonsai", "bougainvillea-gate"]), (r"bougainvillea|hoa giấy", ["bougainvillea-gate", "flower-bed"]),
    (r"yatai|ramen|izakaya", ["yatai", "noren-entrance", "paper-lanterns"]), (r"hot spring|onsen|suối nước nóng", ["onsen", "stone-lantern", "pine-tree"]),
    (r"pojangmacha|street tent|lều nhậu", ["pojangmacha", "apartment-block"]), (r"porch|farmhouse|countryside home|ranch house", ["porch-swing", "picket-fence", "barn"]),
    (r"campsite|camping|cắm trại", ["dome-tent", "fire-pit", "camp-chair", "pine-tree"]), (r"suburb|neighbou?rhood|ngoại ô", ["picket-fence", "mailbox", "big-tree"]),
    (r"thủy cung|long cung|long vương|dragon king", ["dragon-king-coral-gate", "mother-of-pearl-throne", "night-shining-pearl-stand", "branching-coral-cluster", "giant-kelp-forest"]),
    (r"tàu đắm|shipwreck|kho báu dưới biển|sunken", ["sunken-ship-bow", "sunken-chest-bubbles", "sunken-amphora-jars", "diver-helmet-relic", "anchor-chain-seabed"]),
    (r"rạn san hô|coral reef|san hô", ["branching-coral-cluster", "brain-coral-sea-fan", "anemone-clownfish", "reef-rock-arch-coral", "fish-school-swirl"]),
    (r"under ?water|undersea|under the sea|ocean floor|seabed|đáy biển|dưới biển|dưới nước", ["branching-coral-cluster", "giant-kelp-forest", "coral-reef", "swimming-sea-turtle", "fish-school-swirl", "glowing-jellyfish-group",
      "octopus-on-rock", "seahorse-seagrass", "pearl-oyster-bed", "pufferfish-urchin-rocks", "seaweed", "giant-clam", "shipwreck"]),
    (r"on the moon|moon surface|lunar surface|outer space|space station|vũ trụ|trên mặt trăng", ["moon-rocks", "rocket"]), (r"fairy|enchanted|magic forest|cổ tích", ["fairy-door", "giant-flower", "mushrooms", "big-tree"]),
    (r"cinderella|lọ lem|ball ?room", ["pumpkin-carriage", "castle-tower"]), (r"witch|phù thủy", ["witch-hut", "dead-tree", "cauldron"]),
    (r"kapok|cây gạo", ["kapok-tree"]), (r"areca|cây cau", ["areca-palm", "areca-palm"]), (r"tamarind|cây me", ["tamarind-tree"]),
    (r"rainbow|cầu vồng", ["rainbow"]), (r"himalaya|tibet|tây tạng|nepal", ["stupa", "prayer-flags", "pine-tree"]),
    (r"dike|bờ đê", ["dike-road", "rice-paddy", "field-hut"]), (r"watch hut|chòi", ["field-hut", "rice-paddy"]),
    (r"jungle|rainforest|rừng rậm", ["jungle-vines", "banana-tree", "big-tree", "jungle-vines"]), (r"oasis|ốc đảo", ["oasis-well", "palm-tree", "palm-tree"]),
    (r"shipwreck|wreck|đắm", ["shipwreck", "anchor", "rocks"]), (r"gorge|ravine|chasm|vực", ["rope-bridge", "cliff"]),
    (r"fish market|chợ cá", ["fish-stall", "crab-pots", "fishing-boat"]), (r"flower market|chợ hoa", ["flower-stall", "flower-stall", "kumquat-tree"]),
    (r"pig ?sty|chuồng lợn|chuồng heo", ["pig-pen", "haystack"]), (r"candy|sweets|bánh kẹo", ["gingerbread-house", "candy-cane", "giant-flower"]),
    (r"palace courtyard|royal courtyard|imperial|hoàng cung|sân rồng", ["temple-gate", "red-pillar", "bronze-urn", "paper-lanterns"]),
    (r"cave mouth|mouth of .{0,20}cave|cửa hang", ["cave-mouth", "boulder", "rocks"]),
    (r"barricades?|chiến lũy", ["barricade", "stone-house", "stone-house"]), (r"stilt house|nhà sàn|highland|tây bắc|ethnic", ["stilt-house", "rice-terraces", "bamboo-clump"]),
    (r"communal house|đình", ["communal-house", "big-tree", "banyan-tree"]), (r"monkey bridge|cầu khỉ|mekong|miền tây|kênh rạch", ["monkey-bridge", "coconut-tree", "fishing-boat"]),
    (r"water wheel|guồng", ["water-wheel"]), (r"wedding|đám cưới", ["wedding-arch", "paper-lanterns"]), (r"christmas|giáng sinh|noel", ["christmas-tree", "log-cabin", "pine-tree"]),
    (r"mid-?autumn|trung thu", ["mid-autumn-lanterns", "big-tree"]), (r"tết|lunar new year", ["kumquat-tree", "peach-blossom", "firecracker-string"]),
    (r"arctic|igloo|bắc cực", ["igloo"]), (r"cabin|snowy woods", ["log-cabin", "pine-tree", "pine-tree"]), (r"floating|nhà bè|floating market|chợ nổi", ["bamboo-raft-house", "sampan"]),
    (r"hanoi|hà nội|saigon|sài gòn|hẻm|ngõ(?! xóm)|vỉa hè", ["tube-house", "electric-pole", "tube-house", "noodle-pot-street"]), (r"rice terraces?|terraced (?:rice )?fields?|ruộng bậc thang", ["rice-terraces", "stilt-house", "corn-crib"]),
    (r"andalusian?|mediterranean|whitewashed|spanish|santorini", ["white-house", "white-house", "orange-tree"]), (r"fountain|đài phun", ["fountain"]),
    (r"moroccan|tangier|arab|bazaar|souk|middle[- ]east", ["arab-house", "stall-awning", "brass-lanterns", "arab-house"]),
    (r"egypt|egyptian|pyramids?|sphinx|nile", ["pyramid", "sphinx", "palm-tree"]), (r"oasis", ["palm-tree", "palm-tree", "lotus-pond"]),
    (r"paris|french|european|cobblestones?|medieval|victorian|london", ["stone-house", "timber-house", "lamp-post-old", "stone-house"]),
    (r"castle|fortress|kingdom", ["castle-tower", "city-wall", "war-banner"]), (r"citadel|ramparts?|thành trì|thành cổ", ["city-wall", "war-banner", "city-wall"]),
    (r"church|chapel|nhà thờ", ["church", "big-tree"]), (r"ruins?|ruined|đổ nát", ["ruined-wall", "roman-column", "big-tree"]), (r"lanterns?|festive|lễ hội", ["paper-lanterns"]), (r"banquet|feast|tiệc", ["dining-table"]),
    (r"pagoda|chùa|tam quan", ["temple-gate", "pagoda", "incense-burner"]), (r"japan|japanese|kyoto|torii|nhật", ["torii", "stone-lantern", "cherry-blossom", "japanese-house"]),
    (r"korea|korean|hanok|seoul|hàn quốc", ["hanok-gate", "onggi-jars", "pine-tree"]), (r"greek|olympus|athens|hy lạp", ["greek-temple", "olympus-cloud", "roman-column"]),
    (r"viking|norse|fjord|bắc âu", ["rune-stone", "viking-ship", "pine-tree"]), (r"harbou?r|port|dock|pier|bến", ["pier", "lighthouse", "sailboat"]),
    (r"railway|station|train|nhà ga", ["steam-train", "lamp-post-old"]), (r"windmill|cối xay gió", ["windmill", "flower-bed"]),
    (r"barn|ranch|farmyard|nông trại", ["barn", "hay-bales", "scarecrow"]), (r"playground|sân chơi", ["swing-set", "slide", "seesaw"]),
    (r"park|công viên", ["park-bench", "big-tree", "lamp-post-old"]), (r"school|trường", ["school-gate", "flag-pole", "big-tree"]),
    (r"hospital|clinic|bệnh viện", ["hospital-sign", "apartment-block"]), (r"skyscraper|modern city|downtown|thành phố", ["skyscraper", "apartment-block", "traffic-light"]),
    (r"army|military|battlefield|war camp|doanh trại", ["tent", "war-banner", "campfire", "sandbags"]), (r"cemetery|graveyard|nghĩa trang", ["tombstone-cross", "tombstone-cross", "dead-tree"]),
    (r"beach|bãi biển", ["beach-umbrella", "coconut-tree", "sandcastle"]),
    (r"banyan|cây đa", ["banyan-tree"]), (r"palm|cọ", ["palm-tree"]), (r"coconut|dừa|beach|island|shore", ["coconut-tree", "coconut-tree", "rocks"]),
    (r"bamboo|tre|lũy tre", ["bamboo-clump", "bamboo-clump"]), (r"banana|chuối", ["banana-tree"]), (r"willow|liễu", ["willow-tree"]),
    (r"pine|fir|snow|thông", ["pine-tree", "pine-tree"]), (r"cherry|sakura", ["cherry-blossom"]), (r"peach|hoa đào|tết", ["peach-blossom", "paper-lanterns"]),
    (r"apricot|hoa mai", ["apricot-blossom"]), (r"orange", ["orange-tree"]), (r"mango|xoài", ["mango-tree"]), (r"apple", ["apple-tree"]),
    (r"starfruit|khế|fruit tree", ["mango-tree"]), (r"dead tree|barren|withered", ["dead-tree"]), (r"forest|woods|jungle|rừng", ["big-tree", "pine-tree", "big-tree", "shrub"]),
    (r"desert|sahara|dune|sa mạc", ["cactus", "rocks"]), (r"cliff|vách|mountain|núi", ["cliff", "boulder"]), (r"cave|hang", ["cave-mouth", "rocks"]),
    (r"waterfall|thác", ["waterfall"]), (r"river|stream|suối|sông", ["reeds", "stream"]), (r"lake|pond|ao|hồ|lotus|sen", ["lotus-pond", "reeds"]),
    (r"rice field|paddy|ruộng|lúa", ["rice-paddy", "haystack"]), (r"farm|field|vườn rau", ["vegetable-patch", "haystack", "bamboo-fence"]), (r"garden|vườn", ["flower-bed", "shrub", "flowering-bush"]),
    (r"thatched|cottage|hut|nhà tranh|túp lều", ["straw-hut", "bamboo-fence"]), (r"village|làng|countryside|quê|country road", ["wooden-house", "bamboo-clump", "haystack"]),
    (r"village gate|cổng làng", ["village-gate"]), (r"well|giếng", ["well"]), (r"market|chợ|bazaar", ["stall", "stall", "fruit-basket-stall"]),
    (r"street|phố|road|alley|town|city|square", ["tube-house", "lamp-post", "tube-house"]), (r"temple|pagoda|đền|chùa|shrine|miếu", ["shrine", "incense-burner", "big-tree"]),
    (r"palace|citadel|castle|cung|thành", ["gate", "pillar", "pillar"]), (r"camp|tent|trại", ["tent", "campfire"]), (r"grave|cemetery|nghĩa địa|mộ", ["grave", "grave", "dead-tree"]),
    (r"flower|hoa", ["flower-bed", "flowering-bush"]), (r"meadow|grass|đồng cỏ|hill|đồi", ["big-tree", "shrub"]),
]
# culture-wide rules ("paris", "street", "village", "japan"…) come after the landmark ones, so a cathedral square gets its
# church and a riverside its bridge before the stock row of town houses fills the set
_GENERIC = re.compile(r"^\(?(?:paris|street|village\||thatched|japan|korea|andalus|moroccan|hanoi|forest|meadow|flower\||garden|palace\|citadel)")
OUT_PIECES = [e for e in OUT_PIECES if not _GENERIC.match(e[0])] + [e for e in OUT_PIECES if _GENERIC.match(e[0])]
OUT_PIECES.insert(0, (r"cathedral|notre[- ]dame|nhà thờ lớn|nhà thờ đức bà", ["church", "fountain", "euro-house"]))
# 2026-12-13 sci-fi / space (batch 37)
SPACE_MOON = r"on the moon|moon surface|lunar surface|mặt trăng|trên mặt trăng|cung trăng"
SPACE_ALIEN = r"alien planet|alien world|another planet|strange planet|exoplanet|mars|martian|sao hỏa|hỏa tinh|hành tinh lạ|hành tinh khác|ngoài hành tinh|hành tinh xa"
SPACE_SHIP = (r"spaceship|space ?ship|starship|space station|spacecraft|rocket interior|inside the rocket|tàu vũ trụ|phi thuyền|trạm vũ trụ|"
              r"trạm không gian|con tàu không gian|khoang tàu vũ trụ|buồng lái tàu vũ trụ|trong tên lửa")
FUTURE_CITY = r"future city|futuristic|city of the future|year 2[1-9]\d\d|year 3\d\d\d|cyberpunk|thành phố tương lai|đô thị tương lai|năm 2[1-9]\d\d|năm 3\d\d\d|thế kỷ 2[2-9]|tương lai xa"
APOCALYPSE = (r"apocalyp\w*|post-apocalyptic|end of the world|doomsday|destroyed city|city in ruins|ruined city|wasteland|tận thế|hậu tận thế|ngày tận thế|"
              r"hủy diệt|huỷ diệt|bị phá hủy|bị phá huỷ|đổ nát|hoang tàn|đống đổ nát|thành phố chết")
OUT_PIECES[0:0] = [
    # 2026-12-13 batch 38: cosmic events and the end of the world (sky pieces first: they hang far behind the set)
    (r"two suns|twin suns|binary suns?|hai mặt trời", ["twin-suns", "rock-outcrop", "alien-plant", "rocks"]),
    (r"earth (?:and|beside|next to) the sun|solar system|trái đất (?:và|cạnh|bên) mặt trời|hệ mặt trời", ["earth-and-sun"]),
    (r"solar eclipse|eclipse|nhật thực", ["solar-eclipse"]), (r"black hole|hố đen", ["black-hole", "asteroid-field"]),
    (r"comet|sao chổi", ["comet-in-sky"]), (r"meteor shower|shooting stars?|mưa sao băng|sao băng", ["meteor-shower"]),
    (r"red giant|dying sun|dying star|mặt trời đỏ|mặt trời sắp tắt|sao khổng lồ đỏ", ["red-giant-sun"]),
    (r"huge moon|giant moon|moon close|full moon rising|mặt trăng khổng lồ|trăng khổng lồ|mặt trăng to", ["moon-closeup"]), (r"crescent moon|trăng khuyết|trăng lưỡi liềm", ["crescent-moon"]),
    (r"exploding planet|planet (?:explodes|exploding|breaks)|trái đất nổ|hành tinh nổ|hành tinh vỡ", ["exploding-planet", "asteroid-field"]),
    (r"asteroid field|asteroid belt|vành đai tiểu hành tinh", ["asteroid-field"]),
    (r"meteor|meteorite|asteroid|thiên thạch|tiểu hành tinh", ["falling-meteor", "burning-impact-crater", "fireball-explosion"]),
    (r"mothership|alien invasion|invasion|xâm lược|tàu mẹ|đĩa bay khổng lồ", ["alien-mothership", "sky-laser-beam", "ruined-city-block"]),
    (r"laser beam|death ray|tia laser|tia hủy diệt|tia huỷ diệt", ["sky-laser-beam"]),
    (r"war robot|giant robot|mech|robot hủy diệt|robot huỷ diệt|robot khổng lồ|người máy khổng lồ", ["giant-war-robot", "ruined-city-block"]),
    (r"earthquake|lava|volcano erupt|động đất|dung nham|nứt toác|núi lửa phun", ["lava-earth-crack", "fireball-explosion"]),
    (r"explosion|blast|vụ nổ|nổ tung|bom", ["fireball-explosion"]),
    (APOCALYPSE, ["ruined-city-block", "toppled-skyscraper", "burnt-out-car", "fireball-explosion", "ruined-city-block"]),
    (SPACE_MOON, ["lunar-lander", "planet-in-sky", "impact-crater", "planted-space-flag", "moon-rocks"]),
    (SPACE_ALIEN, ["glowing-alien-crystals", "alien-mushroom-tree", "ringed-planet", "alien-plant", "landed-starship"]),
    (FUTURE_CITY, ["futuristic-glass-tower", "hover-car", "futuristic-glass-tower", "patrol-robot"]),
    (r"outer space|deep space|ngoài không gian|giữa vũ trụ|vũ trụ bao la", ["planet-in-sky", "ringed-planet", "asteroid-field"]),
]

IN_PIECES: list[tuple[str, list[str]]] = [
    # 2026-12-13 batch 30 (meals / cooking, indoors)
    (r"mâm cơm|bữa cơm|ăn cơm|bữa tối gia đình|family meal", ["mam-com-floor-tray", "fish-sauce-spice-shelf"]), (r"nhà hàng tiệc|tiệc tròn|bàn xoay|nhà hàng trung hoa", ["lazy-susan-feast-table"]),
    (r"lẩu|hot ?pot", ["lau-hotpot-table"]), (r"tất niên|cỗ tết|mâm cỗ|tết", ["tet-feast-table"]), (r"đám giỗ|ngày giỗ|giỗ", ["dam-gio-long-table"]), (r"tiệc cưới|nhà hàng cưới|wedding (?:hall|banquet)", ["wedding-banquet-round-table"]),
    (r"sinh nhật|birthday", ["kid-party-table"]), (r"bếp củi|gác bếp|bếp lửa", ["bep-cui-gac-bep-hearth", "smoked-meat-rack"]), (r"bếp rơm|bếp quê|bếp nhà quê", ["bep-rom-straw-stove", "xoi-steamer-clay-stove", "ca-kho-clay-pot-coals"]),
    (r"cá kho|kho cá", ["ca-kho-clay-pot-coals"]), (r"gói bánh|làm bánh bao|bánh bao|há cảo|dumpling", ["dumpling-making-table"]), (r"cuốn chả giò|nem|gỏi cuốn|spring roll", ["spring-roll-rolling-tray"]),
    (r"bữa sáng|breakfast|ăn sáng", ["banh-mi-breakfast-table"]), (r"hẹn hò|candle ?lit|lãng mạn|romantic dinner", ["candlelit-dinner-table"]), (r"mẫu giáo|mầm non|kindergarten", ["kindergarten-lunch-table"]),
    (r"giờ nghỉ trưa|cơm hộp|lunch break", ["office-lunchbox-desk"]), (r"mì gói|mì tôm|nửa đêm|instant noodle", ["midnight-noodle-stool"]), (r"đầy tháng|thôi nôi", ["day-thang-offering-tray"]),
    (r"bếp ăn từ thiện|nồi cháo|charity kitchen", ["charity-kitchen-pot-row"]), (r"bếp nhà hàng|bếp phở|kitchen of", ["pho-stock-cauldron", "mortar-pestle-kitchen-bench"]),
    # 2026-12-13 batches 31–32 (culture / science interiors, submarine, aquarium)
    (r"bảo tàng|museum", ["museum-vitrine-bronze-drum", "museum-rope-plaque-barrier", "marble-bust-plinth", "ceramics-display-cabinet", "dinosaur-skeleton-display"]),
    (r"khủng long|dinosaur|natural history", ["dinosaur-skeleton-display", "meteorite-display-podium"]), (r"xác ướp|mummy|ai cập|egypt", ["museum-sarcophagus-upright"]),
    (r"phòng tranh|triển lãm|gallery|exhibition", ["gallery-wall-viewing-bench", "marble-bust-plinth", "museum-rope-plaque-barrier"]),
    (r"thư viện|library", ["library-rolling-ladder-shelf", "library-card-catalogue", "library-reading-carrel"]),
    (r"phòng thí nghiệm|thí nghiệm|laboratory|\blab\b|hóa học|chemistry", ["chemistry-demo-bench", "lab-fume-hood", "microscope-lab-desk", "periodic-table-wall-chart", "anatomy-skeleton-model"]),
    (r"robot|robotics|maker", ["robotics-workbench-arm"]), (r"server|data cent|trung tâm dữ liệu", ["server-room-rack-row"]), (r"hội thi khoa học|science fair", ["science-fair-volcano-table", "solar-system-model-stand"]),
    (r"đài thiên văn|observatory|thiên văn", ["observatory-dome-interior", "brass-orrery-side-table"]), (r"planetarium|nhà chiếu hình vũ trụ", ["planetarium-star-projector"]),
    (r"xưởng vẽ|phòng vẽ|art studio|họa sĩ|painter", ["art-studio-easel-paint-cart", "clay-modelling-stand"]), (r"điêu khắc|sculpt", ["clay-modelling-stand", "marble-bust-plinth"]),
    (r"phòng nhạc|music room|nhạc cụ", ["music-room-instrument-wall", "cello-violin-music-stand"]), (r"dàn hợp xướng|choir|hợp xướng", ["choir-risers"]), (r"ballet|múa|dance studio|phòng tập múa", ["ballet-barre-mirror-wall"]),
    (r"nhà hát|theatre|theater|sân khấu kịch|hội trường", ["proscenium-stage-footlights", "cinema-seat-row"]),
    (r"trong chùa|chính điện|chánh điện|pagoda hall|buddha", ["pagoda-buddha-altar", "wooden-fish-bell-stand"]), (r"nhà thờ|church|thánh đường|cathedral", ["church-pew-rows", "church-chancel-stained-glass", "church-pipe-organ"]),
    (r"nhà thờ hồi giáo|mosque|thánh đường hồi giáo", ["mosque-mihrab-prayer-rugs"]), (r"ông đồ|cho chữ|xin chữ", ["ong-do-tet-scroll-stall"]), (r"câu lạc bộ cờ|chess club", ["chess-club-clock-table"]),
    (r"tàu ngầm|submarine", ["submarine-porthole-wall"]), (r"thủy cung|aquarium|đường hầm cá", ["aquarium-glass-tunnel"]),
    # 2026-12-13 batch 27 (rental rooms / apartments / bathrooms / kids' rooms)
    (r"phòng trọ|nhà trọ|xóm trọ|rental room|boarding", ["tro-loft-bed-ladder", "zip-cover-wardrobe", "mini-fridge-rice-cooker", "induction-hob-corner", "indoor-parked-scooter"]),
    (r"ký túc xá|kí túc xá|dorm", ["dorm-iron-bunk-row", "dorm-wash-trough", "plastic-drawer-tower"]), (r"nhà tắm|phòng tắm|nhà vệ sinh|bathroom|toilet", ["tiled-wash-basin-mirror", "wall-water-heater-shower", "blue-water-drum-scoop", "bathroom-corner-shelf"]),
    (r"phòng (?:của )?(?:bé|con|trẻ em)|kids? room|phòng ngủ của", ["ergonomic-kids-study-desk", "plush-toy-pile", "backpack-uniform-hooks"]), (r"phòng (?:của )?(?:anh|chị|em) ?(?:trai|gái)?|teen|game thủ|gamer", ["racing-gaming-chair", "poster-collage-wall"]),
    (r"cầu thang|stair|nhà ống|tube house", ["narrow-tube-stairs", "alley-house-motorbike-hall", "door-slipper-pile"]), (r"hành lang chung cư|corridor|sảnh chung cư", ["apartment-corridor-doors", "apartment-mailbox-wall"]),
    (r"ban công|balcony", ["caged-balcony-plants", "pulley-drying-rack", "aircon-outdoor-unit"]), (r"màn|ngủ đất|chiếu", ["floor-mosquito-net-mat"]),
    # 2026-12-13 batch 26 (civic / work interiors)
    (r"đồn công an|công an phường|police station|trụ sở công an", ["police-front-desk", "neighbourhood-notice-case", "waiting-chairs"]), (r"cứu hỏa|pccc|fire station", ["firefighter-gear-rack", "fire-hose-cabinet"]),
    (r"nhà máy|xưởng may|factory|công xưởng|garment", ["sewing-line-row", "conveyor-belt-line", "hydraulic-press-machine", "shift-time-clock", "fire-hose-cabinet"]),
    (r"nhà kho|warehouse|kho hàng", ["pallet-racking", "forklift-pallet", "conveyor-belt-line"]), (r"căng tin|canteen|nhà ăn|bếp ăn công nhân", ["canteen-serving-counter", "plastic-table"]),
    (r"ủy ban|uỷ ban|ubnd|một cửa|hành chính|government office", ["one-stop-service-counter", "belt-queue-barriers", "waiting-chairs"]), (r"tòa án|toà án|courtroom|phiên tòa|xét xử", ["defendant-dock"]),
    (r"doanh trại|barracks|phòng lính|quân ngũ", ["barracks-bunk-row", "barracks-bunk-row"]), (r"thăm nuôi|trại giam|prison visit|nhà tù", ["prison-visiting-booth"]),
    # 2026-12-13 batches 21–24 (shops / services / leisure / US / Japan / Korea, indoors)
    (r"barber|tiệm cắt tóc|hớt tóc", ["barber-mirror-station", "barber-mirror-station", "waiting-chairs"]), (r"salon|làm tóc|tiệm tóc|gội đầu", ["salon-dryer-hood", "salon-wash-basin", "barber-mirror-station"]),
    (r"nail|làm móng", ["nail-salon-table"]), (r"tailor|thợ may|tiệm may|may đo", ["tailor-cutting-table", "sewing-workstation", "mannequin-outfit"]),
    (r"boutique|shop quần áo|cửa hàng quần áo|clothes shop|thời trang", ["mannequin-outfit", "fitting-room-curtain", "clothes-rack"]), (r"giày|shoe shop", ["shoe-shop-wall"]),
    (r"kính mắt|optician|eyeglass", ["optical-eyeglass-wall"]), (r"siêu thị|supermarket|grocery", ["checkout-belt-scanner", "tap-hoa-shelf", "cooler-wall-glass-doors", "belt-queue-barriers"]),
    (r"cửa hàng tiện lợi|convenience|konbini|mini ?mart", ["cooler-wall-glass-doors", "konbini-shelf-aisle", "checkout-belt-scanner"]),
    (r"điện thoại|phone shop|sửa điện thoại|repair shop|tiệm sửa", ["phone-shop-showcase", "repair-bench-soldering"]), (r"bưu điện|post office", ["post-office-parcel-counter", "belt-queue-barriers"]),
    (r"cầm đồ|pawn", ["pawn-shop-counter"]), (r"tiệm vàng|gold shop|jewel", ["gold-shop-showcase"]), (r"photocopy|tiệm in|print shop|photo copy", ["print-shop-counter"]),
    (r"tạp hóa|tạp hoá", ["tap-hoa-shelf", "cooler-wall-glass-doors"]), (r"nhà thuốc|hiệu thuốc|pharmacy|drugstore", ["pharmacy-cross-shelves"]),
    (r"văn phòng phẩm|nhà sách|bookshop|stationery", ["stationery-shelf", "bookshelf"]), (r"đồ chơi|toy shop|toy store", ["toy-shop-shelf"]),
    (r"cá cảnh|pet shop|thú cưng|aquarium", ["pet-shop-tank-wall"]), (r"điện máy|tv store|electronics", ["tv-store-screen-wall"]), (r"kim khí|hardware|đồ nghề", ["hardware-pegboard-wall"]),
    (r"tiệm bánh|bakery|bánh kem", ["bakery-bread-rack", "cake-decorating-table"]), (r"kem|ice ?cream", ["ice-cream-scoop-case"]), (r"sinh tố|juice bar|nước ép", ["juice-bar-counter"]),
    (r"quán phở|nhà hàng|restaurant|quán ăn|bếp nhà hàng", ["noodle-kitchen-pass", "chalk-menu-board"]), (r"giặt|laundr", ["laundromat-washer-row"]), (r"studio ảnh|chụp ảnh|photo studio", ["photo-studio-backdrop"]),
    (r"ngân hàng|bank", ["belt-queue-barriers"]),
    (r"gym|phòng tập|fitness", ["spin-exercise-bike", "speed-bag-platform", "yoga-mat-blocks"]), (r"yoga", ["yoga-mat-blocks"]), (r"boxing|quyền anh", ["speed-bag-platform"]),
    (r"arcade|game center|khu trò chơi|trò chơi điện tử", ["pinball-machine", "air-hockey-table", "dance-arcade-machine", "arcade-basketball-hoops", "whack-a-mole-game", "foosball-table"]),
    (r"bi lắc|foosball", ["foosball-table"]), (r"rạp chiếu phim|cinema|movie theat|rạp phim", ["cinema-seat-row", "popcorn-cart", "movie-poster-standee", "ticket-touch-kiosk"]),
    (r"phòng chiếu|projector|projection", ["film-projector-reels"]), (r"ban nhạc|band room|phòng thu|rehearsal|sân khấu", ["guitar-amp-mic-corner"]), (r"club|vũ trường|bar|dj", ["dj-turntable-booth"]),
    (r"khu vui chơi trẻ em|nhà bóng|ball pit|kids? play", ["kids-ball-pit"]), (r"bumper|xe điện đụng", ["bumper-car"]), (r"board game|cờ cá ngựa", ["board-game-table"]),
    (r"tầng hầm|basement", ["basement-stairs-bulb", "basement-furnace"]), (r"gác mái|attic", ["attic-ladder-hatch"]), (r"tủ quần áo|closet", ["creaky-closet-door"]),
    (r"old american|living room in america|phòng khách kiểu mỹ|tv cũ", ["rabbit-ears-tv"]),
    (r"washitsu|phòng kiểu nhật|nhà nhật|tatami|japanese (?:room|house|home)", ["floor-futon-bed", "fusuma-sliding-doors", "tokonoma-alcove", "butsudan-altar"]),
    (r"izakaya|quán nhậu nhật", ["izakaya-lantern-counter"]), (r"ramen", ["ramen-ticket-machine", "izakaya-lantern-counter"]), (r"japanese office|công ty nhật", ["office-desk-island"]),
    (r"train|tàu điện|toa tàu", ["train-handrail-straps"]),
    (r"korean (?:home|house|apartment)|nhà hàn|căn hộ hàn", ["banchan-floor-table", "kimchi-fridge", "apartment-shoe-cabinet"]), (r"thịt nướng hàn|samgyeopsal|korean bbq|soju", ["samgyeopsal-soju-table"]),
    (r"pc ?bang|quán net|phòng net|internet café|tiệm net", ["pc-bang-row"]),
    # 2026-12-13 batch 20 (haunted house / wizard room)
    (r"haunted|ma ám|nhà hoang|abandoned|bỏ hoang|creepy|rùng rợn", ["haunted-rocking-chair", "cobweb-corner", "haunted-broken-window", "haunted-portrait", "creaky-armoire", "melted-candle-cluster"]),
    (r"wizard|witch|phù thủy|pháp sư|magic|phép thuật", ["floating-spellbook", "wizard-staff-stand", "armillary-sphere", "magic-hourglass"]),
    (r"séance|seance|gọi hồn|cầu cơ", ["spirit-board-table", "melted-candle-cluster"]), (r"doll|búp bê|music box|hộp nhạc", ["haunted-dollhouse", "haunted-music-box"]),
    # 2026-12-13 batches 17–19 (palace / scholar / court / festival rooms / airport)
    (r"airport|terminal|sân bay|check-?in", ["checkin-counter", "security-arch", "departure-board", "waiting-chairs"]),
    (r"throne|palace|cung điện|điện|triều đình", ["dragon-bed-dais", "carved-dragon-screen", "lacquer-treasure-chest", "palace-lantern-stands", "honour-parasols"]),
    (r"court|công đường|tribunal|xử án", ["tribunal-desk", "halberd-rack-banners", "prisoner-cage-cart"]),
    (r"scholar|thư sinh|học trò|thầy đồ|exam|thi cử|trường thi", ["brush-inkstone-table", "scroll-urn", "oil-lamp-tall-stand", "exam-tent-cot"]),
    (r"herbal|thuốc bắc|thầy lang|lang y", ["herb-drawer-chest", "oil-lamp-tall-stand"]), (r"fortune|thầy bói|xem bói", ["fortune-teller-mat"]),
    (r"tết|new year|năm mới", ["peach-branch-vase", "tet-couplets", "banh-chung-stack", "tet-candy-tray", "lucky-money-tree"]),
    (r"birthday|sinh nhật|party|bữa tiệc", ["birthday-cake", "balloon-bunch", "party-bunting", "confetti-cannon"]),
    (r"wedding|đám cưới", ["double-happiness-backdrop", "wedding-cake-tower", "champagne-tower", "wedding-gift-trays"]),
    (r"christmas|giáng sinh|noel", ["christmas-wreath", "nativity-scene", "balloon-bunch"]), (r"mid-?autumn|trung thu", ["mid-autumn-feast-tray", "lantern-carousel"]),
    (r"funeral|đám tang|tang lễ|memorial", ["memorial-table", "funeral-wreath"]), (r"graduation|tốt nghiệp", ["grad-photo-wall", "balloon-bunch"]),
    # 2026-12-13 batches 13–16 (home interiors / school / office / hospital)
    (r"living room|phòng khách", ["carved-wood-sofa", "salon-tea-table", "crt-tv-cabinet", "pendulum-wall-clock", "tear-off-day-calendar"]),
    (r"modern (?:apartment|flat|living)|apartment|chung cư|căn hộ", ["cushion-sofa", "glass-coffee-table", "plant-bookshelf", "sliding-balcony-door", "wall-art-trio"]),
    (r"kitchen|bếp", ["sink-dish-rack", "magnet-fridge", "kitchen-wall-cupboards", "electric-rice-cooker", "mini-gas-stove-pot"]),
    (r"bathroom|phòng tắm|nhà tắm", ["shower-stall", "front-load-washer"]), (r"bedroom|phòng ngủ", ["bedside-lamp-table", "carved-wardrobe", "wall-fan", "toy-chest"]),
    (r"study|desk|bàn học|góc học tập", ["study-desk-lamp", "plant-bookshelf", "certificate-wall"]), (r"baby|em bé|nôi", ["baby-spring-cradle", "toy-chest"]),
    (r"altar|bàn thờ|ancestor|tổ tiên", ["hanging-altar-shelf", "ancestor-portraits", "tea-glass-cabinet"]),
    (r"classroom|lớp học|phòng học", ["school-blackboard", "school-desk", "flip-chart", "fire-extinguisher"]),
    (r"office|văn phòng|công ty", ["standing-desk", "desk-printer", "conference-tv-stand", "snake-plant-pot", "water-cooler"]),
    (r"hospital|clinic|bệnh viện|phòng khám", ["medical-cart", "waiting-chairs", "eye-chart", "queue-ticket-machine", "hand-sanitizer-stand"]),
    (r"airport|terminal|ticket counter|check-in|sân bay", ["counter", "bench", "wall-clock", "potted-plant"]),
    (r"mine tunnel|coal mine|mine shaft|hầm mỏ|lò than", ["mine-props", "mine-cart", "mine-props"]),
    (r"sewer|tunnel|crypt|cống ngầm|đường hầm", ["rocks", "barrel"]),
    (r"greek|athena|zeus|apollo|roman|olymp|hy lạp", ["pillar", "pillar", "statue", "altar"]),
    (r"tea room|tea house|teahouse|phòng trà|quán trà", ["wall-shelf", "bonsai", "wall-scroll", "folding-screen"]),
    (r"infirmary|sickroom|ward|trạm xá", ["window", "iv-stand", "wall-clock"]),
    (r"grocery|minimart|convenience store|tạp hóa|tạp hoá", ["convenience-shelf", "drinks-fridge", "convenience-shelf"]), (r"pharmacy|drugstore|nhà thuốc|hiệu thuốc", ["pharmacy-counter"]),
    (r"candy shop|sweet shop|tiệm kẹo", ["candy-counter", "convenience-shelf"]), (r"diner|cafeteria", ["diner-booth", "jukebox", "wall-picture"]),
    (r"bathroom|phòng tắm", ["shower", "hand-basin", "bathtub"]), (r"nursery|baby room|phòng em bé", ["baby-crib", "playpen", "wall-picture"]),
    (r"coffee ?house|alehouse|tavern|inn\b|quán rượu", ["tavern-table", "fireplace", "keg-rack", "wall-picture"]),
    (r"royal society|gresham|meeting room|society room|academy", ["library-table", "telescope", "bookcase2", "wall-picture"]),
    (r"\bmint\b|coin press|coining|xưởng đúc tiền", ["forge", "anvil", "crates", "wall-torch"]),
    (r"lecture hall|lecture room|giảng đường", ["church-pew", "window", "church-pew"]),
    (r"belfry|bell ?tower|bells|tháp chuông", ["church-bell", "stained-glass-window", "wall-torch"]),
    (r"court ?room|courthouse|tòa án|phiên tòa", ["judge-bench", "witness-stand", "wall-clock"]), (r"church|cathedral|chapel|nhà thờ", ["church-altar", "church-pew", "wall-scroll"]),
    (r"library|thư viện", ["bookshelf", "bookshelf", "reading-desk"]), (r"museum|gallery|bảo tàng|triển lãm", ["gallery-paintings", "museum-pedestal", "velvet-rope"]),
    (r"barber|tiệm cắt tóc", ["standing-mirror", "wall-shelf"]), (r"tailor|may đo", ["tailor-stand", "sewing-machine"]),
    (r"wine|rượu|tavern|inn|quán", ["water-jar", "water-jar", "wall-shelf", "crates"]),
    (r"throne hall|throne room|palace hall|royal hall|điện|cung điện", ["red-pillar", "red-pillar", "banner", "banner"]),
    (r"pagoda|buddhist|chùa", ["buddha-statue", "lotus-lamp", "red-pillar"]), (r"armou?ry|weapons?|kho vũ khí", ["weapon-rack", "knight-armor", "weapon-rack"]),
    (r"prison|cell|dungeon|jail|ngục", ["prison-bars", "prison-cot"]), (r"japanese|tatami|shoji|nhật", ["shoji-wall", "stone-lantern"]),
    (r"classroom|lớp học", ["blackboard", "classroom-desks", "wall-clock"]), (r"hospital|ward|clinic|bệnh viện|phòng khám", ["medicine-cabinet", "hospital-screen", "window"]),
    (r"office|công ty|văn phòng", ["office-cubicle", "filing-cabinet", "wall-clock", "water-cooler"]), (r"fortune|crystal ball|thầy bói", ["crystal-ball", "wall-shelf", "hanging-lamp"]),
    (r"forge|smithy|blacksmith|lò rèn", ["forge", "anvil", "weapon-rack"]), (r"workshop|carpent|xưởng", ["workbench", "wall-shelf", "window"]),
    (r"laboratory|lab|phòng thí nghiệm", ["laboratory-bench", "medicine-cabinet"]), (r"bakery|oven|lò bánh", ["kiln", "wall-shelf"]),
    (r"gym|boxing", ["boxing-bag", "gym-weights"]), (r"church|chapel", ["red-pillar", "wall-scroll"]),
    (r"cave|cavern|hang", ["boulder", "rocks", "rocks"]),
    (r"study|library|thư phòng|bookshel", ["bookshelf", "window", "desk"]), (r"bedroom|phòng ngủ", ["wardrobe", "window", "wall-picture"]),
    (r"kitchen|bếp", ["kitchen-counter", "wall-shelf", "window"]), (r"classroom|school|lớp", ["blackboard", "window", "wall-clock"]),
    (r"hospital|clinic|infirmary|bệnh viện", ["window", "iv-stand", "wall-clock"]), (r"office|văn phòng", ["filing-cabinet", "window", "wall-clock", "water-cooler"]),
    (r"shop|store|tiệm|cửa hàng", ["shelf", "shelf", "wall-shelf"]), (r"wine|rượu|jar|chum", ["water-jar", "water-jar", "shelf"]),
    (r"throne|palace|royal|cung|triều", ["pillar", "pillar", "wall-scroll", "wall-scroll"]), (r"temple|đền|chùa|altar|thờ", ["ancestral-altar", "wall-scroll", "pillar"]),
    (r"prison|cell|ngục|tù", ["window"]), (r"dining|ăn", ["wall-picture", "window", "hanging-lamp"]), (r"workshop|xưởng|forge", ["shelf", "window", "crates"]),
    (r"fortune|curtain|herb", ["wall-shelf", "window", "hanging-lamp"]), (r"oil lamp|kerosene lamp|đèn dầu|candle|nến", ["oil-lamp", "wall-scroll"]), (r"vietnamese home|nhà|house", ["ancestral-altar", "window", "wall-calendar"]),
]
GROUNDS = [(r"snow|tuyết", "#EEF2F4"), (r"sand|beach|shore|desert|dunes?|cát", "#E6CE94"), (r"airport|runway|tarmac|airfield|sân bay|cobbles?|cobblestones?|paved|pavement|paving|stone (?:floor|tiles?|pavement|paving|courtyard)|stone-paved|tiled courtyard|square|street|alley|hẻm|ngõ|sidewalk|vỉa hè|courtyard|sân gạch", "#C4B8A2"),
           (r"dirt|road|earth|đất|path", "#BCA47A"), (r"rice|paddy|field|meadow|grass|garden|cỏ", "#93B56A")]
FAR = [(r"rice terraces?|terraced (?:rice )?fields?|ruộng bậc thang|highland|sapa|tây bắc", "terraces"), (r"tea hills?|tea plantation|đồi chè|chè", "tea"),
       (r"vietnamese village|lũy tre|làng quê|làng", "bamboo"), (r"sea|ocean|beach|shore|island|fjord|harbou?r|port|river|canal|mekong|kênh|sông|biển", "sea"), (r"desert|dunes?|sahara|egypt|egyptian", "dunes"), (r"mountains?|cliffs?|núi", "mountains"),
       (r"forest|woods|jungle|rừng", "forest"), (r"modern city|skyscrapers?|downtown|city|thành phố", "city"),
       (r"town|street|square|market|bazaar|alley|hẻm|ngõ|phố|chợ|old town", "town"), (r"hills?|đồi|countryside|village|làng", "hills")]
WALLS = [(r"cave|cavern|hang", ("#7A726A", "#5E5850", "rock")), (r"sewer|tunnel|crypt|cống", ("#6E7268", "#4E5248", "stone")), (r"mine|mining|hầm mỏ|lò than", ("#5E5650", "#3E3832", "rock")), (r"prison|cell|ngục|dungeon", ("#8E8A80", "#6E6A62", "stone")),
         (r"stone|castle|church", ("#C4BCAC", "#9C968C", "stone")), (r"palace|throne|royal|cung", ("#B5603F", "#8E6A4A", "plain")),
         (r"brick", ("#C98A64", "#9C7A5A", "bricks")), (r"japanese|shoji|paper", ("#EDE4CC", "#B89A6A", "paper")),
         (r"wood|cottage|hut|cabin|tranh|gỗ|village|nhà", ("#D8B88A", "#9A7048", "planks")), (r"hospital|clinic|office|classroom", ("#E2E8E4", "#B9B3A8", "plain"))]
NIGHT = re.compile(r"\b(solar eclipse|eclipse|nhật thực|black hole|hố đen|meteor shower|shooting stars?|comet|crescent moon|sao băng|sao chổi|trăng khuyết|trăng lưỡi liềm|night|nighttime|midnight|moon|moonlit|moonlight|starry|starlit|after dark|late[- ]night|nightfall|candlelight|candlelit|"
                   r"oil lamp|flickering streetlamp|streetlamp|lantern|flashlight|darkness|pitch[- ]dark|pitch black|dark room|deep shadows|"
                   r"đêm|ban đêm|đêm khuya|nửa đêm|khuya|ánh trăng|trăng|tối om|tối mịt|trời tối)\b", re.I)
DAY = re.compile(r"\b(day|daytime|daylight|morning|noon|midday|afternoon|sunny|sunlight|sunlit|bright sun|dawn|sunrise|"
                 r"ban ngày|buổi sáng|buổi trưa|buổi chiều|nắng|bình minh)\b", re.I)
DUSK = re.compile(r"\b(dusk|sunset|evening|hoàng hôn|chiều)\b", re.I)


def _has(pat: str, look: str) -> bool:
    """whole words only ("tre" must not match "street")"""
    return re.search(rf"(?<!\w)(?:{pat})(?!\w)", look, re.I) is not None


SIZE = VOCAB.get("prop_size", {})
_SLOTS = [0.16, 0.84, 0.32, 0.68, 0.04, 0.96, 0.5]


def _width(kind: str, d: float) -> float:
    """share of the frame width a backdrop piece takes (VectorBg.tsx: wide-shot scale × (0.95 + 0.6 d); frame ≈ 3380 units)"""
    return SIZE.get(kind, [400, 400])[0] * (0.95 + 0.6 * d) / 3380


def _overlap(a: float, b: float, taken: list[tuple[float, float]]) -> float:
    return sum(max(0.0, min(b, y) - max(a, x)) for x, y in taken)


# ── meaning-based fallback: any look → the pieces whose English descriptions share its rarer words ──────────────
_STOP = set("""a an the of and or in on at to with for from by as into over under near beside behind front back side its it is are
be this that these those some any one two three few many much very more most big small large little old new tall long short round
wooden stone simple plain warm cold light dark soft quiet empty full straight view lower upper part parts ground floor middle centre center
place scene area room someone people sit sitting lie lying stand standing behind hide hiding use used open clear wide narrow deep high
top bottom left right edge corner background foreground symmetrical frontal""".split())
GROUP = VOCAB.get("prop_group", {})
OUTDOOR_GROUPS = {"nature", "town", "rides", "air", "extra15", "extra19", "extra23", "extra25", "extra28", "extra29", "extra32", "extra33", "extra34", "extra35", "extra36"}
_BUILDING = re.compile(r"\b(house|building|tower|gate|temple|church|barn|hut|tent|bridge|tree|field|pond|palm|bamboo|cliff|hill|waterfall|ship|boat|car|truck|bus|train|stall|wall)\b")
_INDOOR_PIECE = re.compile(r"\b(bed|bunk|pillow|mattress|crib|playpen|sofa|couch|bathtub|toilet|shower|wardrobe|closet|cupboard|sink|fridge|oven|bookshelf|bookcase|curtains|blinds|blackboard|whiteboard|locker|stretcher|operating table)\b")


def _words(s: str) -> list[str]:
    return [w[:-1] if len(w) > 4 and w.endswith("s") and not w.endswith("ss") else w
            for w in re.findall(r"[a-z]{3,}", s.lower()) if w not in _STOP]


_DESC = {k: set(_words(v + " " + k.replace("-", " "))) for k, v in VOCAB["props"].items()}
_DF: dict[str, int] = {}
for _ws in _DESC.values():
    for _w in _ws:
        _DF[_w] = _DF.get(_w, 0) + 1


# landmarks of one culture: the meaning-based fallback may only pick them when the look names that culture
_GATED = {"great-wall": r"china|chinese|great wall|trung quốc|vạn lý", "paifang": r"china|chinese|trung quốc", "torii": r"japan|japanese|nhật",
          "stupa": r"tibet|nepal|buddhist|stupa", "pyramid": r"egypt|pyramid", "sphinx": r"egypt|sphinx", "colosseum-arch": r"rome|roman|colosseum",
          "totem-pole": r"totem|native american", "hanok-gate": r"korea|hanok", "communal-house": r"vietnam|làng|đình", "temple-gate": r"pagoda|chùa|temple",
          # worship pieces only where worship is in the look (a 'mõ' in a family dining room is wrong)
          "wooden-fish-bell-stand": r"pagoda|chùa|temple|tụng kinh|sư", "pagoda-buddha-altar": r"pagoda|chùa|temple|buddha|phật",
          "church-pew-rows": r"church|nhà thờ", "church-chancel-stained-glass": r"church|nhà thờ", "church-pipe-organ": r"church|nhà thờ|organ",
          "mosque-mihrab-prayer-rugs": r"mosque|hồi giáo", "museum-sarcophagus-upright": r"museum|bảo tàng|egypt|ai cập|mummy|xác ướp",
          "dinosaur-skeleton-display": r"museum|bảo tàng|dinosaur|khủng long", "jack-o-lantern-pile": r"halloween|pumpkin|bí ngô",
          "butsudan-altar": r"japan|nhật", "fusuma-sliding-doors": r"japan|nhật", "tokonoma-alcove": r"japan|nhật", "floor-futon-bed": r"japan|nhật|futon",
          "jidohanbaiki-pair": r"japan|nhật", "kimchi-fridge": r"korea|hàn", "banchan-floor-table": r"korea|hàn", "samgyeopsal-soju-table": r"korea|hàn"}


def _semantic(look: str, indoor: bool, n: int = 4) -> list[str]:
    """pieces whose description shares the look's rarer words (works for props added later without new keyword rules)"""
    import math
    ws = set(_words(look))
    scored = []
    for k, desc in _DESC.items():
        if k in _GATED and not _has(_GATED[k], look):
            continue
        if indoor and (GROUP.get(k) in OUTDOOR_GROUPS or _BUILDING.search(VOCAB["props"][k].lower())):
            continue
        if not indoor and (GROUP.get(k) == "home" or _INDOOR_PIECE.search(VOCAB["props"][k].lower())):
            continue
        sc = sum(math.log(len(_DESC) / _DF[w]) for w in ws & desc)
        if sc >= 3.0:
            scored.append((sc, k))
    return [k for _, k in sorted(scored, reverse=True)[:n]]


def _pick(table, look, default):
    for pat, v in table:
        if _has(pat, look):
            return v
    return default


def _kinds(table, look, cap):
    seen: list[str] = []
    for pat, ks in table:
        if _has(pat, look):
            seen += [k for k in ks if k in KINDS and k not in seen or ks.count(k) > 1 and seen.count(k) < ks.count(k)]
        if len(seen) >= cap:
            break
    return seen[:cap]


# Pieces that can stand in for each other (same role in a backdrop): a story's village tree may be a banyan, a tamarind or a
# mango tree, so two stories with the same kind of place never get the very same picture.
VARIANTS: dict[str, list[str]] = {
    "big-tree": ["big-tree", "big-tree", "tamarind-tree", "bodhi-tree", "mango-tree", "longan-tree", "flame-tree", "lilac-tree", "kapok-tree"],
    "wooden-house": ["wooden-house", "village-house", "village-house", "straw-hut"],
    "tube-house": ["tube-house", "tube-house", "town-house", "colonial-house"],
    "timber-house": ["timber-house", "euro-house", "cottage"],
    "bush": ["bush", "flowering-bush", "fern", "spiky-plant"],
    "reeds": ["reeds", "tall-grass"],
    "banyan-tree": ["banyan-tree", "bodhi-tree"],
    "shrub": ["shrub", "flowering-bush", "bush", "hedge", "fern"],
    "pine-tree": ["pine-tree", "pine-tree", "vn-pine", "cypress-tree"],
    "coconut-tree": ["coconut-tree", "palm-tree", "areca-palm"],
    "palm-tree": ["palm-tree", "coconut-tree"],
    "orange-tree": ["orange-tree", "mango-tree", "apple-tree"],
    "haystack": ["haystack", "hay-bales", "rice-granary"],
    "rocks": ["rocks", "boulder"],
    "stone-house": ["stone-house", "timber-house", "brick-building", "euro-house", "cottage"],
    "wall-picture": ["wall-picture", "wall-map", "window-curtains"],
    "potted-plant": ["potted-plant", "bonsai", "vase"],
    "shelf": ["shelf", "bookcase2", "wall-shelf"],
    "flower-bed": ["flower-bed", "flower-bed", "sunflowers", "flowering-bush", "wildflowers"],
    "fence": ["fence", "wooden-fence", "bamboo-fence", "picket-fence"],
}


def _vary_kind(k: str, rnd: random.Random, look: str = "") -> str:
    if look and any(w in look.lower() for w in k.split("-") if len(w) > 3 and w not in ("tree", "house", "wall", "bush")):
        return k  # the look names this very thing (a banyan, a haystack): keep it
    opts = [o for o in VARIANTS.get(k, [k]) if o in KINDS]
    return rnd.choice(opts) if opts and rnd.random() < 0.55 else k


def _jit(hex_: str, rnd: random.Random, amt: float = 0.06) -> str:
    """a nearby colour: same hue family, a touch lighter / darker / warmer, so palettes differ between stories"""
    h = hex_.lstrip("#")
    if len(h) != 6:
        return hex_
    f = 1 + rnd.uniform(-amt, amt)
    warm = rnd.uniform(-amt, amt) * 40
    r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    r, g, b = r * f + warm, g * f, b * f - warm
    return "#" + "".join(f"{max(0, min(255, round(v))):02X}" for v in (r, g, b))


def _resolve_night(look: str, light: str = "", kind: str = "", default_night: bool | None = None) -> bool:
    """Determine day vs night from explicit light -> look -> beat/story defaults (ghost stories default to night unless daytime)."""
    if light:
        if DAY.search(light) and not NIGHT.search(light):
            return False
        if NIGHT.search(light):
            return True
    if look:
        if DAY.search(look) and not NIGHT.search(look):
            return False
        if NIGHT.search(look):
            return True
    if default_night is not None:
        return bool(default_night)
    return kind == "ghost"


def _compose(look: str, seed: int | str = 0, *, night: bool | None = None) -> dict:
    """A place look (English or Vietnamese) → BgSet for VectorBg.tsx."""
    # "NO walls, NO ground, no people" lists what must NOT be there: drop those phrases before reading keywords
    look = re.sub(r"\b(?:no|without|không có)\s+[\w-]+(?:\s+[\w-]+)?", " ", look or "", flags=re.I)
    sd = int(hashlib.md5(str(seed).encode()).hexdigest()[:8], 16) if not isinstance(seed, int) else seed
    rnd = random.Random(sd)
    night = bool(NIGHT.search(look)) if night is None else bool(night)
    # "a cave mouth in the distance" / "the mouth of a cave on a hillside" are outdoors; so are yards, squares, streets
    # whichever comes first in the look decides: "an old crystal shop at the top of a steep street" is a shop (indoors);
    # a prison / palace YARD is outdoors
    out_m = re.search(r"\b(courtyard|yard|garden|square|street|path|hillside|road|mouth of|cave mouth|entrance|in the distance|ledge|mountain|cliff|"
                      r"hill|field|forest|woods|beach|shore|island|river|lake|sea|ocean|desert|meadow|village)\b", look, re.I)
    # inside a spaceship / space station (batch 37): hull walls, a metal floor, the bridge or the engine room by the look
    if _has(SPACE_SHIP, look) and not _has(r"landed|outside the|ngoài tàu|bên ngoài", look):
        ks = (["spaceship-control-console", "spaceship-porthole", "scifi-captain-chair", "hologram-table"] if _has(r"bridge|cockpit|buồng lái|chỉ huy|điều khiển", look)
              else ["reactor-core", "spaceship-wall-panel", "airlock-door", "spaceship-porthole"] if _has(r"engine|reactor|động cơ|phòng máy|năng lượng", look)
              else ["cryo-sleep-pod", "cryo-sleep-pod", "spaceship-porthole", "spaceship-wall-panel"] if _has(r"cryo|hypersleep|ngủ đông|đông lạnh", look)
              else ["spaceship-porthole", "airlock-door", "spaceship-control-console", "teleporter-pad"] if _has(r"teleport|dịch chuyển", look)
              else ["spaceship-porthole", "spaceship-wall-panel", "airlock-door", "hologram-table"])
        ks = [k for k in ks if k in KINDS]
        slots = [0.1, 0.9, 0.28, 0.72]
        return {"mode": "in", "seed": sd % 1000, "wall": _jit("#C9D1DA", rnd, 0.04), "floor": _jit("#5A6470", rnd, 0.05), "wallKind": "plain", "night": night,
                "pieces": [{"kind": k, "x": round(slots[i] + rnd.uniform(-0.02, 0.02), 3), "d": 0} for i, k in enumerate(ks[:4])], "style": "modern", "rug": "#2B3442", "trim": "#3A4452", "space": True}
    # inside an airliner: a cabin seen side-on, or the flight deck (drawn by studio Aircraft.tsx)
    if _has(r"cockpit|flight deck|buồng lái", look):
        return {"mode": "in", "seed": sd % 1000, "style": "cockpit", "night": night, "pieces": []}
    if _has(r"(?:airliner|aircraft|airplane|aeroplane|plane|jet|passenger) cabin|cabin of an? (?:airliner|aircraft|airplane|plane|jet)|inside an? (?:airliner|airplane|plane|jet)|khoang máy bay", look):
        return {"mode": "in", "seed": sd % 1000, "style": "cabin", "night": night, "pieces": []}
    in_m = INDOOR.search(look)
    if _has(r"(?:prison|jail|palace|temple|school|citadel) (?:yard|courtyard|grounds)|cave (?:entrance|mouth)|inside an? [\w ]{0,30}(?:courtyard|yard|garden|square)", look):
        in_m = None
    elif in_m is None and INDOOR_FURN.search(look) and _has(r"house|home|cottage|hut|cabin|villa|nhà|quán|tiệm", look) and not OUTDOOR_HOME.search(look):
        in_m = INDOOR_FURN.search(look)
    if in_m and (not out_m or in_m.start() < out_m.start()):
        wall, floor, kind = _pick(WALLS, look, ("#E6D4AE", "#A9784A", "plain"))
        ks = _kinds(IN_PIECES, look, 4)
        ks += [k for k in _semantic(look, True) if k not in ks][: max(0, 3 - len(ks))]
        ks = [_vary_kind(k, rnd, look) for k in (ks or ["window", "wall-picture", "shelf"])]
        wall, floor = _jit(wall, rnd, 0.05), _jit(floor, rnd, 0.07)
        cave = _has(r"cave|cavern|hang|prison|cell|dungeon|jail|ngục|sewer|tunnel|crypt|cống", look)
        if not cave and "window" not in ks and len(ks) < 4 and "window" in KINDS:
            ks.append("window")
        # dressing that fits the era: palace / temple, modern rooms, or a plain old house
        if _has(r"prison|cell|dungeon|jail|ngục|cave|cavern|hang|sewer|tunnel|crypt|cống", look):
            decor = []
        elif _has(r"palace|throne|royal|temple|pagoda|shrine|cung|điện|đền|chùa", look):
            decor = ["banner", "pillar", "statue", "banner"] if _has(WESTERN, look) else ["wall-scroll", "banner", "lotus-lamp", "wall-scroll"]
        elif _has(r"airport|terminal|newsroom|19[4-9]0s|hospital|clinic|office|classroom|school|apartment|modern|hotel|bệnh viện|văn phòng|lớp", look):
            decor = ["wall-clock", "wall-picture", "wall-calendar", "potted-plant", "window"]
        else:
            decor = ["window", "wall-shelf", "wall-picture", "hanging-lamp", "potted-plant"]
        decor = [k for k in decor if k in KINDS and k not in ks]
        rnd.shuffle(decor)
        while not cave and len(ks) < 5 and decor:
            ks.append(decor.pop())
        # the middle of the wall is behind the cast's heads: only things hung high there
        high = {"wall-picture", "wall-clock", "wall-calendar", "hanging-lamp", "wall-scroll", "banner", "window", "wall-shelf"}
        mid = next((k for k in ks if k in high), None)
        side = list(ks)
        if mid and len(ks) >= 5:
            side.remove(mid)
        side = side[:4]
        slots = [0.1, 0.9, 0.28, 0.72]
        pieces = [{"kind": k, "x": round(slots[i] + rnd.uniform(-0.03, 0.03), 3), "d": 0} for i, k in enumerate(side)]
        door = None
        if not cave and rnd.random() < 0.5 and not _has(r"palace|throne|royal|temple|pagoda|cung|điện|đền|chùa", look) and _has(r"house|home|room|bedroom|kitchen|shop|store|inn|tavern|office|study|hall|nhà|phòng|quán|tiệm", look):
            door = round(0.5 + rnd.uniform(-0.02, 0.02), 3)  # a door in the back wall instead of the hung piece in the middle
        elif mid and len(ks) >= 5:
            pieces.append({"kind": mid, "x": round(0.5 + rnd.uniform(-0.03, 0.03), 3), "d": 0})
        # underground places (mine, cave, sewer): no timber frame, no rug — "rock" walls carry them
        style = ("palace" if _has(r"palace|throne|royal|temple|pagoda|shrine|cung|điện|đền|chùa", look)
                 else "modern" if _has(r"airport|terminal|newsroom|19[4-9]0s|hospital|clinic|infirmary|office|classroom|school|apartment|modern|hotel|lab|laboratory|bệnh viện|văn phòng|lớp|phòng học|chung cư|căn hộ", look)
                 else "old")
        if kind in ("rock", "stone") and _has(r"cave|cavern|mine|tunnel|sewer|crypt|prison|cell|dungeon|hầm|hang|ngục", look):
            style = "bare"
        out = {"mode": "in", "seed": sd % 1000, "wall": wall, "floor": floor, "wallKind": kind, "night": night, "pieces": pieces, "style": style,
               "rug": rnd.choice(["#B8573A", "#3D6B8F", "#7A4E8C", "#4E7A4A", "#A8842A"])}
        if door is not None:
            out["door"] = door
        return out
    ground = _pick(GROUNDS, look, "#BCA47A" if _has(r"market|bazaar|chợ|camp", look) else "#A8B874")
    gkind = ("snow" if ground == "#EEF2F4" else "sand" if ground == "#E6CE94" else "paved" if ground == "#C4B8A2"
             else "dirt" if ground == "#BCA47A" else "grass")
    far = _pick(FAR, look, "") or rnd.choice(["hedge", "hedge", "hills", "forest"])
    ks = _kinds(OUT_PIECES, look, 5)
    # sci-fi pieces (batches 37–38) are never padded with earthly look-alikes picked by meaning (a pagoda under a meteor)
    if not any(GROUP.get(k) in ("extra37", "extra38") for k in ks):
        ks += [k for k in _semantic(look, False) if k not in ks][: max(0, 3 - len(ks))]
    ks = [_vary_kind(k, rnd, look) for k in (ks or ["big-tree", "shrub"])]
    if len(ks) > 2 and rnd.random() < 0.35:  # sometimes the second piece is the hero
        ks[0], ks[1] = ks[1], ks[0]
    ground = _jit(ground, rnd, 0.05)
    big = [k for k in ks if k not in ("rocks", "shrub", "flower-bed", "flowering-bush", "reeds", "stream", "grass-tuft", "lotus-pond", "vegetable-patch", "rice-paddy")]
    small = [k for k in ks if k not in big]
    pieces = []
    taken: list[tuple[float, float]] = []
    for i, k in enumerate(big[:4]):
        # the first piece is the hero of the backdrop (the big palm behind the cast in the reference frame): nearer, bigger
        d = round(rnd.uniform(0.3, 0.5) if i == 0 else rnd.uniform(0.02, 0.25), 2)
        low = "fence" in k or k in ("wall", "control-tower")
        if k in ("bamboo-clump", "jet-airliner", "control-tower") or low:  # a bamboo clump is already as tall as the frame; a fence must not stand behind the cast
            d = min(d, 0.12)
        half = _width(k, d) / 2
        cands = [0.12, 0.88] if low else [0.3, 0.7] if not taken else _SLOTS  # the hero stands behind the cast, off-centre
        x = min(cands, key=lambda c: (_overlap(c - half, c + half, taken), abs(c - 0.5) < 0.15, rnd.random()))
        x = round(min(0.98, max(0.02, x + rnd.uniform(-0.03, 0.03))), 3)
        taken.append((x - half, x + half))
        pieces.append({"kind": k, "x": x, "d": d, "flip": rnd.random() < 0.4})
    for i, k in enumerate(small[:3]):
        pieces.append({"kind": k, "x": round([0.1, 0.9, 0.55][i] + rnd.uniform(-0.05, 0.05), 3), "d": round(rnd.uniform(0.35, 0.6), 2)})
    if _has(r"under ?water|undersea|under the sea|ocean floor|seabed|đáy biển|thủy cung|long cung", look):
        # the sea floor has its own pieces (a "biển" in the look must not dress it as a beach)
        sea = [k for k in (["dragon-king-coral-gate", "mother-of-pearl-throne", "night-shining-pearl-stand"] if _has(r"thủy cung|long cung|long vương|dragon king", look) else [])
               + (["sunken-ship-bow", "sunken-chest-bubbles", "sunken-amphora-jars"] if _has(r"tàu đắm|shipwreck|kho báu|sunken|treasure", look) else [])
               + ["branching-coral-cluster", "giant-kelp-forest", "anemone-clownfish", "swimming-sea-turtle"] if k in KINDS][:5]
        return {"mode": "out", "seed": sd % 1000, "sky": "#3E8AB8", "ground": "#D8C4A0", "groundKind": "sand", "far": "#2E6A98", "farKind": "hills",
                "night": False, "undersea": True, "pieces": [{**p, "kind": k} for p, k in zip(pieces + pieces[:1] * 5, sea)] or pieces}
    invasion = _has(r"alien invasion|invasion|xâm lược|mothership|tàu mẹ", look)
    if _has(APOCALYPSE + r"|alien invasion|xâm lược|war robot|robot hủy diệt|robot huỷ diệt|thiên thạch rơi|meteor strike|impact site", look) and (invasion or not _has(SPACE_ALIEN + "|" + SPACE_MOON, look)):
        # the end of the world (an invasion of Earth included): a smoky orange sky over grey dust, the ruins of a city
        alien = {"glowing-alien-crystals", "alien-mushroom-tree", "ringed-planet", "alien-plant", "landed-starship"}
        pieces = [p for p in pieces if p["kind"] not in alien]
        return {"mode": "out", "seed": sd % 1000, "sky": "#2A2238" if night else _jit("#C8845A", rnd, 0.05), "ground": _jit("#6E6258", rnd, 0.04), "groundKind": "dirt",
                "far": "#4A4440", "farKind": "city", "night": night, "pieces": pieces, "space": True, "ruins": True}
    if _has(r"two suns|twin suns|hai mặt trời", look) and not _has(SPACE_ALIEN, look):
        return {"mode": "out", "seed": sd % 1000, "sky": "#F0B070", "ground": "#D8A060", "groundKind": "sand", "far": "#B8784A", "farKind": "dunes", "night": False, "pieces": pieces, "space": True}
    if _has(r"outer space|deep space|in space|ngoài không gian|giữa vũ trụ|vũ trụ bao la|trong không gian|black hole|hố đen|hệ mặt trời|solar system", look) and not _has(SPACE_MOON + "|" + SPACE_ALIEN, look):
        return {"mode": "out", "seed": sd % 1000, "sky": "#0C1228", "ground": "#8A8A90", "groundKind": "dirt", "far": "#4A4A54", "farKind": "hills", "night": True, "pieces": pieces, "space": True}
    if _has(SPACE_ALIEN, look):
        mars = _has(r"mars|martian|sao hỏa|hỏa tinh", look)
        return {"mode": "out", "seed": sd % 1000, "sky": "#E0A070" if mars else _jit("#5A3E8C", rnd, 0.06), "ground": "#C8643A" if mars else _jit("#6E5A9A", rnd, 0.06),
                "groundKind": "sand" if mars else "dirt", "far": "#A8502E" if mars else "#4A3A7A", "farKind": "hills", "night": False, "pieces": pieces, "space": True}
    if _has(SPACE_MOON + r"|outer space|vũ trụ", look):
        return {"mode": "out", "seed": sd % 1000, "sky": "#10172E", "ground": "#B8B8BC", "groundKind": "dirt", "far": "#8A8A90", "farKind": "hills",
                "night": True, "pieces": pieces, "space": True}
    if _has(FUTURE_CITY, look):
        return {"mode": "out", "seed": sd % 1000, "sky": "#2A2350" if night else "#9FC8E8", "ground": "#8E99A6", "groundKind": "paved", "far": "#C9D1DA", "farKind": "city",
                "night": night, "pieces": pieces, "space": True}
    sky = "#253159" if night else "#E8B88E" if DUSK.search(look) else _pick([(r"storm|cloud|grey|gloomy", "#A8B4BC")], look, "#A9D3E6")
    farc = {"sea": "#6FAFCF", "dunes": "#E2C285", "mountains": "#8FA0A8", "forest": "#5E8A4A", "city": "#C9C0AE", "hills": "#8CAF6A"}.get(far, "#7FA45A")
    farc = {"town": "#E2D6C0", "terraces": "#A8CC78", "tea": "#7FB060", "bamboo": "#7FA858"}.get(far, farc)
    cloudy = _has(r"storm|stormy|rain|rainy|overcast|cloudy|grey sky|gloomy|mưa|âm u|bão", look)
    open_sea = _has(r"open sea|open ocean|ocean storm|raging (?:sea|ocean)|stormy (?:sea|ocean)|middle of the (?:sea|ocean)|biển khơi|giữa biển", look) and not _has(r"shore|beach|island|coast|harbou?r|dock|bãi", look)
    if open_sea:
        return {"mode": "out", "seed": sd % 1000, "sky": _jit("#5A6A78" if cloudy else sky, rnd, 0.04), "ground": _jit("#3E7A98", rnd), "groundKind": "water",
                "far": "#2E5A78", "farKind": "none", "night": night, "cloudy": cloudy, "pieces": []}
    if _has(r"aerial|high[- ]altitude|above the clouds|sky above|trên mây", look) and not pieces_on_ground(look):
        return {"mode": "sky", "seed": sd % 1000, "sky": _jit("#8FC4E8", rnd), "ground": "#F7F4EC", "far": "#6FAFCF", "farKind": "sea" if _has(r"ocean|sea|biển", look) else "none",
                "night": night, "pieces": []}
    return {"mode": "out", "seed": sd % 1000, "sky": _jit(sky, rnd, 0.04), "ground": ground, "groundKind": gkind, "far": _jit(farc, rnd), "farKind": far,
            "night": night, "cloudy": cloudy, "pieces": pieces}


WESTERN = r"cobblestones?|cobbled|gas ?lamps?|gaslit|workhouse|cathedral|abbey|parish|chimney sweep|greek|roman|athen|olymp|zeus|athena|medusa|perseus|europe|european|french|paris|france|english|england|london|spanish|andalus|andalusian|medieval|castle|knight|viking|norse|victorian|church|cathedral|american|seriphos|aegean"
MIDEAST = r"arab|moroccan|tangier|egypt|egyptian|desert|sahara|persian|bazaar|oasis"
ANCIENT = r"ancient|olden|medieval|legend|legendary|kingdom|citadel|imperial|dynasty|feudal|cổ|xưa|vua|thành"
TO_WESTERN = {"ancestral-altar": "altar", "wall-scroll": "banner", "lotus-lamp": "statue", "red-pillar": "pillar", "paper-lanterns": "lamp-post-old",
              "bonsai": "potted-plant", "tube-house": "stone-house", "wooden-house": "timber-house", "communal-house": "church", "temple-gate": "stone-arch",
              "bamboo-clump": "big-tree", "straw-hut": "log-cabin", "kumquat-tree": "orange-tree", "rice-granary": "hay-bales", "dragon-pillar": "pillar",
              "bronze-urn": "fountain", "incense-burner": "fountain", "shrine": "statue2", "coconut-tree": "big-tree", "areca-palm": "big-tree", "olympus-cloud": "big-tree",
              "tamarind-tree": "big-tree", "bodhi-tree": "big-tree", "mango-tree": "orange-tree", "kapok-tree": "big-tree",
              "palm-tree": "poplar-tree", "monkey-bridge": "stone-bridge", "fishing-boat": "rowboat", "stilt-house": "log-cabin", "pagoda": "church",
              "village-house": "cottage", "town-house": "euro-house", "flame-tree": "big-tree", "lilac-tree": "big-tree", "longan-tree": "apple-tree",
              "banana-tree": "big-tree", "bamboo-fence": "wooden-fence", "vn-pine": "pine-tree"}
TO_MIDEAST = {"ancestral-altar": "altar", "wall-scroll": "brass-lanterns", "bamboo-clump": "palm-tree", "tube-house": "arab-house", "wooden-house": "arab-house",
              "paper-lanterns": "brass-lanterns", "bonsai": "potted-plant", "mango-tree": "palm-tree", "village-house": "arab-house", "town-house": "arab-house",
              "flame-tree": "palm-tree", "lilac-tree": "palm-tree", "longan-tree": "palm-tree"}
HISTORIC = r"1[6-8][0-9]0s|19[01]0s|1[6-9]th century|seventeenth|eighteenth|nineteenth|victorian|thế kỷ (?:17|18|19)"
TO_HISTORIC = {"kitchen-counter": "fireplace", "gas-stove-table": "fireplace", "electric-pole": "lamp-post-old", "noodle-pot-street": "barrel", "tube-house": "stone-house",
               "lamp-post": "lamp-post-old", "traffic-light": "lamp-post-old", "apartment-block": "brick-building", "skyscraper": "clock-tower", "washing-machine": "bath-bucket",
               "tv": "radio", "television": "radio", "water-cooler": "barrel", "office-cubicle": "desk", "computer": "desk", "bus-stop": "park-bench", "taxi": "horse-carriage",
               "car": "horse-carriage", "bus": "horse-carriage", "fridge": "dish-cupboard", "vending-machine": "barrel", "atm": "barrel", "wall-calendar": "wall-picture"}
TO_ANCIENT = {"tube-house": "wooden-house", "town-house": "village-house", "colonial-house": "village-house", "lamp-post": "paper-lanterns", "electric-pole": "bamboo-clump", "traffic-light": "big-tree",
              "apartment-block": "wooden-house", "skyscraper": "pagoda", "trash-can": "water-jar", "mailbox": "water-jar", "wall-clock": "wall-scroll",
              "wall-calendar": "wall-scroll", "water-cooler": "water-jar"}


RETRO = r"19[4-8]0s|\b19[4-8][0-9]\b"
TO_RETRO = {"office-cubicle": "desk", "computer": "desk", "desk-pc-dual": "desk", "laptop": "desk", "server-rack": "filing-cabinet",
            "atm": "phone-booth", "vending-machine": "water-cooler"}


def _localise(s: dict, look: str) -> dict:
    """Swap pieces that clash with the story's culture or era (no Vietnamese ancestor altar in Athena's temple, no tube houses
    in front of an ancient citadel)."""
    maps = []
    if _has(WESTERN, look):
        maps.append(TO_WESTERN)
    elif _has(MIDEAST, look):
        maps.append(TO_MIDEAST)
    if _has(ANCIENT, look) and not _has(r"modern|today|factory|hospital|office", look):
        maps.append(TO_ANCIENT if not _has(WESTERN, look) else {k: v for k, v in TO_ANCIENT.items() if k not in ("tube-house", "lamp-post")} | {"tube-house": "stone-house", "lamp-post": "lamp-post-old"})
    if _has(HISTORIC, look):
        maps.append(TO_HISTORIC)
    elif _has(RETRO, look):
        maps.append(TO_RETRO)
    if _has(WESTERN, look):
        maps.append(TO_WESTERN)  # once more, last: the era maps must not bring a Vietnamese scroll back into Paris
    for m in maps:
        for p in s.get("pieces", []):
            if p["kind"] in m and m[p["kind"]] in KINDS:
                p["kind"] = m[p["kind"]]
    return s


# ── richer outdoor backdrops (2026-12-06): paths, far tree lines / villages of generated pieces, small dressing ──────
STREET = r"street|phố|alley|hẻm|ngõ|town|city|square|downtown|market|chợ|bazaar|road|đường phố|sidewalk|vỉa hè"
COUNTRY = r"village|làng|countryside|quê|country road|dirt road|path|lane|trail|farm|field|đồng|ruộng|garden|vườn|park|công viên|forest|woods|rừng|meadow|hill|đồi|riverbank|bờ sông|yard|sân"
TROPIC = r"beach|island|coast|shore|mekong|miền tây|southern|nam bộ|tropical|biển|đảo|bãi"
JAPAN = r"japan|japanese|kyoto|torii|nhật"
DRESS_GRASS = ["bush", "flowering-bush", "tall-grass", "rocks", "wildflowers", "fern", "flower-bed", "bush", "grass-tuft", "spiky-plant"]
DRESS_DRY = ["rocks", "grass-tuft", "tall-grass", "bush", "spiky-plant"]


def _dress(s: dict, look: str, rnd: random.Random, world: str = "") -> dict:
    """Give an outdoor set its own path, far line and small plants; every piece its own variation seed `v`.
    `look` = this place only (path, ground dressing); `world` = the whole story (culture: which trees, which houses)."""
    for p in s.get("pieces", []):
        p.setdefault("v", rnd.randrange(1, 10 ** 6))
    if s.get("mode") != "out" or s.get("groundKind") == "water" or s.get("space"):  # no earthly trees / paths off-world
        return s
    g = s.get("groundKind", "grass")
    culture = f"{look} {world}"
    western, japan, mideast = _has(WESTERN, culture), _has(JAPAN, culture), _has(MIDEAST, culture)
    vn = not western and not japan and not mideast
    ancient = _has(ANCIENT, culture) and not _has(r"modern|today|city|factory", culture)
    tropic = _has(TROPIC, culture)
    # path / road
    if _has(r"airport|runway|tarmac|airfield|sân bay|đường băng", look):
        s["path"], s["pathShape"] = "asphalt", "band"
    elif _has(STREET, look) and not _has(COUNTRY + r"|hills?|country", look):
        s["path"] = ("cobble" if western or ancient else "lane" if vn and ancient else rnd.choice(["asphalt", "asphalt", "lane", "brick"]))
        s["pathShape"] = "band"
    elif _has(r"beach|shore|desert|sand|cát|bãi", look):
        if rnd.random() < 0.5:
            s["path"], s["pathShape"] = "sand", "wind"
    elif _has(r"garden|vườn|park|công viên|temple|chùa|shrine|đền", look) or japan:
        s["path"], s["pathShape"] = rnd.choice(["stepping", "brick", "stepping", "dirt"]), "wind"
    elif _has(r"lake|pond|marsh|swamp|hồ|ao|đầm", look) and rnd.random() < 0.5:
        s["path"], s["pathShape"] = "boardwalk", "wind"
    elif _has(COUNTRY, look) and g in ("grass", "dirt"):
        if rnd.random() < 0.75:
            s["path"], s["pathShape"] = ("lane" if vn and _has(r"village|làng", look) and not ancient and rnd.random() < 0.4 else "dirt"), rnd.choice(["wind", "wind", "fork"])
    elif g in ("grass", "dirt") and rnd.random() < 0.35:
        s["path"], s["pathShape"] = "dirt", "wind"
    if tropic or (vn and not _has(r"winter|snow|mùa đông|tuyết", look)):
        s["tropic"] = True
    # far tree line (and far village houses)
    if s.get("farKind") in ("hills", "hedge", "forest", "bamboo", "town", "terraces", None):
        if tropic and vn:
            trees = ["coconut-tree", "areca-palm", "banana-tree", "big-tree", "coconut-tree"]
        elif vn:
            trees = ["bamboo-clump", "big-tree", "areca-palm", "banana-tree", "longan-tree", "big-tree"]
            if _has(r"tết|spring|xuân|lunar new year", look):
                trees += ["peach-blossom", "apricot-blossom"]
            if _has(r"summer|hè|school|trường", look):
                trees += ["flame-tree", "lilac-tree"]
        elif japan:
            trees = ["vn-pine", "big-tree", "cherry-blossom", "cypress-tree"]
        elif mideast:
            trees = ["palm-tree", "cypress-tree", "palm-tree"]
        elif western:
            trees = ["big-tree", "pine-tree", "poplar-tree", "birch-tree", "cypress-tree", "big-tree"]
            if _has(r"autumn|fall|mùa thu", look):
                trees += ["maple-tree", "maple-tree"]
        else:
            trees = ["big-tree", "tree", "pine-tree", "big-tree"]
        if _has(r"forest|woods|jungle|rừng", look):
            trees += ["pine-tree", "big-tree"] if not _has(TROPIC + r"|jungle|rừng rậm", look) else ["banana-tree", "big-tree", "bamboo-clump"]
        if s.get("farKind") != "town" or rnd.random() < 0.5:
            s["farTrees"] = trees
        if _has(r"village|làng|countryside|quê|hamlet|town|phố", look) and not _has(r"forest|woods|rừng", look):
            s["farHouses"] = (["village-house", "village-house", "straw-hut"] if vn and not _has(r"town|phố", look) else ["tube-house", "colonial-house"] if vn
                              else ["japanese-house"] if japan else ["arab-house"] if mideast else ["cottage", "euro-house", "stone-house"])
    # small dressing near the horizon and at the sides (behind the cast), varied each time
    pool = DRESS_DRY if g in ("sand", "snow", "paved") else DRESS_GRASS
    if s.get("night") or _has(r"forest|woods|rừng|night|đêm|winter|mùa đông", look):  # no garden flower beds in a wild forest or at night
        pool = [k for k in pool if k not in ("flower-bed", "flowering-bush", "wildflowers")]
    taken = [(p["x"] - _width(p["kind"], p.get("d", 0.3)) / 2, p["x"] + _width(p["kind"], p.get("d", 0.3)) / 2) for p in s.get("pieces", [])]
    n = rnd.randint(2, 4) if g != "paved" else rnd.randint(0, 2)
    for _ in range(n):
        k = rnd.choice(pool)
        if k not in KINDS:
            continue
        d = round(rnd.uniform(0.0, 0.2), 2)
        x = round(rnd.choice([rnd.uniform(0.02, 0.22), rnd.uniform(0.78, 0.98), rnd.uniform(0.3, 0.7)]), 3)
        half = _width(k, d) * 0.7 / 2
        if _overlap(x - half, x + half, taken) > half:
            continue
        taken.append((x - half, x + half))
        s["pieces"].append({"kind": k, "x": x, "d": d, "s": round(rnd.uniform(0.55, 0.8), 2), "v": rnd.randrange(1, 10 ** 6), "flip": rnd.random() < 0.5})
    return s


# ── architecture & variety (2026-12-10: "phòng nào cũng vậy, phố nào cũng mấy cái nhà giống hệt, sông nào cũng như nhau") ──
RIVER = r"river|riverbank|riverside|river bank|quay|quayside|embankment|seine|thames|canal|bờ sông|ven sông|sông|bến sông|kênh"
SKIES = [("#7FB6DE", "#CFE6F2"), ("#9CC8E4", "#EAF2EC"), ("#A6C4DA", "#F2DDBE"), ("#B0B6DC", "#F0DCD8"), ("#8EC8CC", "#E6F0DC"),
         ("#6E9ECF", "#BFDDEE"), ("#B8CCE0", "#F4ECD8"), ("#94B8D8", "#E2E4F0")]
WALL_COLS = ["#E9DCC4", "#DCE4D2", "#EAD2C8", "#D6DEE6", "#ECE0B8", "#DED0E2", "#E6E0D6", "#D8E6E2", "#F0D8B8", "#C8D8C0"]
# Vietnamese lime-washed walls come in colour, not only cream (2026-12-18 "không đa dạng cảnh": every room was beige):
# vàng vôi, xanh da trời, xanh ngọc, xanh lá nhạt, hồng đất, plus a couple of the old creams
VN_WALLS = ["#F2D978", "#BFDCEB", "#A9D4C8", "#CFE5B8", "#F0C6B0", "#E8D88A", "#B8D0E8", "#EFE6D2", "#F4E3A0", "#D9E8C0"]
FLOOR_COLS = {"boards": ["#B88A5A", "#A87A4E", "#C49A68", "#8E6A48", "#B08060"], "tiles": ["#C9B8A0", "#B8644A", "#D8D0C0", "#A8B4B8", "#C8A878"],
              "flags": ["#A8A094", "#B4A890", "#9A968E"], "earth": ["#A88A62", "#9A7E58"], "tatami": ["#CFC48A"], "carpet": ["#8E4A4A", "#4E6A7E", "#6E5A80", "#7A7048"]}
DECOR = {
    "west": ["fireplace", "grandfather-clock", "window-curtains", "wall-picture", "standing-mirror", "bookcase2", "wall-shelf-books", "coat-stand",
             "dish-cupboard", "wingback-chair", "wall-map", "hanging-lamp", "window", "potted-plant", "rocking-chair"],
    "cottage": ["fireplace", "spinning-wheel", "dish-cupboard", "window", "wall-shelf", "rocking-chair", "hanging-lamp", "coat-stand"],
    "vault": ["stained-glass-window", "wall-torch", "banner", "statue", "stained-glass-window", "wall-torch"],
    "vn": ["ancestral-altar", "wall-scroll", "wall-calendar", "water-jar", "window", "wall-shelf", "hanging-lamp", "wall-picture"],
    "hut": ["water-jar", "wood-stove", "winnowing-basket", "wall-shelf", "window", "water-jar"],
    "modern": ["wall-tv", "window-blinds", "wall-shelf-books", "potted-plant", "wall-clock", "bookcase2", "wall-picture", "window-curtains"],
}
GENERIC_DECOR = {"window", "wall-shelf", "wall-picture", "hanging-lamp", "potted-plant", "wall-clock", "wall-calendar", "wall-scroll", "banner", "pillar", "statue", "lotus-lamp"}
TOWN_W = ["shop-front", "euro-house", "timber-house", "stone-house", "brick-building", "euro-house", "shop-front", "clock-tower", "colonial-house"]
TOWN_W_SMALL = ["street-vendor-cart", "cafe-table", "market-umbrella", "fountain", "well", "horse-carriage", "park-bench", "flower-bed", "lamp-post-old", "barrel"]
HOUSES_W = {"stone-house", "timber-house", "euro-house", "brick-building", "white-house", "cottage", "shop-front", "colonial-house", "town-house"}
IN_WATER = {"stone-bridge", "bridge", "boat", "rowboat", "barge", "sampan", "fishing-boat", "lantern-boat", "troll-bridge", "japanese-bridge", "dragon-boat",
            "basket-boat", "sailboat", "monkey-bridge"}


def _architecture(s: dict, look: str, world: str, rnd: random.Random) -> dict:
    """Give the set its own architecture: room shell, view into a corner, floor, rug, wallpaper, wall colour, culture-fitting
    wall pieces (indoors); sky colours, a real river, a varied town street (outdoors)."""
    if s.get("space"):  # sci-fi sets (batch 37) carry their own hull / sky / ground colours and pieces
        if s.get("mode") == "in":
            s.setdefault("shell", "plaster")
            s.setdefault("floorKind", "tiles")
        return s
    culture = f"{look} {world}"
    western, japan, mideast = _has(WESTERN, culture), _has(JAPAN, culture), _has(MIDEAST, culture)
    vn = not western and not japan and not mideast
    pieces = s.get("pieces", [])
    if s.get("mode") == "in" and s.get("style") not in ("cabin", "cockpit"):
        if s.get("style") == "palace" and not _has(r"palace|throne|castle|king'?s hall|imperial|temple|pagoda|shrine|cung|điện|đền|chùa", look):
            s["style"] = "old"  # "the Royal Society", "the Royal Mint": a royal name, not a throne hall
            for p in s.get("pieces", []):
                if p["kind"] in ("banner", "pillar", "red-pillar", "statue"):
                    p["kind"] = "window"
        style = s.get("style", "old")
        if style == "bare":
            s["shell"] = "bare"
            return s
        if _has(r"church|cathedral|chapel|abbey|monastery|convent|bell ?tower|belfry|crypt|great hall|castle hall|nhà thờ|tu viện|tháp chuông", look) or (style == "palace" and western):
            shell = "vault"
        elif _has(r"attic|garret|loft|rented room|lodging|boarding ?house|cramped|tiny room|mansard|under the roof|gác|phòng trọ|gác xép", look):
            shell = "garret"
        elif style == "palace":
            shell = "timber"
        elif style == "modern":
            shell = "plaster"
        elif vn and _has(r"hut|thatch|thatched|poor|peasant|cottage|farmhouse|nhà tranh|túp|lều|nghèo|nhà lá", look):
            shell = "hut"
        elif western and _has(r"tavern|inn|coffee ?house|alehouse|cottage|farmhouse|barn|workshop|mint|forge|mill|kitchen|peasant|hut|cabin", look):
            shell = rnd.choice(["timber", "timber", "plaster"])
        elif western or mideast:
            shell = rnd.choice(["plaster", "plaster", "timber"])
        elif japan:
            shell = "timber"
        else:
            shell = rnd.choice(["timber", "timber", "plaster", "hut"] if _has(r"village|làng|quê|countryside|rural", culture) else ["timber", "timber", "plaster"])
        s["shell"] = shell
        if shell == "vault":
            s["wallKind"] = "stone"
            s["wall"] = _jit(rnd.choice(["#C8C0B0", "#BEB6A6", "#D0C4AC", "#B4B0A8"]), rnd, 0.04)
        elif shell == "hut":
            s["wallKind"], s["wall"] = "plain", _jit(rnd.choice(["#D8C08A", "#CDB27A", "#E0C894", "#E8D27A", "#C9D6A8"]), rnd, 0.04)
        elif s.get("wallKind") == "plain" and style != "palace":
            s["wall"] = _jit(rnd.choice(VN_WALLS if vn and shell != "plaster" else WALL_COLS), rnd, 0.04)
        fk = ("flags" if shell == "vault" else "earth" if shell == "hut" else "tatami" if japan and rnd.random() < 0.6
              else rnd.choice(["tiles", "tiles", "boards"]) if style == "modern"
              else rnd.choice(["boards", "tiles"]) if vn
              else rnd.choice(["boards", "boards", "tiles", "carpet", "flags"]) if shell == "plaster" else rnd.choice(["boards", "boards", "flags"]))
        if _has(r"mint|forge|smithy|workshop|foundry|stable|barn|mine|xưởng|lò rèn", look) and fk in ("carpet", "tatami", "tiles"):
            fk = "flags"  # a working floor, never a carpet
        s["floorKind"] = fk
        if style != "palace":
            s["floor"] = _jit(rnd.choice(FLOOR_COLS[fk]), rnd, 0.05)
        s["rugShape"] = ("runner" if style == "palace" else rnd.choice(["none", "runner"]) if shell in ("vault", "hut")
                         else "none" if fk in ("tatami", "carpet") else rnd.choice(["none", "rect", "oval", "runner", "rect", "oval"]))
        if shell == "plaster":
            s["paper"] = rnd.choice(["plain", "stripes", "dots"])
            s["trim"] = _jit(rnd.choice(["#8E6A48", "#6E8A7A", "#B89A78", "#7A5A6A", "#5E6E86", "#C8B8A0", "#9A7A52", "#E8E0D0"]), rnd, 0.05)
        s["lightSide"] = rnd.choice([-1, 1])
        corner = rnd.choice([-1, 1]) if shell not in ("vault",) and style != "palace" and rnd.random() < 0.4 else 0
        s["corner"] = corner
        # wall pieces that fit the culture and the room, not the same five everywhere
        pool = DECOR["vault"] if shell == "vault" else DECOR["hut"] if shell == "hut" else DECOR["modern"] if style == "modern" else \
            (DECOR["cottage"] if _has(r"cottage|farmhouse|peasant|hut|cabin|kitchen", look) else DECOR["west"]) if western or mideast else DECOR["vn"]
        pool = [k for k in pool if k in KINDS]
        rnd.shuffle(pool)
        have = {p["kind"] for p in pieces}
        # pieces only a modern room has (the meaning-based fallback sometimes brings one into an old room)
        modern_only = {"window-blinds", "wall-tv", "airplane-seats", "office-cubicle", "water-cooler", "desk-pc-dual", "server-rack", "vending-machine"}
        if style != "modern":
            pieces = s["pieces"] = [p for p in pieces if p["kind"] not in ("airplane-seats",)]
            for p in pieces:
                if p["kind"] in modern_only:
                    p["kind"] = "window"
        swap = GENERIC_DECOR | ({"altar", "ancestral-altar"} if not _has(r"altar|shrine|chapel|church|temple|thờ|đền|chùa", look) else set())
        for p in pieces:
            if p["kind"] in swap and (rnd.random() < 0.75 or p["kind"] in ("altar", "ancestral-altar")):
                while pool and (pool[-1] in have):
                    pool.pop()
                if pool:
                    have.discard(p["kind"])
                    p["kind"] = pool.pop()
                    have.add(p["kind"])
        if corner:
            s["pieces"] = [p for p in pieces if (p["x"] > 0.2 if corner < 0 else p["x"] < 0.8)]
            if s.get("door") is not None and (s["door"] < 0.25 if corner < 0 else s["door"] > 0.75):
                s.pop("door")
        return s
    if s.get("mode") != "out" or s.get("groundKind") == "water":
        return s
    if s.get("night"):
        s["skyTop"] = _jit("#121A38", rnd, 0.04)
    elif not s.get("cloudy") and not DUSK.search(look) and not _has(r"under ?water|undersea|đáy biển|on the moon|vũ trụ", look):
        top, bot = rnd.choice(SKIES)
        s["skyTop"], s["sky"] = _jit(top, rnd, 0.04), _jit(bot, rnd, 0.03)
    if _has(RIVER, look) and not _has(r"open sea|ocean|beach|harbou?r|port|bãi biển|biển", look):
        s["river"] = True
        s["water"] = _jit(rnd.choice(["#7DB4CE", "#6FA8BC", "#88B8B0", "#7A9EB8"]), rnd, 0.05)
        if s.get("farKind") in ("sea", None, ""):
            s["farKind"] = ("town" if _has(STREET + r"|paris|london|city|thành phố", culture) and rnd.random() < 0.7
                            else rnd.choice(["bamboo", "hills", "forest"] if vn else ["hills", "forest", "hedge"]))
            s["far"] = _jit({"town": "#E2D6C0", "bamboo": "#7FA858", "hills": "#8CAF6A", "forest": "#5E8A4A", "hedge": "#7FA45A"}[s["farKind"]], rnd)
        s.pop("path", None)
        s.pop("pathShape", None)
        keep = []
        for p in pieces:
            if p["kind"] == "stream":
                continue
            if p["kind"] in IN_WATER or p["kind"] == "reeds":
                p["d"] = 0.05 if p["kind"] != "reeds" else 0.22
            elif p.get("d", 0.3) < 0.24:
                p["d"] = round(rnd.uniform(0.24, 0.4), 2)
            keep.append(p)
        s["pieces"] = keep
        pieces = keep
    # a western town street: its own mix of fronts and street furniture, never the stock stone-house / timber-house / lamp row
    if western and not _has(r"garden|orchard|vườn", look) and (_has(STREET + r"|square|plaza|place de|quảng trường", look) or sum(p["kind"] in HOUSES_W for p in pieces) >= 2):
        fronts = [k for k in TOWN_W if k in KINDS]
        rnd.shuffle(fronts)
        small = [k for k in TOWN_W_SMALL if k in KINDS]
        rnd.shuffle(small)
        used: set[str] = set()
        for p in pieces:
            if p["kind"] in HOUSES_W and fronts:
                k = next((f for f in fronts if f not in used), fronts[0])
                used.add(k)
                p["kind"] = k
            elif p["kind"] == "lamp-post-old" and rnd.random() < 0.6 and small:
                p["kind"] = small.pop()
    return s


# 2.5D atmosphere (studio/src/story/Atmos.tsx): time of day and weather read from a place's light (then its look)
TIME_PATTERNS = [
    ("dawn", r"\b(dawn|daybreak|first light|sunrise|break of day)\b|bình minh|rạng đông|tờ mờ sáng|hừng đông"),
    ("sunset", r"\b(sunset|sundown|golden hour|setting sun|evening sun)\b|hoàng hôn|chiều tà|mặt trời lặn|xế chiều"),
    ("dusk", r"\b(dusk|twilight|nightfall|gloaming|evening)\b|chạng vạng|nhá nhem|chập tối|buổi tối"),
    ("night", r"\b(night|midnight|moon|moonlit|starry|after dark)\b|ban đêm|nửa đêm|đêm khuya|trăng"),
    ("noon", r"\b(noon|midday|high sun|blazing sun|scorching)\b|giữa trưa|buổi trưa|trưa nắng|nắng gắt"),
    ("afternoon", r"\b(afternoon|late day)\b|buổi chiều|chiều"),
    ("morning", r"\b(morning|early|fresh light|breakfast)\b|buổi sáng|sáng sớm|ban sáng"),
]
WEATHER_PATTERNS = [
    ("storm", r"\b(storm|stormy|thunder|thunderstorm|rainstorm|lightning|typhoon|tempest|gale)\b|bão|giông|sấm|chớp"),
    ("snow", r"\b(snow|snowy|snowfall|snowstorm|blizzard|frost|wintry)\b|tuyết|băng giá"),
    ("rain", r"\b(rain|rainy|drizzle|downpour|shower|wet)\b|mưa"),
    ("fog", r"\b(fog|foggy|mist|misty|haze|hazy)\b|sương mù|sương|mù mịt"),
    ("wind", r"\b(wind|windy|breezy|gust|blowing)\b|gió"),
    ("cloudy", r"\b(cloudy|overcast|grey sky|gray sky|clouds)\b|nhiều mây|âm u|u ám"),
]


def atmosphere(look: str, light: str = "", night: bool = False, seed: int | str = 0) -> tuple[str, str]:
    """(time, weather) of a place: its light text wins over its look; day scenes without a hint get a varied daytime."""
    def find(pats, *texts):
        for text in texts:
            for name, pat in pats:
                if text and re.search(pat, text, re.I):
                    return name
        return None
    time = find(TIME_PATTERNS, light, look)
    if night and time not in ("night", "dusk"):
        time = "night"
    if not night and time == "night":
        time = "dusk"
    if time is None:
        time = ["morning", "afternoon", "noon", "afternoon", "morning"][int(hashlib.md5(f"time:{seed}".encode()).hexdigest()[:6], 16) % 5]
    weather = find(WEATHER_PATTERNS, light, look) or "clear"
    return time, weather


def compose(look: str, seed: int | str = 0, context: str = "", *, light: str = "", kind: str = "", default_night: bool | None = None) -> dict:
    """A place look (English or Vietnamese) → BgSet for VectorBg.tsx, with pieces matched to its culture and era.
    `context` = the whole story's world (title, source, every place's look): a Greek island stays Greek even when its own
    look never says so."""
    # "mưa sao băng" (a meteor shower) is not rain
    look = re.sub(r"mưa sao băng", "sao băng", look or "", flags=re.I)
    context = re.sub(r"mưa sao băng", "sao băng", context or "", flags=re.I)
    drop = lambda x: re.sub(r"\b(?:no|without)\s+[\w-]+(?:\s+[\w-]+)?", " ", x or "", flags=re.I)  # noqa: E731
    own, clean = drop(look), drop(f"{look or ''} {context}")
    night = _resolve_night(own, drop(light), kind, default_night)
    sd = int(hashlib.md5(f"dress:{seed}".encode()).hexdigest()[:8], 16)
    s = _localise(_dress(_compose(look, seed, night=night), own, random.Random(sd), drop(context)), clean)
    s = _architecture(s, own, drop(context), random.Random(sd ^ 0x5EED))
    s["time"], s["weather"] = atmosphere(own, drop(light), bool(s.get("night")), seed)
    if s["weather"] in ("cloudy", "rain", "storm", "snow", "fog"):
        s["cloudy"] = True
    return s


def pieces_on_ground(look: str) -> bool:
    return _has(r"ground|field|village|street|mountain top|hill|island", look)


def fingerprint(s: dict) -> str:
    """what a viewer would recognise as "the same backdrop": the pieces and the far band (positions / colours aside)"""
    return "|".join([s.get("mode", ""), s.get("farKind", "") or s.get("wallKind", ""), s.get("shell", ""), s.get("floorKind", ""), str(s.get("corner", "")),
                     "river" if s.get("river") else "", ",".join(sorted(p["kind"] for p in s.get("pieces", [])))])


def vary(s: dict, seed: int | str) -> dict:
    """A borrowed backdrop, re-dressed: mirrored or not, pieces nudged, a variant species here and there, colours shifted —
    recognisably the same kind of place, never the identical picture."""
    rnd = random.Random(int(hashlib.md5(str(seed).encode()).hexdigest()[:8], 16))
    out = json.loads(json.dumps(s))
    mirror = True  # always the other way round: the layout must not read as the same picture
    changed = False
    for p in out.get("pieces", []):
        k = _vary_kind(p["kind"], rnd)
        changed |= k != p["kind"]
        p["kind"] = k
        p["v"] = rnd.randrange(1, 10 ** 6)
        x = 1 - p["x"] if mirror else p["x"]
        p["x"] = round(min(0.98, max(0.02, x + rnd.uniform(-0.04, 0.04))), 3)
        if "flip" in p or mirror:
            p["flip"] = (not p.get("flip")) if mirror else p.get("flip", False)
    for k in ("sky", "ground", "far", "wall", "floor", "rug"):
        if isinstance(out.get(k), str):
            out[k] = _jit(out[k], rnd)
    if not changed:  # at least one piece swapped for a relative
        for p in out.get("pieces", []):
            opts = [o for o in VARIANTS.get(p["kind"], []) if o != p["kind"] and o in KINDS]
            if opts:
                p["kind"] = rnd.choice(opts)
                break
    bands = ["hedge", "hills", "forest", "bamboo"]
    if out.get("farKind") in bands:
        out["farKind"] = rnd.choice([b for b in bands if b != out["farKind"]])
    out["seed"] = rnd.randrange(1000)
    if out.get("door") is not None:
        out["door"] = round(1 - out["door"] if mirror else out["door"], 3)
    return out


def place_set(place, look: str, seed: int | str | None = None, library: dict | None = None, context: str = "", *,
              light: str = "", kind: str = "", default_night: bool | None = None) -> dict:
    """The place's backdrop: its own "set" from the script (a dict), a set borrowed from another story of the collection
    ("set": "<story>:<place>", re-dressed by vary()), else composed from its look with a per-story seed."""
    own = getattr(place, "set", None) if place is not None else None
    sd = seed if seed is not None else getattr(place, "id", look)
    if isinstance(own, dict) and own.get("pieces") is not None:
        out = dict(own)
        out["pieces"] = [p for p in own["pieces"] if isinstance(p, dict) and p.get("kind") in KINDS]
        return out
    if isinstance(own, str) and library and own in library:
        return vary(library[own], sd)
    return compose(look, sd, context, light=light, kind=kind, default_night=default_night)
