/**
 * 好孕食光 · 智能菜谱拆解、山姆/盒马商超推荐与网上热门大厨做法生成引擎
 * 功能：
 * 1. 根据菜名或食材名，自动判断每个食材最适合在「山姆」还是「盒马」购买，并给出推荐理由与2人两顿精准克重；
 * 2. 根据菜名自动检索/生成网上高人气家常大厨分步做法（自动适配孕期100%全熟、少油低盐控糖标准）；
 * 3. 自动推荐热门食谱网站直达链接（下厨房高分榜、B站大厨视频、小红书家常做法）并填入链接栏。
 */

const INGREDIENT_STORE_KNOWLEDGE = [
  // ================= 山姆优先（肉禽硬货 / 蛋奶 / 干货坚果） =================
  {
    keywords: ['牛腩'],
    upgradedName: '山姆澳洲谷饲牛腩块',
    store: '山姆',
    category: '肉禽硬货',
    amount: 400,
    unit: 'g',
    ironMg: 5.8,
    calciumMg: 45,
    reason: '山姆谷饲牛腩原切无注水、肉香浓郁，适合周日/周三晚分批备货'
  },
  {
    keywords: ['牛柳', '牛里脊', '牛肉丝', '牛肉片', '滑牛肉', '黄牛肉', '牛肉'],
    upgradedName: '山姆澳洲谷饲牛里脊（牛柳）',
    store: '山姆',
    category: '肉禽硬货',
    amount: 350,
    unit: 'g',
    ironMg: 5.5,
    calciumMg: 40,
    reason: '山姆冰鲜牛里脊瘦而不柴、血红素铁极高，适合分装快炒'
  },
  {
    keywords: ['牛尾'],
    upgradedName: '山姆精选去脂牛尾段',
    store: '山姆',
    category: '肉禽硬货',
    amount: 420,
    unit: 'g',
    ironMg: 5.4,
    calciumMg: 95,
    reason: '山姆精选牛尾段胶原蛋白与铁锌丰富，炖汤红烧皆宜'
  },
  {
    keywords: ['肥牛', '牛肉卷'],
    upgradedName: '山姆澳洲谷饲肥牛卷',
    store: '山姆',
    category: '肉禽硬货',
    amount: 320,
    unit: 'g',
    ironMg: 5.2,
    calciumMg: 48,
    reason: '山姆原切谷饲肥牛卷非合成肉，孕期酸汤/金针菇卷最安心'
  },
  {
    keywords: ['排骨', '肋排', '小排', '仔排'],
    upgradedName: '山姆黑猪精修肋排',
    store: '山姆',
    category: '肉禽硬货',
    amount: 400,
    unit: 'g',
    ironMg: 4.2,
    calciumMg: 160,
    reason: '山姆黑猪肋排去血水彻底、肉质细嫩无腥味'
  },
  {
    keywords: ['红烧肉', '五花肉', '黑猪肉', '前腿肉', '梅花肉', '瘦肉', '肉丝', '肉片', '肉末', '肉饼', '猪肉'],
    upgradedName: '山姆黑猪前腿肉/去皮五花肉（瘦肉为主）',
    store: '山姆',
    category: '肉禽硬货',
    amount: 350,
    unit: 'g',
    ironMg: 4.5,
    calciumMg: 42,
    reason: '山姆散养黑猪肉肥瘦比佳、无猪腥味，适合孕期控脂补铁'
  },
  {
    keywords: ['猪蹄', '猪脚', '猪手'],
    upgradedName: '山姆黑猪切块前蹄',
    store: '山姆',
    category: '肉禽硬货',
    amount: 450,
    unit: 'g',
    ironMg: 3.8,
    calciumMg: 140,
    reason: '山姆黑猪前蹄瘦肉多油脂少，胶原蛋白丰富'
  },
  {
    keywords: ['乌鸡', '竹丝鸡'],
    upgradedName: '山姆散养泰和乌鸡（半只）',
    store: '山姆',
    category: '肉禽硬货',
    amount: 450,
    unit: 'g',
    ironMg: 4.6,
    calciumMg: 150,
    reason: '山姆冷鲜乌鸡温补气血，煲汤清润不油腻'
  },
  {
    keywords: ['老母鸡', '土鸡', '鸡汤', '鸡块', '小公鸡', '三黄鸡'],
    upgradedName: '山姆散养清远鸡/走地鸡（半只）',
    store: '山姆',
    category: '肉禽硬货',
    amount: 450,
    unit: 'g',
    ironMg: 3.6,
    calciumMg: 130,
    reason: '山姆散养走地鸡肉紧皮薄，炖汤炒鸡鲜甜不柴'
  },
  {
    keywords: ['鸡翅', '翅中'],
    upgradedName: '山姆精选冰鲜鸡翅中',
    store: '山姆',
    category: '肉禽硬货',
    amount: 350,
    unit: 'g',
    ironMg: 3.2,
    calciumMg: 65,
    reason: '山姆冰鲜鸡翅中个大饱满、无激素，适合少油香煎或焖炖'
  },
  {
    keywords: ['鸡腿', '琵琶腿', '鸡丁', '鸡柳', '鸡胸'],
    upgradedName: '山姆冰鲜去皮鸡腿肉',
    store: '山姆',
    category: '肉禽硬货',
    amount: 350,
    unit: 'g',
    ironMg: 3.4,
    calciumMg: 55,
    reason: '山姆去皮鸡腿肉高蛋白低脂，口感比鸡胸更嫩滑'
  },
  {
    keywords: ['鸡蛋', '滑蛋', '炒蛋', '蒸蛋', '炖蛋', '荷包蛋', '蛋花', '蛋'],
    upgradedName: "山姆Member's Mark有机鲜鸡蛋",
    store: '山姆',
    category: '肉禽硬货',
    amount: 4,
    unit: '个',
    ironMg: 2.8,
    calciumMg: 110,
    reason: '山姆有机鲜鸡蛋达到可生食级卫生标准（孕期仍需全熟烹制），无蛋腥味'
  },
  {
    keywords: ['牛奶', '鲜奶'],
    upgradedName: "山姆Member's Mark鲜牛奶",
    store: '山姆',
    category: '肉禽硬货',
    amount: 250,
    unit: 'ml',
    ironMg: 0.3,
    calciumMg: 260,
    reason: '山姆巴氏鲜奶钙含量高，既可直饮也可用于食材去腥增香'
  },
  {
    keywords: ['板栗', '栗子', '甘栗'],
    upgradedName: '山姆迁西去壳甘栗仁（板栗）',
    store: '山姆',
    category: '肉禽硬货',
    amount: 100,
    unit: 'g',
    ironMg: 1.5,
    calciumMg: 35,
    reason: '山姆去壳板栗仁免剥壳、粉糯香甜，炖肉煲汤极方便'
  },
  {
    keywords: ['木耳', '黑木耳'],
    upgradedName: '山姆东北秋木耳（泡发）',
    store: '山姆',
    category: '肉禽硬货',
    amount: 80,
    unit: 'g',
    ironMg: 3.5,
    calciumMg: 90,
    reason: '山姆东北小碗耳肉厚无沙，植物铁与膳食纤维丰富'
  },
  {
    keywords: ['松茸', '姬松茸', '虫草花', '茶树菇', '干香菇', '花菇'],
    upgradedName: '山姆精选高山菌菇包（姬松茸/虫草花）',
    store: '山姆',
    category: '肉禽硬货',
    amount: 80,
    unit: 'g',
    ironMg: 2.2,
    calciumMg: 60,
    reason: '山姆干货菌菇品质稳定、香气浓郁，煲汤提鲜首选'
  },

  // ================= 盒马优先（鲜活水产 / 鲜猪肝 / 豆制品 / 时令蔬菜） =================
  {
    keywords: ['猪肝'],
    upgradedName: '盒马散养黑猪鲜猪肝（当日鲜买）',
    store: '盒马',
    category: '鲜蔬豆品',
    amount: 180,
    unit: 'g',
    ironMg: 15.0,
    calciumMg: 45,
    reason: '山姆无散装鲜猪肝，推荐盒马T-1晚下单当日冷鲜配送，确保极致新鲜去腥'
  },
  {
    keywords: ['虾仁', '河虾', '手剥虾', '清炒虾'],
    upgradedName: '盒马鲜活手剥太湖河虾仁',
    store: '盒马',
    category: '水产河鲜',
    amount: 240,
    unit: 'g',
    ironMg: 2.2,
    calciumMg: 280,
    reason: '河虾仁讲究当日鲜活弹牙，盒马日日鲜手剥虾仁无保水剂更适合孕妇'
  },
  {
    keywords: ['基围虾', '明虾', '罗氏虾', '大虾', '白灼虾', '油焖虾', '虾'],
    upgradedName: '盒马鲜活基围虾/大明虾',
    store: '盒马',
    category: '水产河鲜',
    amount: 320,
    unit: 'g',
    ironMg: 2.4,
    calciumMg: 320,
    reason: '鲜活大虾由盒马氧气包活水直达，高钙高蛋白低脂'
  },
  {
    keywords: ['黄鱼', '大黄鱼', '小黄鱼'],
    upgradedName: '盒马冰鲜宁德大黄鱼（去鳞去内脏）',
    store: '盒马',
    category: '水产河鲜',
    amount: 420,
    unit: 'g',
    ironMg: 1.8,
    calciumMg: 250,
    reason: '盒马冰鲜大黄鱼宰杀干净、蒜瓣肉少刺，富含优质DHA与钙质'
  },
  {
    keywords: ['鲈鱼', '清蒸鱼', '鳜鱼', '桂鱼'],
    upgradedName: '盒马鲜活海鲈鱼/加州鲈鱼（宰杀洗净）',
    store: '盒马',
    category: '水产河鲜',
    amount: 450,
    unit: 'g',
    ironMg: 1.6,
    calciumMg: 230,
    reason: '盒马鲜活鲈鱼无肌间小刺、现杀现送，清蒸最保留DHA与鲜味'
  },
  {
    keywords: ['鱼头', '胖头鱼', '千岛湖鱼'],
    upgradedName: '盒马千岛湖有机胖头鱼头（半个）',
    store: '盒马',
    category: '水产河鲜',
    amount: 450,
    unit: 'g',
    ironMg: 1.9,
    calciumMg: 290,
    reason: '盒马鲜切有机鱼头配嫩豆腐炖汤，汤白味鲜、钙质极易吸收'
  },
  {
    keywords: ['酸菜鱼', '黑鱼', '鱼片', '水煮鱼'],
    upgradedName: '盒马鲜活黑鱼片（免浆无刺）',
    store: '盒马',
    category: '水产河鲜',
    amount: 320,
    unit: 'g',
    ironMg: 1.8,
    calciumMg: 210,
    reason: '盒马现片黑鱼片无小刺、高蛋白，适合做孕期番茄/金汤微酸开胃鱼片'
  },
  {
    keywords: ['三文鱼', '鳕鱼', '银鳕鱼'],
    upgradedName: '盒马冰鲜挪威三文鱼厚切/深海鳕鱼',
    store: '盒马',
    category: '水产河鲜',
    amount: 260,
    unit: 'g',
    ironMg: 1.5,
    calciumMg: 180,
    reason: '富含胎儿脑部发育黄金DHA，盒马冷链单片包装更方便单顿全熟香煎'
  },
  {
    keywords: ['鲍鱼', '小鲍鱼'],
    upgradedName: '盒马鲜活六头小鲍鱼（去壳洗净）',
    store: '盒马',
    category: '水产河鲜',
    amount: 6,
    unit: '只',
    ironMg: 3.2,
    calciumMg: 220,
    reason: '盒马鲜活小鲍鱼提供代宰杀去内脏服务，焖鸡炖肉补铁补锌'
  },
  {
    keywords: ['蛤蜊', '花甲', '文蛤', '蛏子', '扇贝'],
    upgradedName: '盒马吐沙净养文蛤/花甲',
    store: '盒马',
    category: '水产河鲜',
    amount: 300,
    unit: 'g',
    ironMg: 4.2,
    calciumMg: 240,
    reason: '盒马净养贝类吐沙干净，铁锌钙含量极高（务必煮至完全开口全熟）'
  },
  {
    keywords: ['百叶', '千张', '百叶结'],
    upgradedName: '盒马手工鲜百叶结/薄百叶',
    store: '盒马',
    category: '豆制品',
    amount: 180,
    unit: 'g',
    ironMg: 2.1,
    calciumMg: 260,
    reason: '江浙非转基因鲜百叶钙含量媲美牛奶，推荐盒马T-1晚鲜买'
  },
  {
    keywords: ['豆腐', '嫩豆腐', '老豆腐', '北豆腐', '内酯豆腐'],
    upgradedName: '盒马有机南豆腐/北豆腐',
    store: '盒马',
    category: '豆制品',
    amount: 300,
    unit: 'g',
    ironMg: 1.8,
    calciumMg: 240,
    reason: '盒马日日鲜有机豆腐豆香浓郁、石膏/卤水点制含钙量高'
  },
  {
    keywords: ['香干', '豆干', '素鸡', '兰花干', '油豆腐'],
    upgradedName: '盒马非转基因五香香干/手工素鸡',
    store: '盒马',
    category: '豆制品',
    amount: 200,
    unit: 'g',
    ironMg: 2.5,
    calciumMg: 280,
    reason: '浓缩豆制品是孕期植物补钙王牌，盒马冷鲜短保更放心'
  },
  {
    keywords: ['番茄', '西红柿'],
    upgradedName: '盒马沙瓤粉番茄',
    store: '盒马',
    category: '鲜蔬豆品',
    amount: 350,
    unit: 'g',
    ironMg: 0.8,
    calciumMg: 30,
    reason: '盒马自然熟沙瓤粉番茄汁多味浓，天然维C促进肉类铁吸收翻倍'
  },
  {
    keywords: ['土豆', '马铃薯'],
    upgradedName: '盒马黄心沙面土豆',
    store: '盒马',
    category: '鲜蔬豆品',
    amount: 220,
    unit: 'g',
    ironMg: 0.9,
    calciumMg: 25,
    reason: '盒马黄心土豆粉糯起沙，适合按顿鲜买炖牛腩或排骨'
  },
  {
    keywords: ['山药', '铁棍山药'],
    upgradedName: '盒马温县正宗铁棍山药',
    store: '盒马',
    category: '鲜蔬豆品',
    amount: 250,
    unit: 'g',
    ironMg: 1.1,
    calciumMg: 45,
    reason: '铁棍山药健脾养胃、低GI控糖，盒马单根净菜包装随买随炖'
  },
  {
    keywords: ['春笋', '冬笋', '竹笋', '笋'],
    upgradedName: '盒马临安鲜嫩春笋/冬笋',
    store: '盒马',
    category: '鲜蔬豆品',
    amount: 200,
    unit: 'g',
    ironMg: 1.0,
    calciumMg: 40,
    reason: '江浙时令鲜笋脆嫩清甜，盒马当季直采，焯水去草酸后极鲜美'
  },
  {
    keywords: ['芦笋'],
    upgradedName: '盒马有机鲜嫩绿芦笋',
    store: '盒马',
    category: '鲜蔬豆品',
    amount: 240,
    unit: 'g',
    ironMg: 1.4,
    calciumMg: 55,
    reason: '芦笋被誉为“天然叶酸之王”，盒马日日鲜嫩梢清炒虾仁或牛柳极佳'
  },
  {
    keywords: ['西兰花', '花椰菜', '花菜', '有机花菜'],
    upgradedName: '盒马高原有机西兰花',
    store: '盒马',
    category: '鲜蔬豆品',
    amount: 280,
    unit: 'g',
    ironMg: 1.5,
    calciumMg: 110,
    reason: '十字花科高钙高叶酸绿蔬，盒马当日鲜配营养不流失'
  },
  {
    keywords: ['鸡毛菜', '上海青', '青菜', '小青菜', '油菜'],
    upgradedName: '盒马日日鲜上海鸡毛菜',
    store: '盒马',
    category: '鲜蔬豆品',
    amount: 350,
    unit: 'g',
    ironMg: 1.8,
    calciumMg: 190,
    reason: '绿叶菜钙与叶酸极高但易打蔫，强烈建议盒马T-1晚按日买鲜菜'
  },
  {
    keywords: ['菠菜', '苋菜', '枸杞叶', '空心菜', '茼蒿', '生菜', '油麦菜', '娃娃菜', '白菜'],
    upgradedName: '盒马日日鲜有机时令绿叶菜',
    store: '盒马',
    category: '鲜蔬豆品',
    amount: 350,
    unit: 'g',
    ironMg: 2.4,
    calciumMg: 185,
    reason: '盒马日日鲜绿叶菜不隔夜，焯水去草酸后现炒保留最大叶酸'
  },
  {
    keywords: ['丝瓜', '冬瓜', '南瓜', '黄瓜', '西葫芦', '苦瓜'],
    upgradedName: '盒马本地鲜嫩瓜果时蔬',
    store: '盒马',
    category: '鲜蔬豆品',
    amount: 350,
    unit: 'g',
    ironMg: 0.8,
    calciumMg: 65,
    reason: '清润利水消肿，盒马T-1鲜买搭配虾皮或蛤蜊做汤清甜可口'
  },
  {
    keywords: ['萝卜', '白萝卜', '胡萝卜'],
    upgradedName: '盒马水果胡萝卜/甜白萝卜',
    store: '盒马',
    category: '鲜蔬豆品',
    amount: 250,
    unit: 'g',
    ironMg: 0.9,
    calciumMg: 55,
    reason: '盒马鲜切萝卜清甜无糠心，炖牛腩或排骨吸饱肉汤'
  },
  {
    keywords: ['莲藕', '藕', '茭白', '荸荠', '百合'],
    upgradedName: '盒马洪湖粉藕/太湖鲜茭白',
    store: '盒马',
    category: '鲜蔬豆品',
    amount: 280,
    unit: 'g',
    ironMg: 1.2,
    calciumMg: 50,
    reason: '江南水八仙时令鲜蔬，盒马当日鲜配口感脆嫩粉糯'
  },
  {
    keywords: ['杭椒', '青椒', '彩椒', '甜椒', '辣椒'],
    upgradedName: '盒马微甜不辣杭椒/彩椒',
    store: '盒马',
    category: '鲜蔬豆品',
    amount: 160,
    unit: 'g',
    ironMg: 0.8,
    calciumMg: 30,
    reason: '彩椒与杭椒维C含量居蔬菜之首，配牛肉快炒促铁吸收又解腻'
  },
  {
    keywords: ['口蘑', '白蘑菇', '香菇', '平菇', '金针菇', '海鮮菇', '菌菇'],
    upgradedName: '盒马鲜采白口蘑/鲜香菇',
    store: '盒马',
    category: '鲜蔬豆品',
    amount: 180,
    unit: 'g',
    ironMg: 1.3,
    calciumMg: 40,
    reason: '鲜菌菇富含天然鸟苷酸鲜味与多糖，盒马冷鲜盒装当日现做最鲜'
  },
  {
    keywords: ['毛豆', '蚕豆', '四季豆', '荷兰豆', '扁豆', '豇豆'],
    upgradedName: '盒马手剥鲜嫩毛豆仁/荷兰豆',
    store: '盒马',
    category: '鲜蔬豆品',
    amount: 220,
    unit: 'g',
    ironMg: 2.0,
    calciumMg: 120,
    reason: '鲜豆类富含植物蛋白、叶酸与铁钙，盒马手剥净菜省时省力'
  },
  {
    keywords: ['虾皮', '海米', '紫菜', '海带', '裙带菜'],
    upgradedName: '盒马淡干无盐深海虾皮/嫩海带苗',
    store: '盒马',
    category: '水产河鲜',
    amount: 30,
    unit: 'g',
    ironMg: 2.0,
    calciumMg: 280,
    reason: '天然高钙高碘提鲜神器，炒素菜或滚汤放一小把瞬间补钙翻倍'
  }
];

