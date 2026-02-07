const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 性能优化：响应压缩和缓存
app.use((req, res, next) => {
  res.setHeader('Cache-Control', 'public, max-age=300');
  next();
});

// ==================== 内存数据库 ====================
const memoryDB = {
  users: [],
  trips: [],
  views: [],
  favorites: [],
  currentId: { users: 1, trips: 100 }
};

// ==================== 全球地区数据 ====================
const LOCATION_DATA = {
  '中国': {
    '北京市': {
      cities: ['北京市'],
      attractions: [
        { name: '故宫博物院', time: 4, description: '世界文化遗产，明清皇宫', type: 'attraction' },
        { name: '八达岭长城', time: 3, description: '万里长城精华段', type: 'attraction' },
        { name: '颐和园', time: 3, description: '皇家园林', type: 'attraction' },
        { name: '天坛', time: 2, description: '明清祭天建筑', type: 'attraction' },
        { name: '天安门广场', time: 1, description: '世界最大城市广场', type: 'attraction' }
      ],
      restaurants: [
        { name: '全聚德烤鸭店', time: 2, description: '百年老字号，正宗北京烤鸭', type: 'restaurant', price: 'high' },
        { name: '东来顺涮羊肉', time: 2, description: '清真火锅老字号', type: 'restaurant', price: 'medium' },
        { name: '护国寺小吃', time: 1, description: '北京传统小吃集合', type: 'restaurant', price: 'low' },
        { name: '四季民福', time: 2, description: '性价比高的烤鸭店', type: 'restaurant', price: 'medium' }
      ],
      hotels: [
        { name: '北京饭店', time: 0, description: '五星级，王府井核心地段', type: 'hotel', price: 'high' },
        { name: '锦江之星', time: 0, description: '经济连锁，交通便利', type: 'hotel', price: 'low' },
        { name: '亚朵酒店', time: 0, description: '文艺精品酒店', type: 'hotel', price: 'medium' },
        { name: '励骏酒店', time: 0, description: '欧式奢华，近金宝街', type: 'hotel', price: 'high' }
      ]
    },
    '上海市': {
      cities: ['上海市'],
      attractions: [
        { name: '外滩', time: 2, description: '万国建筑博览', type: 'attraction' },
        { name: '东方明珠', time: 2, description: '上海地标', type: 'attraction' },
        { name: '豫园', time: 2, description: '江南古典园林', type: 'attraction' },
        { name: '南京路', time: 2, description: '中华商业第一街', type: 'attraction' },
        { name: '迪士尼', time: 8, description: '童话王国', type: 'attraction' }
      ],
      restaurants: [
        { name: '老正兴菜馆', time: 2, description: '百年本帮菜老字号', type: 'restaurant', price: 'medium' },
        { name: '南翔馒头店', time: 1, description: '正宗南翔小笼', type: 'restaurant', price: 'low' },
        { name: '功德林', time: 2, description: '素食老字号', type: 'restaurant', price: 'medium' },
        { name: '外滩茂悦大酒店', time: 2, description: '高端江景餐厅', type: 'restaurant', price: 'high' }
      ],
      hotels: [
        { name: '和平饭店', time: 0, description: '百年传奇，外滩地标', type: 'hotel', price: 'high' },
        { name: '半岛酒店', time: 0, description: '奢华江景', type: 'hotel', price: 'high' },
        { name: '如家酒店', time: 0, description: '经济连锁', type: 'hotel', price: 'low' },
        { name: '全季酒店', time: 0, description: '中端商务', type: 'hotel', price: 'medium' }
      ]
    },
    '云南省': {
      cities: ['大理白族自治州', '丽江市', '昆明市', '西双版纳'],
      attractions: [
        { name: '大理古城', time: 3, description: '风花雪月', type: 'attraction' },
        { name: '洱海', time: 4, description: '高原明珠', type: 'attraction' },
        { name: '丽江古城', time: 3, description: '世界文化遗产', type: 'attraction' },
        { name: '玉龙雪山', time: 5, description: '纳西神山', type: 'attraction' },
        { name: '石林', time: 3, description: '喀斯特奇观', type: 'attraction' }
      ],
      restaurants: [
        { name: '桥香园过桥米线', time: 1, description: '云南米线代表', type: 'restaurant', price: 'low' },
        { name: '福照楼汽锅鸡', time: 2, description: '百年云南菜', type: 'restaurant', price: 'medium' },
        { name: '大理白族风味园', time: 2, description: '白族特色菜', type: 'restaurant', price: 'medium' },
        { name: '丽江古城樱花餐厅', time: 2, description: '网红观景餐厅', type: 'restaurant', price: 'high' }
      ],
      hotels: [
        { name: '大理松云悬崖酒店', time: 0, description: '洱海海景', type: 'hotel', price: 'high' },
        { name: '丽江和府洲际', time: 0, description: '古城五星', type: 'hotel', price: 'high' },
        { name: '云上四季', time: 0, description: '精品民宿', type: 'hotel', price: 'medium' },
        { name: '青年旅舍', time: 0, description: '背包客首选', type: 'hotel', price: 'low' }
      ]
    },
    '四川省': {
      cities: ['成都市', '阿坝藏族羌族自治州', '乐山市'],
      attractions: [
        { name: '九寨沟', time: 8, description: '童话世界', type: 'attraction' },
        { name: '都江堰', time: 3, description: '千年水利工程', type: 'attraction' },
        { name: '峨眉山', time: 6, description: '佛教名山', type: 'attraction' },
        { name: '乐山大佛', time: 3, description: '世界最大石刻佛像', type: 'attraction' },
        { name: '大熊猫基地', time: 4, description: '国宝家园', type: 'attraction' }
      ],
      restaurants: [
        { name: '蜀大侠火锅', time: 3, description: '网红川味火锅', type: 'restaurant', price: 'medium' },
        { name: '陈麻婆豆腐', time: 2, description: '百年川菜老店', type: 'restaurant', price: 'low' },
        { name: '龙抄手', time: 1, description: '成都名小吃', type: 'restaurant', price: 'low' },
        { name: '银杏金阁', time: 2, description: '高端川菜', type: 'restaurant', price: 'high' }
      ],
      hotels: [
        { name: '锦江宾馆', time: 0, description: '城市地标五星', type: 'hotel', price: 'high' },
        { name: '博舍', time: 0, description: '太古里精品', type: 'hotel', price: 'high' },
        { name: '全季酒店', time: 0, description: '中端连锁', type: 'hotel', price: 'medium' },
        { name: '7天酒店', time: 0, description: '经济型', type: 'hotel', price: 'low' }
      ]
    },
    '广西壮族自治区': {
      cities: ['桂林市', '南宁市', '北海市'],
      attractions: [
        { name: '漓江', time: 4, description: '山水甲天下', type: 'attraction' },
        { name: '阳朔西街', time: 2, description: '洋人街', type: 'attraction' },
        { name: '龙脊梯田', time: 5, description: '梯田奇观', type: 'attraction' },
        { name: '银滩', time: 3, description: '天下第一滩', type: 'attraction' }
      ],
      restaurants: [
        { name: '桂林米粉', time: 1, description: '正宗桂林味道', type: 'restaurant', price: 'low' },
        { name: '椿记烧鹅', time: 2, description: '广西连锁名店', type: 'restaurant', price: 'medium' },
        { name: '啤酒鱼', time: 2, description: '阳朔特色', type: 'restaurant', price: 'medium' },
        { name: '香格里拉', time: 2, description: '高端粤菜', type: 'restaurant', price: 'high' }
      ],
      hotels: [
        { name: '桂林香格里拉', time: 0, description: '漓江边五星', type: 'hotel', price: 'high' },
        { name: '阳朔悦榕庄', time: 0, description: '奢华度假', type: 'hotel', price: 'high' },
        { name: '维也纳酒店', time: 0, description: '中端连锁', type: 'hotel', price: 'medium' },
        { name: '汉庭酒店', time: 0, description: '经济型', type: 'hotel', price: 'low' }
      ]
    },
    '新疆维吾尔自治区': {
      cities: ['乌鲁木齐市', '阿勒泰地区', '伊犁哈萨克自治州'],
      attractions: [
        { name: '天山天池', time: 5, description: '瑶池仙境', type: 'attraction' },
        { name: '喀纳斯', time: 8, description: '神的后花园', type: 'attraction' },
        { name: '那拉提草原', time: 5, description: '空中草原', type: 'attraction' },
        { name: '赛里木湖', time: 3, description: '大西洋最后一滴眼泪', type: 'attraction' }
      ],
      restaurants: [
        { name: '米拉吉', time: 2, description: '正宗维吾尔餐厅', type: 'restaurant', price: 'medium' },
        { name: '大漠飘香', time: 2, description: '新疆菜连锁', type: 'restaurant', price: 'medium' },
        { name: '烤羊肉串摊', time: 1, description: '街头正宗味道', type: 'restaurant', price: 'low' },
        { name: '希尔顿自助', time: 2, description: '国际美食', type: 'restaurant', price: 'high' }
      ],
      hotels: [
        { name: '乌鲁木齐希尔顿', time: 0, description: '国际五星', type: 'hotel', price: 'high' },
        { name: '环球国际大酒店', time: 0, description: '当地五星', type: 'hotel', price: 'high' },
        { name: '全季酒店', time: 0, description: '中端连锁', type: 'hotel', price: 'medium' },
        { name: '如家快捷', time: 0, description: '经济型', type: 'hotel', price: 'low' }
      ]
    },
    '浙江省': {
      cities: ['杭州市', '宁波市', '温州市'],
      attractions: [
        { name: '西湖', time: 4, description: '人间天堂', type: 'attraction' },
        { name: '灵隐寺', time: 3, description: '千年古刹', type: 'attraction' },
        { name: '千岛湖', time: 5, description: '天下第一秀水', type: 'attraction' },
        { name: '乌镇', time: 4, description: '江南水乡', type: 'attraction' }
      ],
      restaurants: [
        { name: '楼外楼', time: 2, description: '百年杭帮菜', type: 'restaurant', price: 'medium' },
        { name: '知味观', time: 1, description: '杭州小吃名店', type: 'restaurant', price: 'low' },
        { name: '外婆家', time: 2, description: '人气连锁', type: 'restaurant', price: 'medium' },
        { name: '四季酒店金沙厅', time: 2, description: '高端粤菜', type: 'restaurant', price: 'high' }
      ],
      hotels: [
        { name: '西湖国宾馆', time: 0, description: '国宾级酒店', type: 'hotel', price: 'high' },
        { name: '杭州柏悦', time: 0, description: '奢华五星', type: 'hotel', price: 'high' },
        { name: '桔子酒店', time: 0, description: '设计师酒店', type: 'hotel', price: 'medium' },
        { name: '布丁酒店', time: 0, description: '经济型', type: 'hotel', price: 'low' }
      ]
    },
    '西藏自治区': {
      cities: ['拉萨市', '林芝市', '日喀则市'],
      attractions: [
        { name: '布达拉宫', time: 4, description: '世界屋脊明珠', type: 'attraction' },
        { name: '大昭寺', time: 2, description: '藏传佛教圣地', type: 'attraction' },
        { name: '纳木错', time: 6, description: '天湖', type: 'attraction' },
        { name: '珠峰大本营', time: 10, description: '世界之巅', type: 'attraction' }
      ],
      restaurants: [
        { name: '玛吉阿米', time: 2, description: '藏式风情餐厅', type: 'restaurant', price: 'medium' },
        { name: '雪域餐厅', time: 2, description: '藏餐尼泊尔菜', type: 'restaurant', price: 'medium' },
        { name: '光明港琼甜茶馆', time: 1, description: '本地人最爱', type: 'restaurant', price: 'low' },
        { name: '瑞吉度假酒店', time: 2, description: '高端自助', type: 'restaurant', price: 'high' }
      ],
      hotels: [
        { name: '拉萨瑞吉', time: 0, description: '奢华藏式', type: 'hotel', price: 'high' },
        { name: '香格里拉', time: 0, description: '国际五星', type: 'hotel', price: 'high' },
        { name: '平措康桑', time: 0, description: '藏式精品', type: 'hotel', price: 'medium' },
        { name: '青年旅舍', time: 0, description: '背包客首选', type: 'hotel', price: 'low' }
      ]
    }
  },
  '日本': {
    '东京都': {
      cities: ['东京'],
      attractions: [
        { name: '浅草寺', time: 2, description: '东京最古老寺庙', type: 'attraction' },
        { name: '东京塔', time: 2, description: '东京地标', type: 'attraction' },
        { name: '迪士尼乐园', time: 8, description: '亚洲第一乐园', type: 'attraction' },
        { name: '上野公园', time: 3, description: '赏樱名所', type: 'attraction' }
      ],
      restaurants: [
        { name: '数寄屋桥次郎', time: 2, description: '米其林三星寿司', type: 'restaurant', price: 'high' },
        { name: '一兰拉面', time: 1, description: '豚骨拉面名店', type: 'restaurant', price: 'low' },
        { name: '蟹道乐', time: 2, description: '螃蟹料理专门店', type: 'restaurant', price: 'high' },
        { name: '鸟贵族', time: 1, description: '连锁居酒屋', type: 'restaurant', price: 'medium' }
      ],
      hotels: [
        { name: '安缦东京', time: 0, description: '顶级奢华', type: 'hotel', price: 'high' },
        { name: '帝国酒店', time: 0, description: '百年传奇', type: 'hotel', price: 'high' },
        { name: '新宿华盛顿', time: 0, description: '商务优选', type: 'hotel', price: 'medium' },
        { name: '胶囊旅馆', time: 0, description: '特色体验', type: 'hotel', price: 'low' }
      ]
    },
    '大阪府': {
      cities: ['大阪'],
      attractions: [
        { name: '大阪城', time: 3, description: '丰臣秀吉居城', type: 'attraction' },
        { name: '环球影城', time: 8, description: '好莱坞主题', type: 'attraction' },
        { name: '道顿堀', time: 2, description: '美食天堂', type: 'attraction' }
      ],
      restaurants: [
        { name: '蟹道乐道顿堀', time: 2, description: '螃蟹料理', type: 'restaurant', price: 'high' },
        { name: '一兰拉面', time: 1, description: '24小时营业', type: 'restaurant', price: 'low' },
        { name: '蓬莱本馆', time: 2, description: '大阪烧名店', type: 'restaurant', price: 'medium' },
        { name: '法善寺横丁', time: 2, description: '传统小巷美食', type: 'restaurant', price: 'medium' }
      ],
      hotels: [
        { name: '丽思卡尔顿', time: 0, description: '奢华五星', type: 'hotel', price: 'high' },
        { name: '瑞吉酒店', time: 0, description: '高端品牌', type: 'hotel', price: 'high' },
        { name: '难波东方', time: 0, description: '交通便利', type: 'hotel', price: 'medium' },
        { name: '胶囊旅馆', time: 0, description: '经济体验', type: 'hotel', price: 'low' }
      ]
    },
    '京都府': {
      cities: ['京都'],
      attractions: [
        { name: '清水寺', time: 3, description: '千年古刹', type: 'attraction' },
        { name: '金阁寺', time: 2, description: '室町时代代表', type: 'attraction' },
        { name: '伏见稻荷', time: 3, description: '千本鸟居', type: 'attraction' },
        { name: '岚山', time: 4, description: '竹林小径', type: 'attraction' }
      ],
      restaurants: [
        { name: '菊乃井', time: 3, description: '米其林三星怀石', type: 'restaurant', price: 'high' },
        { name: '锦市场', time: 2, description: '京都厨房', type: 'restaurant', price: 'low' },
        { name: '湯豆腐奥丹', time: 2, description: '南禅寺名物', type: 'restaurant', price: 'medium' },
        { name: '瓢亭', time: 3, description: '百年料亭', type: 'restaurant', price: 'high' }
      ],
      hotels: [
        { name: '柊家', time: 0, description: '顶级料亭旅馆', type: 'hotel', price: 'high' },
        { name: '丽思卡尔顿', time: 0, description: '奢华现代', type: 'hotel', price: 'high' },
        { name: '日式旅馆', time: 0, description: '传统体验', type: 'hotel', price: 'medium' },
        { name: '胶囊旅馆', time: 0, description: '经济选择', type: 'hotel', price: 'low' }
      ]
    }
  },
  '泰国': {
    '曼谷': {
      cities: ['曼谷'],
      attractions: [
        { name: '大皇宫', time: 3, description: '泰国皇宫', type: 'attraction' },
        { name: '卧佛寺', time: 2, description: '最大卧佛', type: 'attraction' },
        { name: '郑王庙', time: 2, description: '黎明寺', type: 'attraction' },
        { name: '水上市场', time: 4, description: '特色市场', type: 'attraction' }
      ],
      restaurants: [
        { name: 'Gaggan', time: 3, description: '米其林印度菜', type: 'restaurant', price: 'high' },
        { name: '建兴酒家', time: 2, description: '咖喱蟹名店', type: 'restaurant', price: 'medium' },
        { name: '街边小吃摊', time: 1, description: '地道泰国味', type: 'restaurant', price: 'low' },
        { name: '蓝象餐厅', time: 2, description: '皇家泰菜', type: 'restaurant', price: 'high' }
      ],
      hotels: [
        { name: '东方文华', time: 0, description: '传奇五星', type: 'hotel', price: 'high' },
        { name: '半岛酒店', time: 0, description: '湄南河畔', type: 'hotel', price: 'high' },
        { name: '察殿', time: 0, description: '高性价比', type: 'hotel', price: 'medium' },
        { name: '考山路青旅', time: 0, description: '背包客天堂', type: 'hotel', price: 'low' }
      ]
    },
    '清迈府': {
      cities: ['清迈'],
      attractions: [
        { name: '素贴山', time: 4, description: '双龙寺', type: 'attraction' },
        { name: '古城', time: 3, description: '兰纳文化', type: 'attraction' },
        { name: '夜市', time: 3, description: '周日夜市', type: 'attraction' }
      ],
      restaurants: [
        { name: 'David Kitchen', time: 2, description: '创意泰国菜', type: 'restaurant', price: 'high' },
        { name: 'Huen Phen', time: 1, description: '传统泰北菜', type: 'restaurant', price: 'low' },
        { name: 'The House', time: 2, description: '网红餐厅', type: 'restaurant', price: 'medium' },
        { name: 'Riverside', time: 2, description: '河边餐厅', type: 'restaurant', price: 'medium' }
      ],
      hotels: [
        { name: '四季度假村', time: 0, description: '顶级度假', type: 'hotel', price: 'high' },
        { name: '黛兰塔维', time: 0, description: '兰纳风格', type: 'hotel', price: 'high' },
        { name: '宁曼路精品', time: 0, description: '设计酒店', type: 'hotel', price: 'medium' },
        { name: '青旅', time: 0, description: '背包客', type: 'hotel', price: 'low' }
      ]
    }
  },
  '新加坡': {
    '新加坡': {
      cities: ['新加坡'],
      attractions: [
        { name: '滨海湾花园', time: 4, description: '未来主义花园', type: 'attraction' },
        { name: '圣淘沙', time: 6, description: '度假胜地', type: 'attraction' },
        { name: '鱼尾狮公园', time: 1, description: '国家标志', type: 'attraction' },
        { name: '克拉码头', time: 2, description: '河畔餐饮', type: 'attraction' }
      ],
      restaurants: [
        { name: 'Odette', time: 3, description: '米其林三星法餐', type: 'restaurant', price: 'high' },
        { name: '了凡油鸡饭', time: 1, description: '米其林一星路边摊', type: 'restaurant', price: 'low' },
        { name: '珍宝海鲜', time: 2, description: '辣椒蟹名店', type: 'restaurant', price: 'high' },
        { name: '松发肉骨茶', time: 1, description: '人气肉骨茶', type: 'restaurant', price: 'low' }
      ],
      hotels: [
        { name: '莱佛士酒店', time: 0, description: '殖民风情传奇', type: 'hotel', price: 'high' },
        { name: '滨海湾金沙', time: 0, description: '地标无边泳池', type: 'hotel', price: 'high' },
        { name: '圣淘沙名胜世界', time: 0, description: '度假村', type: 'hotel', price: 'medium' },
        { name: '胶囊旅馆', time: 0, description: '经济选择', type: 'hotel', price: 'low' }
      ]
    }
  },
  '韩国': {
    '首尔特别市': {
      cities: ['首尔'],
      attractions: [
        { name: '景福宫', time: 3, description: '朝鲜王宫', type: 'attraction' },
        { name: 'N首尔塔', time: 3, description: '南山塔', type: 'attraction' },
        { name: '明洞', time: 4, description: '购物天堂', type: 'attraction' },
        { name: '北村韩屋', time: 2, description: '传统村落', type: 'attraction' }
      ],
      restaurants: [
        { name: 'Jungsik', time: 3, description: '米其林二星韩餐', type: 'restaurant', price: 'high' },
        { name: '土俗村参鸡汤', time: 2, description: '景福宫附近名店', type: 'restaurant', price: 'medium' },
        { name: '明洞小吃街', time: 2, description: '街头美食', type: 'restaurant', price: 'low' },
        { name: '王妃家烤肉', time: 2, description: '韩牛烤肉', type: 'restaurant', price: 'high' }
      ],
      hotels: [
        { name: '新罗酒店', time: 0, description: '顶级奢华', type: 'hotel', price: 'high' },
        { name: '四季酒店', time: 0, description: '国际五星', type: 'hotel', price: 'high' },
        { name: '明洞乐天城市', time: 0, description: '购物便利', type: 'hotel', price: 'medium' },
        { name: '民宿', time: 0, description: '韩式体验', type: 'hotel', price: 'low' }
      ]
    },
    '釜山': {
      cities: ['釜山'],
      attractions: [
        { name: '海云台', time: 3, description: '最美海滩', type: 'attraction' },
        { name: '甘川文化村', time: 3, description: '彩色房屋', type: 'attraction' }
      ],
      restaurants: [
        { name: '家母餐厅', time: 2, description: '米其林拌饭', type: 'restaurant', price: 'medium' },
        { name: '札嘎其市场', time: 2, description: '海鲜市场', type: 'restaurant', price: 'low' },
        { name: '猪肉汤饭', time: 1, description: '釜山名物', type: 'restaurant', price: 'low' },
        { name: '海云台海鲜', time: 2, description: '生鱼片', type: 'restaurant', price: 'high' }
      ],
      hotels: [
        { name: '柏悦酒店', time: 0, description: '海云台五星', type: 'hotel', price: 'high' },
        { name: '朝鲜威斯汀', time: 0, description: '市中心', type: 'hotel', price: 'high' },
        { name: '海云台酒店', time: 0, description: '海滩边', type: 'hotel', price: 'medium' },
        { name: '西面酒店', time: 0, description: '交通枢纽', type: 'hotel', price: 'low' }
      ]
    }
  }
};

