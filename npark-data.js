/* =========================================================
   MYL · 国家公园板块数据（中国 + 全世界）
   口径：对齐城市页 A 级档案标准；门票/开放状态以官方公示为准，不虚构票价。
   全景：国内芊云全景占位；国外 Google Street View（待接入 Maps Embed API Key）。
   ========================================================= */
window.NPARKS = [

/* ---------------- 中国 · 首批正式设立国家公园 ---------------- */
{
  id: "sanjiangyuan",
  name: "三江源国家公园",
  en: "Sanjiangyuan National Park",
  region: "china",
  country: "中国",
  province: "青海省",
  coords: [95.0, 34.4],
  tags: ["江河源头", "高原湿地", "藏羚羊", "中华水塔"],
  bestSeason: "6–10月",
  days: "3–5天",
  elevation: "平均海拔 4000 米以上",
  overview: "地处青藏高原腹地，是长江、黄河、澜沧江三大水系发源地，被誉为“中华水塔”。园区整合源头湿地、高寒草甸与雪山冰川，是藏羚羊、野牦牛、雪豹等高原旗舰物种的重要栖息地。",
  highlights: ["长江源正源沱沱河", "黄河源扎陵湖·鄂陵湖", "澜沧江源峡谷", "可可西里高寒草原"],
  routes: [
    { level: "轻量半日", title: "玛多黄河源环线", desc: "沿湖观黄河源头湖泊与候鸟，平缓栈道为主。", duration: "半日", difficulty: "低" },
    { level: "深度一日", title: "玉树—杂多源头一线", desc: "穿越高寒草甸，探访澜沧江源峡谷与管护站点。", duration: "一日", difficulty: "中" },
    { level: "多日穿越", title: "源头腹地自驾线", desc: "深入长江源与可可西里边缘，需自驾、补给与许可。", duration: "3–5天", difficulty: "高" }
  ],
  transport: "先抵西宁或玉树，转公路进入园区；高海拔路段需越野车，部分区域需提前办理进入许可。",
  lodging: "园区内住宿与补给点有限，多为管护站与周边县城宾馆；建议提前预订高海拔适应住宿。",
  tips: ["海拔 4000 米以上，注意高反，避免剧烈运动", "昼夜温差大，备防风保暖与防晒", "生态保护严格，不可离开指定道路与栈道", "野生动物保持距离，勿投喂、勿惊扰"],
  links: [
    { label: "国家林业和草原局·国家公园专栏", url: "https://www.forestry.gov.cn/", type: "官方" }
  ],
  panorama: { provider: "qianyun", status: "pending", note: "国内全景素材待上线" }
},
{
  id: "giant-panda",
  name: "大熊猫国家公园",
  en: "Giant Panda National Park",
  region: "china",
  country: "中国",
  province: "四川·陕西·甘肃",
  coords: [103.1, 30.9],
  tags: ["大熊猫", "山地森林", "种群廊道", "大熊猫栖息地"],
  bestSeason: "4–11月",
  days: "2–4天",
  elevation: "海拔 1100–3800 米",
  overview: "跨川陕甘三省，连通彼此隔离的大熊猫局域种群栖息地与生态廊道，保存了全国 70% 以上的野生大熊猫。园区以中山—高山原始森林、竹林沟谷与山地溪流为主要景观。",
  highlights: ["卧龙大熊猫栖息地", "唐家河山地森林", "岷山—邛崃山竹林沟谷", "连通种群的生态廊道"],
  routes: [
    { level: "轻量半日", title: "核心保护区观测线", desc: "沿管护步道观察竹林沟谷与林缘环境，听取物种讲解。", duration: "半日", difficulty: "低" },
    { level: "深度一日", title: "山地森林徒步线", desc: "穿越次生林与原始林，辨识竹类与林下生境。", duration: "一日", difficulty: "中" },
    { level: "多日探秘", title: "三省交界廊道线", desc: "串联川陕甘片区，考察栖息地连通与社区共管。", duration: "3–4天", difficulty: "中高" }
  ],
  transport: "各片区距成都、广元、陇南等城市 2–4 小时车程；片区间公路为主，深山段需结合当地接驳。",
  lodging: "片区周边县城与山门口有度假山庄、民宿；核心区内住宿受严格限制。",
  tips: ["野生大熊猫偶遇概率低，保持安静与距离", "林区潮湿多雨，备防滑鞋与雨具", "遵守保护区游览规则，不进入核心区", "夏季注意山区天气变化"],
  links: [
    { label: "国家林业和草原局·国家公园专栏", url: "https://www.forestry.gov.cn/", type: "官方" }
  ],
  panorama: { provider: "qianyun", status: "pending", note: "国内全景素材待上线" }
},
{
  id: "tiger-leopard",
  name: "东北虎豹国家公园",
  en: "Northeast China Tiger and Leopard National Park",
  region: "china",
  country: "中国",
  province: "黑龙江·吉林",
  coords: [130.6, 43.1],
  tags: ["东北虎", "东北豹", "针阔混交林", "跨境廊道"],
  bestSeason: "5–10月",
  days: "2–3天",
  elevation: "海拔 300–1100 米",
  overview: "位于黑吉两省东部，毗邻俄罗斯远东林区，是东北虎、东北豹的栖息地与繁殖地，通过跨境生态廊道连通野生种群。园区以温带针阔混交林、丘陵河谷与白桦林为典型景观。",
  highlights: ["珲春林区观测带", "绥阳河谷混交林", "跨境生态廊道", "东北虎豹监测样线"],
  routes: [
    { level: "轻量半日", title: "管护站观测线", desc: "沿林缘步道了解虎豹栖息地与监测布设。", duration: "半日", difficulty: "低" },
    { level: "深度一日", title: "混交林徒步线", desc: "穿越白桦与针阔混交林，辨识猎物与生境。", duration: "一日", difficulty: "中" },
    { level: "多日考察", title: "边境林区一线", desc: "沿跨境廊道考察森林恢复与种群迁徙通道。", duration: "2–3天", difficulty: "中高" }
  ],
  transport: "以珲春、绥芬河、东宁等口岸城市为中转，公路接驳进入林区；冬季部分路段封闭。",
  lodging: "周边林区县城与林场有宾馆、民宿；园区内基本无商业住宿。",
  tips: ["虎豹为大型猛兽，严禁单独进入深山", "林区通讯有限，结伴并告知行程", "春秋防火期注意林区规定", "冬季严寒，需防寒装备"],
  links: [
    { label: "国家林业和草原局·国家公园专栏", url: "https://www.forestry.gov.cn/", type: "官方" }
  ],
  panorama: { provider: "qianyun", status: "pending", note: "国内全景素材待上线" }
},
{
  id: "hainan-rainforest",
  name: "海南热带雨林国家公园",
  en: "Hainan Tropical Rainforest National Park",
  region: "china",
  country: "中国",
  province: "海南省",
  coords: [109.7, 18.9],
  tags: ["热带雨林", "海南长臂猿", "五指山", "原生季雨林"],
  bestSeason: "11–次年4月",
  days: "2–3天",
  elevation: "海拔 50–1867 米",
  overview: "位于海南岛中南部山区，整合五指山、鹦哥岭、尖峰岭、霸王岭、吊罗山等保护地，保存了连片的热带雨林与季雨林原生境，是全球唯一种群持续增长的海南长臂猿栖息地。",
  highlights: ["五指山雨林栈道", "霸王岭长臂猿观测带", "尖峰岭热带沟谷", "吊罗山雨林瀑布"],
  routes: [
    { level: "轻量半日", title: "雨林栈道环线", desc: "沿架空栈道穿行雨林层林，看板根、绞杀与附生植物。", duration: "半日", difficulty: "低" },
    { level: "深度一日", title: "沟谷溪流徒步线", desc: "下探热带沟谷与溪流，辨识雨林树种与鸟类。", duration: "一日", difficulty: "中" },
    { level: "多日探秘", title: "五指山主峰线", desc: "攀登山地雨林至观景台，观云雾层叠。", duration: "2–3天", difficulty: "中高" }
  ],
  transport: "海口、三亚乘车转五指山、保亭、乐东等县城，再接驳各片区；山区公路弯多。",
  lodging: "山门口与县城有雨林民宿、度假酒店；核心区内不设商业住宿。",
  tips: ["雨季多蚂蟥与蚊虫，备驱虫与长袜", "湿热环境注意补水与防滑", "雨林中勿采摘、勿带走植物", "长臂猿声闻其声为主，保持安静"],
  links: [
    { label: "国家林业和草原局·国家公园专栏", url: "https://www.forestry.gov.cn/", type: "官方" }
  ],
  panorama: { provider: "qianyun", status: "pending", note: "国内全景素材待上线" }
},
{
  id: "wuyishan",
  name: "武夷山国家公园",
  en: "Wuyishan National Park",
  region: "china",
  country: "中国",
  province: "福建·江西",
  coords: [117.7, 27.7],
  tags: ["世界双遗产", "丹霞地貌", "九曲溪", "中亚热带森林"],
  bestSeason: "3–11月",
  days: "2–3天",
  elevation: "海拔 200–2160 米",
  overview: "地处闽赣交界武夷山脉，是世界文化与自然双重遗产，以丹霞奇峰、九曲溪曲流与中亚热带常绿阔叶林著称，区域内不断有两栖、植物新物种被记录。",
  highlights: ["九曲溪竹筏漂流", "天游峰丹霞观景", "大红袍茶树岩谷", "黄岗山山地森林"],
  routes: [
    { level: "轻量半日", title: "九曲溪—天游峰线", desc: "竹筏漂流观丹霞两岸，登天游峰俯瞰溪曲。", duration: "半日", difficulty: "低" },
    { level: "深度一日", title: "岩骨茶香徒步线", desc: "穿行茶园与岩谷，辨识丹霞地貌与茶树种质。", duration: "一日", difficulty: "中" },
    { level: "多日登山", title: "黄岗山山脊线", desc: "攀登华东最高峰一带，观垂直植被带。", duration: "2–3天", difficulty: "中高" }
  ],
  transport: "武夷山站/武夷山机场为中转，公交与景区车串联核心片区；闽赣两侧均可进入。",
  lodging: "三姑度假区与武夷山市区酒店、民宿集中；山上住宿有限。",
  tips: ["竹筏与热门观景台建议提前预约", "丹霞岩壁湿滑，勿攀爬野山", "采茶季注意茶区游览秩序", "夏季山区多雷阵雨"],
  links: [
    { label: "国家林业和草原局·国家公园专栏", url: "https://www.forestry.gov.cn/", type: "官方" }
  ],
  panorama: { provider: "qianyun", status: "pending", note: "国内全景素材待上线" }
}

/* ---------------- 国外 · 代表国家公园（首批） ---------------- */
,
{
  id: "yellowstone",
  name: "黄石国家公园",
  en: "Yellowstone National Park",
  region: "world",
  country: "美国",
  province: "怀俄明/蒙大拿/爱达荷",
  coords: [-110.59, 44.46],
  tags: ["地热温泉", "间歇泉", "草原", "野生动物"],
  bestSeason: "5–10月",
  days: "3–5天",
  elevation: "海拔 1500–3700 米",
  overview: "世界上第一座国家公园，以间歇泉、地热温泉、钙化台地与广袤河谷草原闻名，栖息野牛、麋鹿、灰熊与狼等野生动物。",
  highlights: ["老忠实间歇泉", "大棱镜温泉", "黄石大峡谷与瀑布", "拉马尔河谷观兽"],
  routes: [
    { level: "轻量半日", title: "上下间歇泉环线", desc: "沿木板步道看间歇泉与彩色温泉台地。", duration: "半日", difficulty: "低" },
    { level: "深度一日", title: "大峡谷—瀑布线", desc: "徒步峡谷边缘观瀑布与彩岩。", duration: "一日", difficulty: "中" },
    { level: "多日环线", title: "八字公路全景线", desc: "串联主要景区与观兽河谷，自驾为主。", duration: "3–5天", difficulty: "中" }
  ],
  transport: "抵达西黄石或加德纳门区，园内公路自驾；冬季仅雪上交通。",
  lodging: "园内多家木屋与营地，旺季需早订；园外小镇住宿选择更多。",
  tips: ["地热区严格走栈道，勿离开步道", "与野生动物保持安全距离", "园内自驾注意堵车与野牛过路", "高原天气多变，备分层衣物"],
  links: [ { label: "美国国家公园管理局 NPS", url: "https://www.nps.gov/yell/", type: "官方" } ],
  panorama: { provider: "google_streetview", status: "pending", location: "44.46,-110.59", note: "待接入 Maps Embed API Key" }
},
{
  id: "yosemite",
  name: "优胜美地国家公园",
  en: "Yosemite National Park",
  region: "world",
  country: "美国",
  province: "加利福尼亚",
  coords: [-119.54, 37.74],
  tags: ["花岗岩峡谷", "瀑布", "巨杉", "高山草甸"],
  bestSeason: "5–10月",
  days: "2–4天",
  elevation: "海拔 600–3900 米",
  overview: "以 U 型冰川峡谷、巨型花岗岩壁、高耸瀑布与巨杉林著称，是美国西部最具代表性的山地公园之一。",
  highlights: ["酋长岩与半圆顶", "优胜美地瀑布", "马里波萨巨杉林", "图奥勒米高山草甸"],
  routes: [
    { level: "轻量半日", title: "谷地观景点环线", desc: "谷地步道仰望花岗岩壁与瀑布。", duration: "半日", difficulty: "低" },
    { level: "深度一日", title: "瀑布与巨杉线", desc: "徒步瀑布步道并探访巨杉林。", duration: "一日", difficulty: "中" },
    { level: "多日高山", title: "高山草甸徒步线", desc: "上攀高山地带观草甸与远山。", duration: "2–4天", difficulty: "中高" }
  ],
  transport: "旧金山/弗雷斯诺中转，驾车经盘山路入园；谷地旺季有接驳巴士。",
  lodging: "谷地里的木屋、营地与园外埃尔波特尔住宿可选。",
  tips: ["盘山路多弯，注意驾驶", "瀑布步道夏季水大、路面湿滑", "降雪后部分高山路段封闭", "熊会觅食，食物需妥善存放"],
  links: [ { label: "美国国家公园管理局 NPS", url: "https://www.nps.gov/yose/", type: "官方" } ],
  panorama: { provider: "google_streetview", status: "pending", location: "37.74,-119.54", note: "待接入 Maps Embed API Key" }
},
{
  id: "grand-canyon",
  name: "大峡谷国家公园",
  en: "Grand Canyon National Park",
  region: "world",
  country: "美国",
  province: "亚利桑那",
  coords: [-112.11, 36.11],
  tags: ["峡谷地貌", "层状岩壁", "科罗拉多河", "日落观景"],
  bestSeason: "3–11月",
  days: "2–3天",
  elevation: "海拔 600–2800 米",
  overview: "科罗拉多河切割出的巨型层状峡谷，岩壁记录了漫长地质年代，南北两岸景观与气候各异，以日出日落光影闻名。",
  highlights: ["南缘观景台群", "光明天使徒步道", "科罗拉多河急流", "大峡谷日落"],
  routes: [
    { level: "轻量半日", title: "南缘观景台环线", desc: "沿缘边步道串联主要观景点看峡谷层理。", duration: "半日", difficulty: "低" },
    { level: "深度一日", title: "下谷徒步线", desc: "沿著名步道下行至谷缘以下，坡度陡、返程累。", duration: "一日", difficulty: "高" },
    { level: "多日漂流", title: "河上漂流线", desc: "乘船顺科罗拉多河穿越峡谷，需专门许可。", duration: "多日", difficulty: "高" }
  ],
  transport: "威廉姆斯或弗拉格斯塔夫中转，驾车到南缘；南北缘之间公路绕行较远。",
  lodging: "南缘木屋、营地与图萨扬小镇住宿；北缘住宿更少且季节性开放。",
  tips: ["高原干燥，务必多补水", "下谷徒步返程费力，量力而行", "缘边无护栏处勿靠近崖沿", "夏季正午炎热，避开午后徒步"],
  links: [ { label: "美国国家公园管理局 NPS", url: "https://www.nps.gov/grca/", type: "官方" } ],
  panorama: { provider: "google_streetview", status: "pending", location: "36.11,-112.11", note: "待接入 Maps Embed API Key" }
},
{
  id: "banff",
  name: "班夫国家公园",
  en: "Banff National Park",
  region: "world",
  country: "加拿大",
  province: "艾伯塔",
  coords: [-115.92, 51.17],
  tags: ["落基山脉", "冰川湖", "雪峰", "松林"],
  bestSeason: "6–9月",
  days: "3–5天",
  elevation: "海拔 1300–3600 米",
  overview: "加拿大历史最悠久的国家公园，落基山脉雪峰、碧蓝色冰川湖与针叶林交错，是加拿大公园体系的代表。",
  highlights: ["路易斯湖", "梦莲湖", "班夫镇与弓河", "冰原公路南段"],
  routes: [
    { level: "轻量半日", title: "路易斯湖—梦莲湖线", desc: "湖畔步道看雪峰倒影。", duration: "半日", difficulty: "低" },
    { level: "深度一日", title: "冰川湖徒步线", desc: "沿湖畔与林线步道登高观景。", duration: "一日", difficulty: "中" },
    { level: "多日自驾", title: "冰原公路线", desc: "沿公路串联冰川、湖泊与山垭口。", duration: "3–5天", difficulty: "中" }
  ],
  transport: "卡尔加里中转，驾车沿弓河谷公路入园；班夫镇有园内巴士。",
  lodging: "班夫镇、路易斯湖周边酒店与营地集中，旺季紧张。",
  tips: ["落基山区动物偶有过路，驾车留意", "湖畔步道早晚仍偏冷", "冬季部分高海拔路段封闭", "景区内停车旺季拥挤"],
  links: [ { label: "加拿大公园管理局 Parks Canada", url: "https://www.parks.canada.ca/pn-np/ab/banff", type: "官方" } ],
  panorama: { provider: "google_streetview", status: "pending", location: "51.17,-115.92", note: "待接入 Maps Embed API Key" }
},
{
  id: "jasper",
  name: "贾斯珀国家公园",
  en: "Jasper National Park",
  region: "world",
  country: "加拿大",
  province: "艾伯塔",
  coords: [-118.08, 52.87],
  tags: ["高山湖泊", "冰川", "野生动物", "冰原公路"],
  bestSeason: "6–9月",
  days: "3–5天",
  elevation: "海拔 1000–3700 米",
  overview: "落基山脉北段最大的公园之一，湖泊、冰川、瀑布与开阔山谷相连，驼鹿、黑熊与狼群活动其间，旷野感更强。",
  highlights: ["玛琳湖与精灵岛", "玛琳峡谷", "阿萨巴斯卡冰川", "巫药湖"],
  routes: [
    { level: "轻量半日", title: "玛琳湖环线", desc: "湖畔步道观精灵岛与远山。", duration: "半日", difficulty: "低" },
    { level: "深度一日", title: "峡谷与瀑布线", desc: "穿行玛琳峡谷看叠瀑与断崖。", duration: "一日", difficulty: "中" },
    { level: "多日冰原", title: "冰原公路北段线", desc: "对接阿萨巴斯卡冰川，多日自驾徒步。", duration: "3–5天", difficulty: "中高" }
  ],
  transport: "埃德蒙顿或班夫方向沿冰原公路抵达贾斯珀镇，园内以自驾与接驳为主。",
  lodging: "贾斯珀镇酒店、旅馆与营地可选，旷野片区无商业住宿。",
  tips: ["旷野面积大，勿离道路远走", "与大型动物保持距离", "冰川区域不可擅自接近冰舌", "夜间寒冷，注意保暖"],
  links: [ { label: "加拿大公园管理局 Parks Canada", url: "https://www.parks.canada.ca/pn-np/ab/jasper", type: "官方" } ],
  panorama: { provider: "google_streetview", status: "pending", location: "52.87,-118.08", note: "待接入 Maps Embed API Key" }
},
{
  id: "uluru",
  name: "乌鲁鲁-卡塔丘塔国家公园",
  en: "Uluru-Kata Tjuta National Park",
  region: "world",
  country: "澳大利亚",
  province: "北领地",
  coords: [131.04, -25.34],
  tags: ["红色荒漠", "单体巨岩", "原住民文化", "沙漠日落"],
  bestSeason: "5–9月",
  days: "2–3天",
  elevation: "海拔约 500–800 米",
  overview: "澳大利亚中部沙漠中的世界遗产，乌鲁鲁巨岩与卡塔丘塔岩群是原住民传统文化圣地，以红色荒漠与日出日落光影著称。",
  highlights: ["乌鲁鲁巨岩环绕步道", "卡塔丘塔风之谷", "沙漠日落观景台", "原住民文化解说"],
  routes: [
    { level: "轻量半日", title: "巨岩缘边步道", desc: "绕岩观纹理与水痕，听文化讲解。", duration: "半日", difficulty: "低" },
    { level: "深度一日", title: "风之谷徒步线", desc: "穿行卡塔丘塔岩群之间的谷地。", duration: "一日", difficulty: "中" },
    { level: "多日沙漠", title: "中部沙漠环线", desc: "结合周边荒漠绿洲与星空营地。", duration: "2–3天", difficulty: "中" }
  ],
  transport: "爱丽斯泉中转，驾车或观光巴士抵达；距园区约车程半天。",
  lodging: "附近度假村与沙漠营地为主，园区内无住宿。",
  tips: ["尊重原住民圣地，遵守攀登与拍摄规定", "沙漠昼夜温差大，备防晒与保暖", "干旱缺水，随身带足饮水", "正午避免户外活动"],
  links: [ { label: "澳大利亚环境部·国家公园", url: "https://www.environment.gov.au/", type: "官方" } ],
  panorama: { provider: "google_streetview", status: "pending", location: "-25.34,131.04", note: "待接入 Maps Embed API Key" }
},
{
  id: "blue-mountains",
  name: "蓝山国家公园",
  en: "Blue Mountains National Park",
  region: "world",
  country: "澳大利亚",
  province: "新南威尔士",
  coords: [150.32, -33.72],
  tags: ["砂岩台地", "峡谷森林", "三姊妹峰", "桉树林"],
  bestSeason: "9–11月 / 3–5月",
  days: "1–3天",
  elevation: "海拔 500–1200 米",
  overview: "悉尼以西的砂岩台地与峡谷桉树林，因桉树挥发的精油在空气中形成淡蓝色雾霭而得名，台地观景台与峡谷步道密集。",
  highlights: ["三姊妹峰", "回声角观景台", "巨瀑布峡谷", "桉树林步道"],
  routes: [
    { level: "轻量半日", title: "观景台环线", desc: "台地步道串联主要峡谷观景点。", duration: "半日", difficulty: "低" },
    { level: "深度一日", title: "峡谷下降线", desc: "沿阶梯与栈道下探峡谷雨林。", duration: "一日", difficulty: "中" },
    { level: "多日徒步", title: "跨峡谷长途线", desc: "多日徒步穿越台地与深谷。", duration: "2–3天", difficulty: "中高" }
  ],
  transport: "悉尼乘火车或自驾至卡通巴，园内巴士与步道衔接观景台。",
  lodging: "卡通巴小镇民宿、旅馆与山景酒店集中。",
  tips: ["台地边缘步道注意安全", "峡谷阶梯多，穿防滑鞋", "桉林区风大，备外套", "野外不可离开标记路径"],
  links: [ { label: "澳大利亚 NSW National Parks", url: "https://www.nationalparks.nsw.gov.au/", type: "官方" } ],
  panorama: { provider: "google_streetview", status: "pending", location: "-33.72,150.32", note: "待接入 Maps Embed API Key" }
},
{
  id: "tongariro",
  name: "汤加里罗国家公园",
  en: "Tongariro National Park",
  region: "world",
  country: "新西兰",
  province: "马纳瓦图-旺加努伊",
  coords: [175.63, -39.15],
  tags: ["活火山群", "火山口湖", "徒步穿越", "毛利文化"],
  bestSeason: "11–次年4月",
  days: "1–3天",
  elevation: "海拔 300–2797 米",
  overview: "新西兰最早的国家公园，活火山群与彩色火山口湖交织，是著名的高山火山徒步穿越地，兼具毛利文化价值。",
  highlights: ["翡翠绿火山口湖", "火山熔岩地貌", "汤加里罗穿越线", " Ngauruhoe 火山锥"],
  routes: [
    { level: "轻量半日", title: "低海拔观景点", desc: "近观火山锥与熔岩原。", duration: "半日", difficulty: "低" },
    { level: "深度一日", title: "火山穿越线", desc: "经典高山穿越步道，翻垭口看彩色湖。", duration: "一日", difficulty: "高" },
    { level: "多日登山", title: "火山锥攀登线", desc: "攀登火山锥，需天气与装备配合。", duration: "2–3天", difficulty: "高" }
  ],
  transport: "陶波或国家公园村中转，自驾至步道口；穿越线需安排接驳车两端。",
  lodging: "国家公园村与陶波镇旅馆、营地可选。",
  tips: ["高山天气突变，备防风防水装备", "穿越线单程较长，需体力与补给", "火山区域勿采摘、勿留下痕迹", "冬季雪后路滑，不贸然登山"],
  links: [ { label: "新西兰 Department of Conservation", url: "https://www.doc.govt.nz/", type: "官方" } ],
  panorama: { provider: "google_streetview", status: "pending", location: "-39.15,175.63", note: "待接入 Maps Embed API Key" }
},
{
  id: "kruger",
  name: "克鲁格国家公园",
  en: "Kruger National Park",
  region: "world",
  country: "南非",
  province: "林波波/姆普马兰加",
  coords: [31.50, -23.99],
  tags: ["非洲草原", "野生动物大五", "越野观兽", "稀树草原"],
  bestSeason: "5–9月",
  days: "3–6天",
  elevation: "海拔 200–900 米",
  overview: "南非规模最大的野生动物保护区之一，稀树草原与河谷栖息狮、象、豹、犀牛、水牛“大五”及众多羚羊与猛禽。",
  highlights: ["萨比河观兽区", "稀树草原日出巡游", "河马鳄鱼河谷", "营地夜间观测"],
  routes: [
    { level: "轻量半日", title: "日出/日落观兽车", desc: "乘专业导览越野车追踪动物。", duration: "半日", difficulty: "低" },
    { level: "深度一日", title: "河谷自驾线", desc: "在指定铺装路自驾观兽，限速行驶。", duration: "一日", difficulty: "中" },
    { level: "多日 Safari", title: "纵深营地线", desc: "多日在不同营地之间转移观兽。", duration: "3–6天", difficulty: "中" }
  ],
  transport: "约翰内斯堡或克鲁格机场中转，入园门区自驾或预订导览车。",
  lodging: "园内营地、林中小屋与外围私人保护区营地可选。",
  tips: ["园内仅在指定道路行驶，禁止下车", "观兽保持安静，勿投喂动物", "携带防蚊与防晒用品", "营地夜间需向导陪同活动"],
  links: [ { label: "南非 SANParks", url: "https://www.sanparks.org/parks/kruger", type: "官方" } ],
  panorama: { provider: "google_streetview", status: "pending", location: "-23.99,31.50", note: "待接入 Maps Embed API Key" }
},
{
  id: "serengeti",
  name: "塞伦盖蒂国家公园",
  en: "Serengeti National Park",
  region: "world",
  country: "坦桑尼亚",
  province: "马拉/姆万扎",
  coords: [34.83, -2.33],
  tags: ["草原迁徙", "角马大迁徙", " Safari", "稀树草原"],
  bestSeason: "6–10月 / 1–2月",
  days: "3–7天",
  elevation: "海拔 900–1800 米",
  overview: "东非稀树草原的代表，年度角马、斑马大迁徙在此往复，狮子、猎豹、鬣狗与草原鸟类群落完整，是非洲 Safari 的标志性目的地。",
  highlights: ["南部草原迁徙通道", "河马河谷", "花岗岩石丘观景", "猎豹活动平原"],
  routes: [
    { level: "轻量半日", title: "石丘周边观兽", desc: "登岩丘俯瞰平原与兽群。", duration: "半日", difficulty: "低" },
    { level: "深度一日", title: "平原追踪线", desc: "随导览车追踪迁徙群与捕食场景。", duration: "一日", difficulty: "中" },
    { level: "多日迁徙", title: "追随迁徙季线", desc: "按季节在不同片区营地间转移。", duration: "3–7天", difficulty: "中" }
  ],
  transport: "阿鲁沙或姆万扎中转，乘小型飞机或乘车抵达公园门区。",
  lodging: "园内营地与周边 safari 营地为主，按季节营业。",
  tips: [" Safari 车辆内勿随意起身喧哗", "草原日晒强，备帽子防晒", "携带防疟与防蚊措施", "跟随向导，不单独离开车辆"],
  links: [ { label: "坦桑尼亚 TANAPA", url: "https://www.tanapa.go.tz/", type: "官方" } ],
  panorama: { provider: "google_streetview", status: "pending", location: "-2.33,34.83", note: "待接入 Maps Embed API Key" }
},
{
  id: "perito-moreno",
  name: "冰川国家公园（阿根廷）",
  en: "Los Glaciares National Park",
  region: "world",
  country: "阿根廷",
  province: "圣克鲁斯",
  coords: [-73.00, -50.50],
  tags: ["巴塔哥尼亚", "冰川湖", "冰川崩解", "冰徒步"],
  bestSeason: "11–次年3月",
  days: "2–4天",
  elevation: "海拔 200–3400 米",
  overview: "巴塔哥尼亚南部的世界自然遗产，阿根廷湖与众多巨型冰川相连，佩里托莫雷诺冰川崩解入湖是标志性景观，可近距离栈道观冰或登冰徒步。",
  highlights: ["莫雷诺冰川栈道", "阿根廷湖游船", "冰上徒步", "巴塔哥尼亚远山"],
  routes: [
    { level: "轻量半日", title: "冰川观景栈道", desc: "沿栈道从不同高度观冰川与崩解。", duration: "半日", difficulty: "低" },
    { level: "深度一日", title: "游船+登冰线", desc: "乘船近冰川，再上冰徒步穿冰缝。", duration: "一日", difficulty: "中" },
    { level: "多日湖区", title: "湖群冰川环线", desc: "串联周边冰川与湖畔徒步点。", duration: "2–4天", difficulty: "中" }
  ],
  transport: "埃尔卡拉法特镇为门户，步行或短途车到冰川入口；游船从镇港出发。",
  lodging: "埃尔卡拉法特酒店、旅馆与民宿集中。",
  tips: ["巴塔哥尼亚风大温低，备防风外套", "冰上徒步需穿专用冰爪随向导", "湖面浮冰区域勿靠近水边", "天气多变，行程留弹性"],
  links: [ { label: "阿根廷国家公园管理局 APN", url: "https://www.argentina.gob.ar/parquesnacionales", type: "官方" } ],
  panorama: { provider: "google_streetview", status: "pending", location: "-50.50,-73.00", note: "待接入 Maps Embed API Key" }
},
{
  id: "torres-del-paine",
  name: "百内国家公园",
  en: "Torres del Paine National Park",
  region: "world",
  country: "智利",
  province: "麦哲伦",
  coords: [-72.98, -50.98],
  tags: ["花岗岩塔峰", "冰川湖", "W 线徒步", "巴塔哥尼亚"],
  bestSeason: "11–次年2月",
  days: "3–7天",
  elevation: "海拔 200–3000 米",
  overview: "智利巴塔哥尼亚的代表，三峰花岗岩塔、蓝色冰川湖与山谷环线闻名，经典 W 线与 O 线徒步穿越冰川、森林与荒原。",
  highlights: ["百内三塔观景台", "灰色冰川湖", "法国谷", "W/O 徒步环线"],
  routes: [
    { level: "轻量半日", title: "近湖观景点", desc: "湖畔远望塔峰与冰川。", duration: "半日", difficulty: "低" },
    { level: "深度一日", title: "三塔线 / 法国谷线", desc: "高强度徒步至塔峰脚下或山谷。", duration: "一日", difficulty: "高" },
    { level: "多日环线", title: "W 线 / O 线", desc: "多日营地徒步串联冰川、森林与荒原。", duration: "3–7天", difficulty: "高" }
  ],
  transport: "蓬塔阿雷纳斯中转，乘车约 2.5 小时入园；徒步环线两端需接驳。",
  lodging: "公园内外营地、山区小屋与湖畔旅馆按线路分布。",
  tips: ["巴塔哥尼亚天气剧烈变化，需分层防风防水", "长途徒步需露营装备或预约小屋床位", "风大时注意帐篷与物品固定", "高原荒原信号弱，结伴行动"],
  links: [ { label: "智利 CONAF", url: "https://www.conaf.cl/", type: "官方" } ],
  panorama: { provider: "google_streetview", status: "pending", location: "-50.98,-72.98", note: "待接入 Maps Embed API Key" }
},
{
  id: "fuji-hakone-izu",
  name: "富士箱根伊豆国家公园",
  en: "Fuji-Hakone-Izu National Park",
  region: "world",
  country: "日本",
  province: "静冈/神奈川/山梨/伊豆",
  coords: [138.73, 35.36],
  tags: ["富士山", "火山湖", "温泉", "海岸半岛"],
  bestSeason: "3–5月 / 10–11月",
  days: "2–3天",
  elevation: "海拔 0–3776 米",
  overview: "日本历史悠久的国家公园之一，围绕富士山、箱根火山湖与伊豆半岛火山海岸展开，集火山地貌、湖山温泉与海岸景观于一体。",
  highlights: ["河口湖富士山倒影", "箱根芦之湖", "大涌谷火山地热", "伊豆海岸半岛"],
  routes: [
    { level: "轻量半日", title: "河口湖—箱根线", desc: "湖畔与芦之湖观富士山与火山景观。", duration: "半日", difficulty: "低" },
    { level: "深度一日", title: "火山地热与海岸线", desc: "走访大涌谷并下探伊豆海岸步道。", duration: "一日", difficulty: "中" },
    { level: "多日环线", title: "富士—箱根—伊豆线", desc: "湖山、温泉与半岛海岸串联多日游。", duration: "2–3天", difficulty: "中" }
  ],
  transport: "东京方向乘电车或自驾至河口湖、箱根；伊豆半岛以铁道与巴士衔接。",
  lodging: "箱根、河口湖温泉旅馆与伊豆海岸民宿集中。",
  tips: ["富士山可见度受天气影响，留备选日", "温泉礼仪注意混浴与毛巾规定", "火山地热区按指定道路行走", "旺季湖区与箱根交通拥挤"],
  links: [ { label: "日本环境省 自然环境局", url: "https://www.env.go.jp/nature/park/", type: "官方" } ],
  panorama: { provider: "google_streetview", status: "pending", location: "35.36,138.73", note: "待接入 Maps Embed API Key" }
},
{
  id: "vatnajokull",
  name: "瓦特纳冰川国家公园",
  en: "Vatnajökull National Park",
  region: "world",
  country: "冰岛",
  province: "东南冰岛",
  coords: [-16.83, 64.85],
  tags: ["冰川", "火山", "冰原", "冰岛地貌"],
  bestSeason: "6–9月 / 冬季极光季",
  days: "2–4天",
  elevation: "海拔 0–2110 米",
  overview: "欧洲面积最大的国家公园之一，覆盖欧洲第二大冰川瓦特纳冰原，冰川、火山、瀑布与黑沙原并存，是冰火交织的冰岛代表地貌。",
  highlights: ["冰舌与冰川泻湖", "斯卡夫塔山冰川步道", "杰古沙龙冰河湖", "火山黑沙原"],
  routes: [
    { level: "轻量半日", title: "斯卡夫塔山步道", desc: "森林与冰川缘边步道观冰舌与瀑布。", duration: "半日", difficulty: "低" },
    { level: "深度一日", title: "冰河湖观冰线", desc: "沿冰河湖岸看漂浮冰山与黑沙滩。", duration: "一日", difficulty: "中" },
    { level: "多日冰原", title: "冰川徒步/冰洞线", desc: "随向导登冰川或探冬季冰洞。", duration: "2–4天", difficulty: "中高" }
  ],
  transport: "雷克雅未克沿环路公路自驾抵达东南片区；园内景点分散，以自驾为主。",
  lodging: "霍芬、斯卡夫塔山周边旅馆与营地可选，园内无集中住宿。",
  tips: ["冰川活动必须随专业向导", "冰洞仅冬季且需安全评估", "冰岛风大严寒，备防风防水装备", "环路天气与路况需提前查询"],
  links: [ { label: "冰岛 Environment Agency", url: "https://www.iceland.is/nature/national-parks", type: "官方" } ],
  panorama: { provider: "google_streetview", status: "pending", location: "64.85,-16.83", note: "待接入 Maps Embed API Key" }
}
];