/**
 * 根据单个食材名称，智能判断推荐购买商超（山姆 vs 盒马 vs 自备）及理由
 */
export function recommendStoreForIngredient(rawIngName = '') {
  const name = String(rawIngName || '').trim();
  if (!name) {
    return {
      store: '山姆',
      category: '肉禽硬货',
      amount: 300,
      unit: 'g',
      upgradedName: '',
      reason: '肉禽硬货建议优先选山姆，鲜蔬水产选盒马'
    };
  }

  // 调味辅料检测
  if (/^(生姜|小葱|葱|姜|蒜|生抽|老抽|冰糖|盐|食盐|淀粉|料酒|香油|醋|胡椒)/.test(name)) {
    return {
      store: '自备',
      category: '调味辅料',
      amount: 20,
      unit: 'g',
      upgradedName: name,
      reason: '家庭厨房常备基础调味辅料'
    };
  }

  for (const item of INGREDIENT_STORE_KNOWLEDGE) {
    if (item.keywords.some((kw) => name.includes(kw))) {
      return {
        store: item.store,
        category: item.category,
        amount: item.amount,
        unit: item.unit,
        upgradedName: item.upgradedName,
        ironMg: item.ironMg,
        calciumMg: item.calciumMg,
        reason: item.reason
      };
    }
  }

  // 启发式兜底判断：含猪/牛/羊/鸡/鸭/排/肉/翅/腿/蛋/奶/栗/木耳 -> 山姆；其余鱼/虾/蟹/贝/菜/笋/瓜/豆/菇 -> 盒马
  if (/(牛|猪|羊|鸡|鸭|鹅|排骨|肉|翅|腿|蹄|蛋|奶|板栗|木耳)/.test(name) && !name.includes('猪肝')) {
    return {
      store: '山姆',
      category: '肉禽硬货',
      amount: 350,
      unit: 'g',
      upgradedName: name.startsWith('山姆') ? name : `山姆精选${name}`,
      ironMg: 4.5,
      calciumMg: 85,
      reason: '肉禽蛋奶硬货推荐山姆冷鲜采购（可随周日/周三晚分批备肉）'
    };
  }

  return {
    store: '盒马',
    category: '鲜蔬豆品',
    amount: 260,
    unit: 'g',
    upgradedName: name.startsWith('盒马') ? name : `盒马日日鲜${name}`,
    ironMg: 1.8,
    calciumMg: 165,
    reason: '时令鲜蔬/鲜活水产/豆制品推荐盒马T-1晚间按日鲜买'
  };
}