// 初始化演示数据
function initDemoData() {
  const demoTrips = [
    {
      id: 1,
      title: '云南大理7日慢游',
      destination: '云南大理',
      country: '中国',
      province: '云南省',
      city: '大理白族自治州',
      days: 7,
      category: 'domestic',
      budget: 'medium',
      cover: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=800',
      authorName: '旅行者小王',
      authorAvatar: '',
      authorId: 'demo1',
      views: 1234,
      likes: 89,
      isDemo: true,
      createTime: new Date('2026-01-15').toISOString(),
      dayPlans: [
        { day: 1, title: '抵达大理', description: '从出发地飞往大理，入住酒店，晚上逛古城夜景。', attractions: ['大理古城'] },
        { day: 2, title: '洱海骑行', description: '租自行车环洱海骑行，欣赏苍山洱海美景。', attractions: ['洱海', '苍山'] },
        { day: 3, title: '苍山徒步', description: '乘坐索道上苍山，徒步玉带路，俯瞰洱海全景。', attractions: ['苍山索道', '玉带路'] },
        { day: 4, title: '喜洲古镇', description: '游览白族民居建筑群，品尝喜洲粑粑。', attractions: ['喜洲古镇', '海舌公园'] },
        { day: 5, title: '双廊镇', description: '感受渔村风情，享受慢生活。', attractions: ['双廊', '南诏风情岛'] },
        { day: 6, title: '崇圣寺三塔', description: '参观大理标志性建筑，了解南诏历史。', attractions: ['崇圣寺三塔'] },
        { day: 7, title: '返程', description: '购买特产，结束愉快的旅程。', attractions: [] }
      ]
    },
    {
      id: 2,
      title: '新疆喀纳斯环线自驾',
      destination: '新疆阿勒泰',
      country: '中国',
      province: '新疆维吾尔自治区',
      city: '阿勒泰地区',
      days: 8,
      category: 'domestic',
      budget: 'high',
      cover: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
      authorName: '环球旅行家',
      authorAvatar: '',
      authorId: 'demo2',
      views: 3456,
      likes: 234,
      isDemo: true,
      createTime: new Date('2026-01-14').toISOString(),
      dayPlans: [
        { day: 1, title: '乌鲁木齐集合', description: '抵达乌鲁木齐，租车，准备物资。', attractions: ['国际大巴扎'] },
        { day: 2, title: '天山天池', description: '游览天山天池风景区。', attractions: ['天山天池'] },
        { day: 3, title: '可可托海', description: '穿越古尔班通古特沙漠，抵达可可托海。', attractions: ['可可托海'] },
        { day: 4, title: '禾木村', description: '中国最美村庄，图瓦人村落。', attractions: ['禾木村', '白桦林'] },
        { day: 5, title: '喀纳斯湖', description: '神秘的喀纳斯湖，寻找湖怪传说。', attractions: ['喀纳斯湖', '观鱼台'] },
        { day: 6, title: '五彩滩', description: '雅丹地貌，日落时分的绚丽色彩。', attractions: ['五彩滩'] },
        { day: 7, title: '魔鬼城', description: '乌尔禾魔鬼城，风蚀地貌奇观。', attractions: ['世界魔鬼城'] },
        { day: 8, title: '返程乌鲁木齐', description: '还车，结束旅程。', attractions: [] }
      ]
    },
    {
      id: 3,
      title: '四川九寨沟深度游',
      destination: '四川九寨沟',
      country: '中国',
      province: '四川省',
      city: '阿坝藏族羌族自治州',
      days: 4,
      category: 'domestic',
      budget: 'medium',
      cover: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800',
      authorName: '山水之间',
      authorAvatar: '',
      authorId: 'demo3',
      views: 2100,
      likes: 156,
      isDemo: true,
      createTime: new Date('2026-01-13').toISOString(),
      dayPlans: [
        { day: 1, title: '成都-九寨沟', description: '成都出发，沿岷江而上，欣赏川西风光。', attractions: ['都江堰'] },
        { day: 2, title: '九寨沟一日游', description: '诺日朗瀑布、五花海、长海等精华景点。', attractions: ['诺日朗瀑布', '五花海', '长海'] },
        { day: 3, title: '黄龙风景区', description: '人间瑶池黄龙，钙化池奇观。', attractions: ['黄龙五彩池'] },
        { day: 4, title: '返回成都', description: '沿途参观汶川地震遗址。', attractions: ['汶川遗址'] }
      ]
    },
    {
      id: 4,
      title: '桂林阳朔山水甲天下',
      destination: '广西桂林',
      country: '中国',
      province: '广西壮族自治区',
      city: '桂林市',
      days: 3,
      category: 'domestic',
      budget: 'low',
      cover: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800',
      authorName: '摄影达人',
      authorAvatar: '',
      authorId: 'demo4',
      views: 890,
      likes: 67,
      isDemo: true,
      createTime: new Date('2026-01-12').toISOString(),
      dayPlans: [
        { day: 1, title: '桂林市区', description: '象鼻山、两江四湖夜景。', attractions: ['象鼻山', '两江四湖'] },
        { day: 2, title: '漓江漂流', description: '从桂林到阳朔的漓江精华段。', attractions: ['漓江', '兴坪古镇'] },
        { day: 3, title: '阳朔西街', description: '洋人街漫步，骑行十里画廊。', attractions: ['西街', '十里画廊'] }
      ]
    },
    {
      id: 5,
      title: '北京故宫长城5日游',
      destination: '北京',
      country: '中国',
      province: '北京市',
      city: '北京市',
      days: 5,
      category: 'domestic',
      budget: 'medium',
      cover: 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=800',
      authorName: '京城游客',
      authorAvatar: '',
      authorId: 'demo5',
      views: 4500,
      likes: 312,
      isDemo: true,
      createTime: new Date('2026-01-11').toISOString(),
      dayPlans: [
        { day: 1, title: '天安门-故宫', description: '天安门广场、故宫博物院深度游。', attractions: ['天安门', '故宫博物院'] },
        { day: 2, title: '颐和园-圆明园', description: '皇家园林一日游。', attractions: ['颐和园', '圆明园'] },
        { day: 3, title: '八达岭长城', description: '登长城，做好汉！', attractions: ['八达岭长城'] },
        { day: 4, title: '鸟巢-水立方', description: '奥运场馆，现代北京。', attractions: ['鸟巢', '水立方'] },
        { day: 5, title: '南锣鼓巷', description: '老北京胡同游，品尝地道小吃。', attractions: ['南锣鼓巷', '什刹海'] }
      ]
    }
  ];
  
  memoryDB.trips = [...demoTrips];
}

initDemoData();

// ==================== API 路由 ====================

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ 
    code: 200, 
    message: '服务运行正常', 
    time: new Date().toISOString(),
    version: '2.0.0'
  });
});

// 获取国家列表
app.get('/api/locations/countries', (req, res) => {
  const countries = Object.keys(LOCATION_DATA);
  res.json({ code: 200, data: countries });
});

// 获取省份列表
app.get('/api/locations/provinces', (req, res) => {
  const { country } = req.query;
  if (!country || !LOCATION_DATA[country]) {
    return res.json({ code: 400, message: '国家参数错误' });
  }
  const provinces = Object.keys(LOCATION_DATA[country]);
  res.json({ code: 200, data: provinces });
});

// 获取城市列表
app.get('/api/locations/cities', (req, res) => {
  const { country, province } = req.query;
  if (!country || !province || !LOCATION_DATA[country]?.[province]) {
    return res.json({ code: 400, message: '参数错误' });
  }
  const cities = LOCATION_DATA[country][province].cities;
  res.json({ code: 200, data: cities });
});

// 获取推荐景点、餐厅、酒店
app.get('/api/locations/pois', (req, res) => {
  const { country, province, type = 'all' } = req.query;
  
  if (!country || !province || !LOCATION_DATA[country]?.[province]) {
    return res.json({ code: 400, message: '参数错误', data: {} });
  }
  
  const location = LOCATION_DATA[country][province];
  
  const result = {};
  if (type === 'all' || type === 'attractions') {
    result.attractions = location.attractions || [];
  }
  if (type === 'all' || type === 'restaurants') {
    result.restaurants = location.restaurants || [];
  }
  if (type === 'all' || type === 'hotels') {
    result.hotels = location.hotels || [];
  }
  
  res.json({ code: 200, data: result });
});