/**
 * 根据菜名智能生成完整菜谱方案（含山姆/盒马食材清单、铁钙数值、网上热门大厨分步做法、孕期叮嘱与热门菜谱链接）
 */
export function generateSmartRecipeByDishName(rawDishName = '', preferredSlotType = '') {
  const cleanName = String(rawDishName || '').trim();
  if (!cleanName) return null;

  // 1. 扫描菜名中命中的食材知识库词条
  const matchedItems = [];
  const usedUpgradedNames = new Set();

  INGREDIENT_STORE_KNOWLEDGE.forEach((entry) => {
    if (entry.keywords.some((kw) => cleanName.includes(kw))) {
      if (!usedUpgradedNames.has(entry.upgradedName)) {
        usedUpgradedNames.add(entry.upgradedName);
        matchedItems.push(entry);
      }
    }
  });

  // 2. 智能推断所属餐次分类 (slotType & category)
  let slotType = preferredSlotType || 'meat';
  let category = '补铁核心主荤';
  const isSoup = /(汤|羹|煲|饮)/.test(cleanName);
  const isSpicyOrSour = /(酸汤|酸菜|番茄|茄汁|糖醋|黑椒|杭椒|椒|开胃|小炒|爆)/.test(cleanName);
  const hasMeat = matchedItems.some((i) => i.store === '山姆' && !/(鸡蛋|牛奶|板栗|木耳|菌菇)/.test(i.upgradedName));
  const hasSeafoodOrBean = matchedItems.some(
    (i) => i.category === '水产河鲜' || i.category === '豆制品' || i.upgradedName.includes('鸡蛋')
  );

  if (isSoup) {
    slotType = 'soup';
    category = '滋补靓汤';
  } else if (hasMeat || cleanName.includes('猪肝')) {
    slotType = 'meat';
    category = '补铁核心主荤';
  } else if (hasSeafoodOrBean) {
    slotType = 'semi';
    category = isSpicyOrSour ? '适度重口开胃下饭菜' : '补钙高蛋白水产/豆蛋';
  } else if (isSpicyOrSour) {
    slotType = 'semi';
    category = '适度重口开胃下饭菜';
  } else if (matchedItems.length > 0 && matchedItems.every((i) => i.category === '鲜蔬豆品')) {
    slotType = 'veg';
    category = '江浙时令绿叶/高钙素菜';
  }

  // 3. 构建黄金「山姆 + 盒马」食材配比清单（2人中晚两顿份量）
  const ingredients = [];

  if (matchedItems.length > 0) {
    matchedItems.slice(0, 3).forEach((item) => {
      ingredients.push({
        name: item.upgradedName,
        amount: item.amount,
        unit: item.unit,
        category: item.category,
        store: item.store,
        recommendReason: item.reason
      });
    });
  } else {
    // 若菜名是特殊私房名，按启发式拆分或直接归类
    const fallbackRec = recommendStoreForIngredient(cleanName);
    ingredients.push({
      name: fallbackRec.upgradedName,
      amount: fallbackRec.amount,
      unit: fallbackRec.unit,
      category: fallbackRec.category,
      store: fallbackRec.store,
      recommendReason: fallbackRec.reason
    });
  }

  // 如果只有 1 项主食材，自动根据餐次智能搭配 1 项黃金营养辅料（形成山姆+盒马互补）
  if (ingredients.length === 1) {
    const primary = ingredients[0];
    if (primary.store === '山姆' && slotType === 'meat') {
      ingredients.push({
        name: '盒马温县铁棍山药/水果胡萝卜（配菜吸汁）',
        amount: 200,
        unit: 'g',
        category: '鲜蔬豆品',
        store: '盒马',
        recommendReason: '盒马鲜切根茎蔬菜与山姆肉类同炖，荤素均衡解腻'
      });
    } else if (slotType === 'soup') {
      ingredients.push({
        name: '盒马温县铁棍山药/有机嫩豆腐',
        amount: 220,
        unit: 'g',
        category: '鲜蔬豆品',
        store: '盒马',
        recommendReason: '盒马日日鲜配菜入汤，提升汤品钙含量与清甜度'
      });
    } else if (slotType === 'veg') {
      ingredients.push({
        name: '盒马淡干无盐深海虾皮（提鲜补钙）',
        amount: 15,
        unit: 'g',
        category: '水产河鲜',
        store: '盒马',
        recommendReason: '素菜加一小把无盐虾皮或蒜末同炒，钙含量翻倍'
      });
    } else {
      ingredients.push({
        name: '盒马有机鲜芦笋/白口蘑（时令鲜配）',
        amount: 180,
        unit: 'g',
        category: '鲜蔬豆品',
        store: '盒马',
        recommendReason: '盒马T-1晚鲜配时蔬，补充天然叶酸与维生素C'
      });
    }
  }

  // 加上葱姜蒜家常去腥调味辅料
  ingredients.push({
    name: '生姜片、小葱与低钠生抽',
    amount: 20,
    unit: 'g',
    category: '调味辅料',
    store: '自备',
    recommendReason: '家庭常备去腥提鲜辅料'
  });

  // 4. 计算营养指标与醒目营养标签
  const rawIron = matchedItems.reduce((sum, i) => sum + (i.ironMg || 2.0), 0) || (slotType === 'meat' ? 6.0 : 2.8);
  const rawCalcium =
    matchedItems.reduce((sum, i) => sum + (i.calciumMg || 100), 0) ||
    (slotType === 'semi' || slotType === 'veg' ? 250 : 120);

  const ironMg = Number(Math.min(16.5, Math.max(2.2, rawIron + 1.2)).toFixed(1));
  const calciumMg = Math.round(Math.min(480, Math.max(65, rawCalcium + 65)));
  const prepTimeMinutes = isSoup ? 50 : /(炖|焖|红烧|煲)/.test(cleanName) ? 45 : 20;

  const nutritionBadges = [];
  if (ironMg >= 4.2 || slotType === 'meat') nutritionBadges.push('🩸 高能补铁');
  if (calciumMg >= 160 || slotType === 'semi' || slotType === 'veg' || slotType === 'soup') {
    nutritionBadges.push('🦴 高钙好吸收');
  }
  if (isSpicyOrSour || category === '适度重口开胃下饭菜') {
    nutritionBadges.push('🌶️ 开胃解馋');
  }
  if (nutritionBadges.length === 0) {
    nutritionBadges.push('🩸 高能补铁', '🦴 高钙好吸收');
  }

  // 5. 根据烹饪技法智能生成网上高赞大厨分步做法（孕期安全改良版）
  const mainIngNames = ingredients
    .filter((i) => i.store !== '自备')
    .map((i) => i.name.replace(/^(山姆|盒马)(Member's Mark|散养|精选|澳洲谷饲|澳洲|有机|手工|日日鲜|鲜活|冰鲜)?/g, ''))
    .join('与');

  let steps = '';
  let nannyNote = '';
  let twoMealGuide = '';

  if (isSoup) {
    steps =
      `1. 【预处理去腥】将${mainIngNames}洗净切块；肉禽类冷水下锅加姜片焯水3分钟，务必用温热水冲洗干净浮沫沥干。\n` +
      `2. 【文火慢煲】转入砂锅加足量开水与姜片，大火烧开后转小火慢炖35分钟，用撇油勺彻底撇净表层浮油。\n` +
      `3. 【配菜合炖】下入配菜继续炖煮10~15分钟至软糯入味，出锅前仅加少许低钠盐调味即可。`;
    twoMealGuide = `中午一锅煲好孕妇+妈妈2人中晚两顿份量；晚饭直接取出一半原汤复热，清润省心。`;
    nannyNote = `孕期煲汤红线：喝汤前务必用撇油勺撇净表层油脂（防孕期长胖与高血脂），少盐不放味精，食材100%炖透。`;
  } else if (/(清蒸|蒸)/.test(cleanName)) {
    steps =
      `1. 【改刀去腥】将${mainIngNames}洗净改花刀，铺上姜丝葱段（孕期不用料酒或仅用柠檬片/葱姜水去腥）。\n` +
      `2. 【沸水入锅】蒸锅水大开后放入食材，大火足汽蒸10~12分钟至中心100%熟透，倒掉盘中腥汤。\n` +
      `3. 【激香调味】重新铺上细葱丝，淋入一勺热亚麻籽油激香，再沿盘边淋入2勺蒸鱼豉油即可。`;
    twoMealGuide = `清蒸菜讲究极致鲜嫩，阿姨可中午蒸一盘、晚饭前现蒸另一份（10分钟即熟）。`;
    nannyNote = `鱼虾水产蒸制务必确认中心骨肉完全熟透无血丝；倒掉蒸出的底汤是去腥关键。`;
  } else if (/(炖|焖|红烧|煲)/.test(cleanName)) {
    steps =
      `1. 【焯水煸香】${mainIngNames}切块；肉类冷水下锅焯水后用温水洗净，入锅小火煸出多余油脂并倒出多余油分。\n` +
      `2. 【浓汤慢焖】下葱姜、低钠生抽、少许老抽翻炒上色，冲入足量开水，盖盖小火慢焖30分钟至肉质酥烂。\n` +
      `3. 【收汁入味】放入配菜续焖12分钟，大火微收浓汤汁即可出锅（留少许汤汁拌饭或晚间复热）。`;
    twoMealGuide = `最适合中午一锅焖炖好2人中晚两顿份量；盛出一半留作晚饭带汤复热5分钟，晚间更入味。`;
    nannyNote = `孕期红烧焖炖控糖控油：冰糖用量减至平时的1/3，先煸出肥油倒掉；焯水后切忌冲冷水以免肉质发柴。`;
  } else {
    steps =
      `1. 【切配抓浆】将${mainIngNames}洗净切配；肉类/虾仁加葱姜水、少许低钠生抽与淀粉抓匀锁水，蔬菜沸水焯烫30秒断生沥干。\n` +
      `2. 【温油滑炒】热锅少油下姜蒜爆香，先下主料大火快速滑炒至变色断生。\n` +
      `3. 【合炒全熟】倒入配菜与少许温水/碗汁大火合炒均匀，确保食材100%彻底熟透后少盐出锅。`;
    twoMealGuide = `阿姨中午切配好中晚两顿食材（晚饭份冷藏保鲜）；中午现炒一盘，晚饭前3分钟大火快炒另一盘，保持翠绿鲜嫩。`;
    nannyNote = `孕期快炒菜严禁外熟里生：肉片/猪肝/虾仁必须炒至中心100%变色全熟；绿叶菜现炒现吃不隔夜。`;
  }

  // 6. 生成网上热门食谱网站与大厨视频链接推荐
  const baseSearchName = cleanName.replace(/（.*?）|\(.*?\)/g, '').trim();
  const encodedDish = encodeURIComponent(baseSearchName);
  const encodedChef = encodeURIComponent(`${baseSearchName} 大厨家常做法`);
  const encodedPreg = encodeURIComponent(`${baseSearchName} 孕妇营养做法`);

  const recommendedLinks = [
    {
      platform: '下厨房 · 高分热门榜',
      badge: '🔥 10万+做过图文步骤',
      url: `https://www.xiachufang.com/search/?keyword=${encodedDish}`
    },
    {
      platform: 'B站 · 名厨分步视频',
      badge: '🎬 王刚/老饭骨大厨精讲',
      url: `https://search.bilibili.com/all?keyword=${encodedChef}`
    },
    {
      platform: '小红书 · 孕期控糖少油版',
      badge: '🤰 孕妈营养师实拍',
      url: `https://www.xiaohongshu.com/search_result?keyword=${encodedPreg}`
    }
  ];

  return {
    name: cleanName,
    slotType,
    category,
    nutritionBadges,
    ironMg,
    calciumMg,
    prepTimeMinutes,
    ingredients,
    steps,
    nannyNote,
    twoMealGuide,
    chefUrl: recommendedLinks[0].url,
    recommendedLinks
  };
}