// 微信登录
app.post('/api/auth/wechat-login', (req, res) => {
  const { code, userInfo } = req.body;
  
  if (!code) {
    return res.json({ code: 400, message: '缺少code参数' });
  }
  
  const userId = 'wx_' + Date.now();
  const user = {
    id: userId,
    openId: code,
    nickname: userInfo?.nickName || '微信用户',
    avatar: userInfo?.avatarUrl || '',
    createTime: new Date().toISOString()
  };
  
  const existingUser = memoryDB.users.find(u => u.openId === code);
  if (existingUser) {
    return res.json({
      code: 200,
      message: '登录成功',
      data: { user: existingUser, token: 'token_' + existingUser.id }
    });
  }
  
  memoryDB.users.push(user);
  
  res.json({
    code: 200,
    message: '登录成功',
    data: { user, token: 'token_' + userId }
  });
});

// 后台登录
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  
  if (username === 'admin' && password === 'admin123') {
    const user = { id: 'admin', username, nickname: '管理员' };
    return res.json({
      code: 200,
      message: '登录成功',
      data: { user, token: 'admin_token_' + Date.now() }
    });
  }
  
  res.json({ code: 401, message: '用户名或密码错误' });
});

// 获取当前用户
app.get('/api/auth/me', (req, res) => {
  const auth = req.headers.authorization;
  if (!auth) return res.json({ code: 401, message: '未登录' });
  res.json({ code: 200, data: { id: 'admin', username: 'admin', nickname: '管理员' } });
});

// 获取用户列表
app.get('/api/users', (req, res) => {
  res.json({
    code: 200,
    data: memoryDB.users.map(u => ({
      id: u.id,
      nickname: u.nickname,
      avatar: u.avatar,
      createTime: u.createTime
    }))
  });
});

// 行程列表
app.get('/api/trips', (req, res) => {
  const { page = 1, limit = 10, keyword, category, country, province } = req.query;
  
  let trips = [...memoryDB.trips];
  
  if (keyword) {
    const key = keyword.toLowerCase();
    trips = trips.filter(t => 
      t.title?.toLowerCase().includes(key) || 
      t.destination?.toLowerCase().includes(key)
    );
  }
  
  if (category && category !== 'all') {
    trips = trips.filter(t => t.category === category);
  }
  
  if (country) trips = trips.filter(t => t.country === country);
  if (province) trips = trips.filter(t => t.province === province);
  
  trips.sort((a, b) => new Date(b.createTime) - new Date(a.createTime));
  
  const start = (page - 1) * limit;
  const end = start + parseInt(limit);
  const list = trips.slice(start, end);
  
  res.json({
    code: 200,
    data: {
      list,
      pagination: {
        total: trips.length,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(trips.length / limit)
      }
    }
  });
});

// 行程详情
app.get('/api/trips/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const trip = memoryDB.trips.find(t => t.id === id);
  
  if (!trip) {
    return res.json({ code: 404, message: '行程不存在' });
  }
  
  trip.views = (trip.views || 0) + 1;
  
  res.json({ code: 200, data: trip });
});

// 创建行程
app.post('/api/trips', (req, res) => {
  const { title, destination, country, province, city, days, category, budget, cover, dayPlans, authorId, authorName, authorAvatar } = req.body;
  
  if (!title || !destination) {
    return res.json({ code: 400, message: '标题和目的地不能为空' });
  }
  
  const trip = {
    id: memoryDB.currentId.trips++,
    title,
    destination,
    country: country || '中国',
    province: province || '',
    city: city || '',
    days: days || 3,
    category: category || 'domestic',
    budget: budget || 'medium',
    cover: cover || '',
    dayPlans: dayPlans || [],
    authorId: authorId || 'anonymous',
    authorName: authorName || '匿名用户',
    authorAvatar: authorAvatar || '',
    views: 0,
    likes: 0,
    isDemo: false,
    createTime: new Date().toISOString()
  };
  
  memoryDB.trips.push(trip);
  
  res.json({ code: 200, message: '创建成功', data: trip });
});

// 删除行程
app.delete('/api/trips/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = memoryDB.trips.findIndex(t => t.id === id);
  
  if (index === -1) {
    return res.json({ code: 404, message: '行程不存在' });
  }
  
  memoryDB.trips.splice(index, 1);
  res.json({ code: 200, message: '删除成功' });
});

// 批量删除
app.post('/api/trips/batch-delete', (req, res) => {
  const { ids } = req.body;
  if (!Array.isArray(ids)) {
    return res.json({ code: 400, message: '参数错误' });
  }
  
  memoryDB.trips = memoryDB.trips.filter(t => !ids.includes(t.id));
  res.json({ code: 200, message: `已删除 ${ids.length} 个行程` });
});

// 统计数据
app.get('/api/statistics', (req, res) => {
  const totalTrips = memoryDB.trips.length;
  const totalUsers = memoryDB.users.length;
  const totalViews = memoryDB.trips.reduce((sum, t) => sum + (t.views || 0), 0);
  const totalLikes = memoryDB.trips.reduce((sum, t) => sum + (t.likes || 0), 0);
  
  const today = new Date().toDateString();
  const todayTrips = memoryDB.trips.filter(t => 
    new Date(t.createTime).toDateString() === today
  ).length;
  
  res.json({
    code: 200,
    data: { totalTrips, totalUsers, totalViews, totalLikes, todayTrips }
  });
});

// 启动服务
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`🚀 服务运行在端口 ${PORT}`);
  });
}

module.exports = app;
