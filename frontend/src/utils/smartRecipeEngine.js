/**
 * 好孕食光 · 智能菜谱拆解、山姆/盒马商超推荐与网上热门大厨做法生成引擎
 * 功能：
 * 1. 内置江浙沪本帮与全国各地热门特色菜专属菜谱库 + 通用食材商超知识库；
 * 2. 当用户输入任意菜品名称时，实时自动推荐「山姆 vs 盒马」食材配比，并生成 3 套可选相关做法方案：
 *    - 方案一：🤰 孕期少油控糖·100%全熟营养做法（默认自动填入）
 *    - 方案二：👨‍🍳 正宗大厨招牌·浓香入味传统做法
 *    - 方案三：⚡ 阿姨省心快手·一次备菜管两顿做法
 * 3. 自动生成下厨房高分榜、B站大厨精讲视频、小红书孕妈食谱三大直达链接。
 */

const SPECIALTY_DISH_RECIPES = [
  {
    matchKeywords: ['四喜烤麸', '本帮四喜烤麸', '蜜汁烤麸'],
    slotType: 'semi',
    category: '补钙高蛋白水产/豆蛋',
    ironMg: 4.6,
    calciumMg: 260,
    prepTimeMinutes: 35,
    nutritionBadges: ['🦴 高钙好吸收', '🩸 高能补铁'],
    ingredients: [
      {
        name: '盒马日日鲜鲜烤麸',
        amount: 250,
        unit: 'g',
        category: '豆制品',
        store: '盒马',
        recommendReason: '鲜烤麸高蛋白高植物铁钙，焯水挤压去酸后吸汁极佳'
      },
      {
        name: '山姆精选干香菇与东北黑木耳（泡发）',
        amount: 100,
        unit: 'g',
        category: '肉禽硬货',
        store: '山姆',
        recommendReason: '山姆干香菇与秋木耳肉厚香气足，补铁润燥'
      },
      {
        name: '山姆精选干黄花菜（金针菜）与去皮熟花生米',
        amount: 80,
        unit: 'g',
        category: '肉禽硬货',
        store: '山姆',
        recommendReason: '正宗四喜烤麸标配辅料，黄花菜焯水后同焖香气浓郁'
      }
    ],
    steps:
      '1. 【烤麸焯水去酸】鲜烤麸切小方块，冷水下锅煮沸3分钟，捞出用流水反复挤压冲洗干净酸味并攥干；香菇、黑木耳、黄花菜泡发洗净（黄花菜去硬蒂沸水焯烫）。\n' +
      '2. 【少油煎香】锅中放少许油，下烤麸块中小火翻炒至表层微黄发紧盛出。\n' +
      '3. 【四喜同焖】锅留底油爆香八角1颗与姜片，下香菇、木耳、黄花菜、花生米与烤麸，加生抽、老抽、少许冰糖和温水，小火慢焖25分钟至汤汁浓稠收汁。',
    nannyNote:
      '本帮名菜孕期控糖版：冰糖减半，黄花菜务必用干品泡发并彻底焯熟；烤麸吸满菌菇汁开胃又补铁钙。',
    twoMealGuide: '中午一次焖好两顿份量；冷吃热吃皆宜，晚饭可直接上桌或微热。'
  },
  {
    matchKeywords: ['地三鲜', '少油地三鲜'],
    slotType: 'veg',
    category: '江浙时令绿叶/高钙素菜',
    ironMg: 2.4,
    calciumMg: 120,
    prepTimeMinutes: 20,
    nutritionBadges: ['🥬 经典家常', '🌶️ 开胃解馋'],
    ingredients: [
      {
        name: '盒马日日鲜紫皮长茄子',
        amount: 250,
        unit: 'g',
        category: '鲜蔬豆品',
        store: '盒马',
        recommendReason: '盒马鲜嫩紫皮茄子皮薄肉细，富含花青素与维生素P'
      },
      {
        name: '盒马黄心沙面土豆',
        amount: 200,
        unit: 'g',
        category: '鲜蔬豆品',
        store: '盒马',
        recommendReason: '黄心土豆煎熟后外焦里糯'
      },
      {
        name: '盒马微甜青椒/杭椒',
        amount: 120,
        unit: 'g',
        category: '鲜蔬豆品',
        store: '盒马',
        recommendReason: '补充丰富天然维生素C，解腻提香'
      }
    ],
    steps:
      '1. 【切块免油炸预处理】茄子切滚刀块撒少许干淀粉抓匀锁水（防吸油）；土豆切滚刀块，青椒去籽切块。\n' +
      '2. 【少油半煎熟】平底锅少油先将土豆块煎至表面金黄熟透，再下茄子块中小火煎软（比传统宽油炸减少80%油脂）。\n' +
      '3. 【蒜香碗汁合炒】下入青椒块与蒜末翻炒断生，淋入碗汁（2勺生抽、半勺蚝油、少许淀粉水），大火翻炒均匀挂汁出锅。',
    nannyNote: '孕期做地三鲜严禁重油深炸，采用“茄子拍薄粉平底锅少油煎软”法，好吃不腻且控脂。',
    twoMealGuide: '快手时蔬建议现炒现吃，阿姨可中午切配好两顿份量分次快炒。'
  },
  {
    matchKeywords: ['宫保鸡丁'],
    slotType: 'meat',
    category: '补铁核心主荤',
    ironMg: 4.2,
    calciumMg: 135,
    prepTimeMinutes: 20,
    nutritionBadges: ['🌶️ 开胃解馋', '🩸 高能补铁'],
    ingredients: [
      {
        name: '山姆冰鲜去皮鸡腿肉',
        amount: 320,
        unit: 'g',
        category: '肉禽硬货',
        store: '山姆',
        recommendReason: '山姆去皮鸡腿肉切丁滑炒比鸡胸肉更嫩滑多汁'
      },
      {
        name: '盒马水果胡萝卜与黄瓜丁',
        amount: 160,
        unit: 'g',
        category: '鲜蔬豆品',
        store: '盒马',
        recommendReason: '清爽脆嫩配菜，补充胡萝卜素与膳食纤维'
      },
      {
        name: '山姆精选去皮熟花生米与大葱段',
        amount: 70,
        unit: 'g',
        category: '肉禽硬货',
        store: '山姆',
        recommendReason: '出锅前加入脆花生米增香补蛋白'
      }
    ],
    steps:
      '1. 【鸡丁码味】鸡腿肉去皮切方丁，加葱姜水、半勺生抽、少许淀粉抓匀锁水；胡萝卜丁沸水焯烫1分钟，大葱切小段。\n' +
      '2. 【调小荔枝口碗汁】碗中放2勺生抽、2勺香醋、半勺白糖、半勺淀粉与2勺清水调匀。\n' +
      '3. 【急火快炒】热锅温油下鸡丁滑炒至100%全熟变白，下姜蒜、葱段、胡萝卜黄瓜丁翻炒，淋入碗汁大火收浓，最后倒入熟花生米翻匀出锅。',
    nannyNote: '孕期宫保鸡丁免放干辣椒花椒呛锅，靠小荔枝口酸甜酱汁开胃下饭，鸡丁务必炒至中心全熟。',
    twoMealGuide: '阿姨中午切好两顿鸡丁与配菜丁；分中晚两次现炒，花生米出锅前再放保持香脆。'
  },
  {
    matchKeywords: ['松鼠桂鱼', '松鼠鳜鱼', '清蒸桂鱼', '清蒸鳜鱼'],
    slotType: 'semi',
    category: '补钙高蛋白水产/豆蛋',
    ironMg: 3.2,
    calciumMg: 260,
    prepTimeMinutes: 30,
    nutritionBadges: ['🦴 高钙好吸收', '🌶️ 开胃解馋'],
    ingredients: [
      {
        name: '盒马鲜活鳜鱼（桂鱼）',
        amount: 500,
        unit: 'g',
        category: '水产河鲜',
        store: '盒马',
        recommendReason: '盒马鲜活鳜鱼蒜瓣肉无小刺，高蛋白富含DHA'
      },
      {
        name: '盒马沙瓤粉番茄（熬天然茄汁）与青豆仁',
        amount: 250,
        unit: 'g',
        category: '鲜蔬豆品',
        store: '盒马',
        recommendReason: '用鲜番茄熬制天然茄汁代替高糖番茄沙司'
      },
      {
        name: '山姆精选熟松子仁',
        amount: 30,
        unit: 'g',
        category: '肉禽硬货',
        store: '山姆',
        recommendReason: '点缀提香、补充孕期优质坚果不饱和脂肪酸'
      }
    ],
    steps:
      '1. 【改刀去腥】鲜活鳜鱼宰杀洗净切花刀，用葱姜水浸渍10分钟去腥沥干。\n' +
      '2. 【少油煎蒸代重油炸】孕期健康改良：拍薄层玉米淀粉，用平底锅少油煎定型或入沸水蒸锅大火蒸10分钟至100%全熟。\n' +
      '3. 【鲜茄松子浇汁】另起锅将去皮番茄丁炒化出红沙，加少许香醋、生抽、焯熟青豆仁与水淀粉熬成天然酸甜茄汁，浇在鱼身上撒熟松子仁即可。',
    nannyNote: '传统松鼠桂鱼重油重糖，孕期改用“少油煎蒸+鲜番茄熬汁”，既保留江南名菜酸甜松子果香，又控糖零油腻！',
    twoMealGuide: '鱼肉鲜嫩少刺，建议中午现做现吃，晚饭可搭配同日炖汤。'
  },
  {
    matchKeywords: ['响油鳝丝', '清炒鳝丝'],
    slotType: 'meat',
    category: '补铁核心主荤',
    ironMg: 8.5,
    calciumMg: 210,
    prepTimeMinutes: 20,
    nutritionBadges: ['🩸 高能补铁', '🦴 高钙好吸收'],
    ingredients: [
      {
        name: '盒马鲜活现划去骨黄鳝丝',
        amount: 300,
        unit: 'g',
        category: '水产河鲜',
        store: '盒马',
        recommendReason: '黄鳝是江浙传统孕期补血补铁佳品，盒马当日鲜划去骨最放心'
      },
      {
        name: '盒马太湖鲜茭白丝/春笋丝',
        amount: 150,
        unit: 'g',
        category: '鲜蔬豆品',
        store: '盒马',
        recommendReason: '鲜甜茭白丝或笋丝与鳝丝同炒，爽口解腻'
      }
    ],
    steps:
      '1. 【沸水烫鳝去黏液】鲜划鳝丝放入加了姜片和少许香醋的沸水中焯烫30秒，捞出沥干去除表面黏液与土腥味；茭白切细丝焯水。\n' +
      '2. 【浓汁焖烧】热锅温油爆香姜丝，下鳝丝与茭白丝大火翻炒，加生抽、少许老抽和半碗开水焖煮3分钟至100%熟透入味，勾薄芡装盘。\n' +
      '3. 【蒜香点睛】中间撒上一小撮蒜末、葱花与少许白胡椒粉，淋1勺热亚麻籽油激香即可。',
    nannyNote: '黄鳝必须选用当日鲜活现划的，且下锅前先用沸水加姜醋焯烫去黏液，焖煮确保100%熟透。',
    twoMealGuide: '15分钟快手江南补铁名菜，适合中晚两顿合餐食用。'
  },
  {
    matchKeywords: ['萝卜丝鲫鱼汤', '鲫鱼豆腐汤', '奶白鲫鱼汤'],
    slotType: 'soup',
    category: '滋补靓汤',
    ironMg: 3.2,
    calciumMg: 340,
    prepTimeMinutes: 40,
    nutritionBadges: ['🍲 浓白鲜汤', '🦴 高钙好吸收'],
    ingredients: [
      {
        name: '盒马鲜活鲫鱼（宰杀去黑膜）',
        amount: 450,
        unit: 'g',
        category: '水产河鲜',
        store: '盒马',
        recommendReason: '盒马鲜活鲫鱼现杀去腮去内脏，熬汤极鲜且高钙'
      },
      {
        name: '盒马甜白萝卜丝/有机嫩豆腐',
        amount: 250,
        unit: 'g',
        category: '鲜蔬豆品',
        store: '盒马',
        recommendReason: '白萝卜丝清甜顺气去腥，嫩豆腐提升汤品钙含量'
      },
      {
        name: "山姆Member's Mark有机鲜鸡蛋（煎荷包蛋冲汤）",
        amount: 2,
        unit: '个',
        category: '肉禽硬货',
        store: '山姆',
        recommendReason: '加两个煎全熟荷包蛋同煮，汤色瞬间雪白浓香'
      }
    ],
    steps:
      '1. 【去黑膜煎鱼】鲜鲫鱼彻底洗净腹内黑膜沥干；平底锅少油先煎2个全熟荷包蛋，再用底油将鲫鱼两面煎至微黄。\n' +
      '2. 【沸水冲出奶白汤】加入姜片，直接冲入滚烫的开水（汤色瞬间变奶白），放入荷包蛋大火煮10分钟，转中小火炖15分钟。\n' +
      '3. 【滤刺下萝卜丝】孕期防鱼刺妙招：用细漏勺将鱼汤过滤到砂锅中（或将整鱼装入煲汤袋），下入白萝卜丝/嫩豆腐块再煮10分钟至软透，少盐撒葱花出锅。',
    nannyNote: '鲫鱼小刺较多，阿姨煲汤时强烈建议使用煲汤隔渣袋装鱼，或炖好后用细网漏勺过滤鱼汤再下萝卜丝豆腐，让孕妇大口喝汤吃荷包蛋完全不怕卡刺！',
    twoMealGuide: '中午一锅煲好滤净鱼刺，盛出一半留晚饭直接复热。'
  },
  {
    matchKeywords: ['腌笃鲜', '春笋咸肉百叶结'],
    slotType: 'soup',
    category: '滋补靓汤',
    ironMg: 4.8,
    calciumMg: 310,
    prepTimeMinutes: 60,
    nutritionBadges: ['🍲 江南头牌鲜汤', '🦴 高钙好吸收', '🩸 高能补铁'],
    ingredients: [
      {
        name: '山姆黑猪精修肋排',
        amount: 350,
        unit: 'g',
        category: '肉禽硬货',
        store: '山姆',
        recommendReason: '山姆黑猪肋排代替传统重盐咸肉为主料，鲜美且大幅降低亚硝酸盐'
      },
      {
        name: '盒马临安鲜嫩春笋/冬笋',
        amount: 220,
        unit: 'g',
        category: '鲜蔬豆品',
        store: '盒马',
        recommendReason: '盒马当季鲜笋滚刀切块，焯水去草酸后脆嫩清甜'
      },
      {
        name: '盒马手工鲜百叶结',
        amount: 160,
        unit: 'g',
        category: '豆制品',
        store: '盒马',
        recommendReason: '盒马非转基因鲜百叶结吸饱排骨笋汤，高钙易消化'
      },
      {
        name: '山姆黑猪去皮五花肉（或少许低盐火腿提鲜）',
        amount: 60,
        unit: 'g',
        category: '肉禽硬货',
        store: '山姆',
        recommendReason: '仅用少量提味，避免传统腌腊肉高盐负担'
      }
    ],
    steps:
      '1. 【排骨焯水笋去涩】黑猪肋排冷水下锅加姜片焯水3分钟，温水洗净；鲜笋切滚刀块沸水焯烫2分钟去除草酸沥干；百叶结烫1分钟去豆腥。\n' +
      '2. 【浓白汤底慢笃】砂锅中放入排骨、少许提鲜肉片与姜结，一次性冲入足量开水，大火烧开撇净浮油后转小火慢炖35分钟至汤色微白。\n' +
      '3. 【合入鲜笋百叶结】下入焯好水的鲜笋块与百叶结，继续小火慢笃15分钟，出锅前撒小葱花、仅加极少许盐即可。',
    nannyNote:
      '孕期改良版腌笃鲜红线：传统做法咸肉过咸且含亚硝酸盐，孕期改用90%山姆鲜黑猪肋排+极少许火腿/五花提鲜，鲜笋务必先沸水焯烫去草酸以免影响钙吸收！',
    twoMealGuide:
      '中午砂锅一次炖好2人中晚两顿份量；晚饭直接原锅复热，百叶结与春笋更入味。'
  },
  {
    matchKeywords: ['罗宋汤', '本帮罗宋汤', '牛肉蔬菜汤'],
    slotType: 'soup',
    category: '滋补靓汤',
    ironMg: 6.5,
    calciumMg: 145,
    prepTimeMinutes: 55,
    nutritionBadges: ['🩸 高能补铁', '🍅 维C促铁吸收', '🌶️ 开胃解馋'],
    ingredients: [
      {
        name: '山姆澳洲谷饲牛腩块',
        amount: 350,
        unit: 'g',
        category: '肉禽硬货',
        store: '山姆',
        recommendReason: '山姆原切谷饲牛腩慢炖出浓郁肉汤，血红素铁极丰富'
      },
      {
        name: '盒马沙瓤粉番茄（去皮）',
        amount: 400,
        unit: 'g',
        category: '鲜蔬豆品',
        store: '盒马',
        recommendReason: '用真番茄炒出红油沙汁代替高糖番茄沙司，天然维C促铁吸收'
      },
      {
        name: '盒马黄心土豆与水果胡萝卜',
        amount: 240,
        unit: 'g',
        category: '鲜蔬豆品',
        store: '盒马',
        recommendReason: '盒马鲜配土豆胡萝卜切丁炖至起沙，增加汤体浓郁度'
      },
      {
        name: '盒马有机圆包菜（卷心菜）与洋葱',
        amount: 200,
        unit: 'g',
        category: '鲜蔬豆品',
        store: '盒马',
        recommendReason: '本帮罗宋汤灵魂配菜，自然回甜富含膳食纤维'
      }
    ],
    steps:
      '1. 【牛腩清炖】牛腩切小块冷水焯水后温水洗净，加开水与姜片先慢炖35分钟至八分酥烂，撇去表层牛油。\n' +
      '2. 【鲜茄炒沙】另起锅少油炒香洋葱丁与去皮番茄丁至化沙出红汁，倒入土豆丁、胡萝卜丁翻炒后合入牛腩原汤中续炖15分钟。\n' +
      '3. 【包菜收尾】最后放入手撕包菜片煮5分钟至软甜，加少许低钠盐与黑胡椒碎即可（无需炒面粉糊，更控糖健康）。',
    nannyNote:
      '孕期本帮罗宋汤改良重点：不用红肠、不放黄油炒面粉、少放市售高糖番茄酱，全靠沙瓤粉番茄与牛腩原汤炖出酸甜浓郁口感，补铁又控糖！',
    twoMealGuide:
      '中午一锅煲好两顿份量；晚饭复热时可加两勺鲜牛奶增加奶香与钙质。'
  },
  {
    matchKeywords: ['狮子头', '红烧狮子头', '清炖狮子头', '四喜丸子'],
    slotType: 'meat',
    category: '补铁核心主荤',
    ironMg: 5.8,
    calciumMg: 165,
    prepTimeMinutes: 50,
    nutritionBadges: ['🩸 高能补铁', '🦴 高钙好吸收'],
    ingredients: [
      {
        name: '山姆黑猪前腿肉（三肥七瘦细切粗斩）',
        amount: 380,
        unit: 'g',
        category: '肉禽硬货',
        store: '山姆',
        recommendReason: '山姆黑猪前腿肉胶质足且不肥腻，适合做三肥七瘦孕期狮子头'
      },
      {
        name: '盒马洪湖粉藕丁/马蹄（荸荠）碎',
        amount: 100,
        unit: 'g',
        category: '鲜蔬豆品',
        store: '盒马',
        recommendReason: '加入脆藕丁或熟马蹄碎解腻增脆，口感松软不死实'
      },
      {
        name: "山姆Member's Mark有机鲜鸡蛋",
        amount: 1,
        unit: '个',
        category: '肉禽硬货',
        store: '山姆',
        recommendReason: '山姆有机鸡蛋清上浆锁住肉汁'
      },
      {
        name: '盒马日日鲜上海青/娃娃菜（垫底吸汁）',
        amount: 250,
        unit: 'g',
        category: '鲜蔬豆品',
        store: '盒马',
        recommendReason: '盒马鲜嫩娃娃菜或上海青垫底同炖，荤素一锅出'
      }
    ],
    steps:
      '1. 【细切粗斩上劲】黑猪前腿肉去皮细切粗斩成石榴粒大小，加入细碎藕丁、葱姜水、1个鸡蛋、少许低钠生抽与淀粉，顺时针摔打上劲团成4个大肉圆。\n' +
      '2. 【少油煎定型（免油炸）】平底锅刷薄油将肉圆表面煎至微黄定型（代替传统重油深炸，健康少油）。\n' +
      '3. 【菜叶盖顶慢炖】砂锅底铺娃娃菜，放入狮子头，加开水与少许生抽老抽，上面盖一层菜叶小火慢炖30分钟至中心100%熟透软嫩。',
    nannyNote:
      '孕期狮子头严禁宽油炸制，改用“平底锅少油微煎定型+砂锅慢炖30分钟”，既不油腻又能确保大肉圆中心100%彻底熟透！',
    twoMealGuide:
      '一次团好4个狮子头一锅炖熟；中午吃2个，晚饭留2个带汤复热并现烫青菜。'
  },
  {
    matchKeywords: ['西湖牛肉羹', '牛肉羹'],
    slotType: 'soup',
    category: '滋补靓汤',
    ironMg: 5.2,
    calciumMg: 210,
    prepTimeMinutes: 20,
    nutritionBadges: ['🩸 高能补铁', '🦴 高钙好吸收'],
    ingredients: [
      {
        name: '山姆澳洲谷饲牛里脊（切细粒）',
        amount: 220,
        unit: 'g',
        category: '肉禽硬货',
        store: '山姆',
        recommendReason: '山姆牛里脊无筋膜，剁成米粒大小做羹滑嫩易消化'
      },
      {
        name: '盒马有机内酯嫩豆腐',
        amount: 300,
        unit: 'g',
        category: '豆制品',
        store: '盒马',
        recommendReason: '盒马日日鲜嫩豆腐切细丁，补钙且入口即化'
      },
      {
        name: '盒马鲜采白口蘑/鲜香菇丁',
        amount: 100,
        unit: 'g',
        category: '鲜蔬豆品',
        store: '盒马',
        recommendReason: '鲜菌菇丁为牛肉羹提供天然鲜甜味'
      },
      {
        name: "山姆Member's Mark有机鲜鸡蛋（取蛋清）",
        amount: 2,
        unit: '个',
        category: '肉禽硬货',
        store: '山姆',
        recommendReason: '最后淋入蛋清推成云朵状蛋花，务必煮沸至蛋花全熟'
      }
    ],
    steps:
      '1. 【备料焯水】牛里脊切细米粒浸洗血水后加葱姜水抓匀；嫩豆腐与鲜香菇切小细丁，沸水下香菇丁与豆腐丁焯烫1分钟。\n' +
      '2. 【滑熟牛肉】锅中加足量清水烧开，下入香菇丁、豆腐丁，转中小火倒入牛肉粒迅速用勺背推散，煮3分钟至牛肉粒100%变色熟透并撇去浮沫。\n' +
      '3. 【勾薄芡淋蛋花】淋入少许红薯水淀粉勾薄芡，倒入打散的鸡蛋清轻轻推成全熟蛋花，撒少许香菜末/葱花与几滴香油出锅。',
    nannyNote:
      '杭州名菜孕期版：勾芡宜薄不宜厚（控糖），淋入蛋清后务必再煮沸1分钟确保蛋清与牛肉末100%全熟！',
    twoMealGuide:
      '15分钟快手靓汤，牛肉末与豆腐极易消化，非常适合孕妈胃口不佳时开胃补铁补钙。'
  },
  {
    matchKeywords: ['黄焖鸡', '香菇炖鸡', '板栗烧鸡', '小鸡炖蘑菇'],
    slotType: 'meat',
    category: '补铁核心主荤',
    ironMg: 4.9,
    calciumMg: 155,
    prepTimeMinutes: 35,
    nutritionBadges: ['🩸 高能补铁', '🦴 高钙好吸收'],
    ingredients: [
      {
        name: '山姆冰鲜去皮鸡腿肉/散养三黄鸡块',
        amount: 420,
        unit: 'g',
        category: '肉禽硬货',
        store: '山姆',
        recommendReason: '山姆冰鲜鸡腿肉切块焖炖久煮不柴，去皮更控脂'
      },
      {
        name: '盒马鲜香菇/山姆迁西去壳板栗仁',
        amount: 160,
        unit: 'g',
        category: '鲜蔬豆品',
        store: '盒马',
        recommendReason: '鲜香菇切十字花刀吸满鸡汤，香气浓郁'
      },
      {
        name: '盒马黄心土豆与微甜彩椒/杭椒',
        amount: 200,
        unit: 'g',
        category: '鲜蔬豆品',
        store: '盒马',
        recommendReason: '出锅前加入彩椒块补充维C，色彩鲜亮开胃'
      }
    ],
    steps:
      '1. 【焯水去血沫】鸡腿肉切块冷水下锅加姜片焯水，温水洗净沥干；鲜香菇与土豆切块。\n' +
      '2. 【煸炒焖煮】热锅少油下姜蒜爆香，倒入鸡块翻炒至表皮微黄，加低钠生抽、少许蚝油与老抽翻匀，冲入开水与香菇块、土豆块中小火焖煮20分钟。\n' +
      '3. 【彩椒收汁】待鸡肉酥烂、汤汁浓稠时，下入彩椒/不辣杭椒块翻炒2分钟断生即可出锅。',
    nannyNote:
      '家常黄焖鸡比外卖少油70%且不放重盐复合酱料；鸡腿肉先去掉大块鸡皮再炖，汤汁拌饭浓香不腻。',
    twoMealGuide:
      '中午一锅焖好两顿份量；晚饭复热时可加几片盒马百叶或生菜烫在浓汤里。'
  },
  {
    matchKeywords: ['酸菜鱼', '金汤酸菜鱼', '番茄鱼片', '水煮鱼'],
    slotType: 'semi',
    category: '适度重口开胃下饭菜',
    ironMg: 3.8,
    calciumMg: 245,
    prepTimeMinutes: 25,
    nutritionBadges: ['🌶️ 开胃解馋', '🦴 高钙好吸收'],
    ingredients: [
      {
        name: '盒马鲜活黑鱼片（免浆无刺）',
        amount: 350,
        unit: 'g',
        category: '水产河鲜',
        store: '盒马',
        recommendReason: '盒马鲜活现片黑鱼片无肌间小刺，高蛋白低脂'
      },
      {
        name: '盒马低盐老坛酸菜/沙瓤粉番茄（垫底熬汤）',
        amount: 250,
        unit: 'g',
        category: '鲜蔬豆品',
        store: '盒马',
        recommendReason: '酸菜务必提前用清水多淘洗浸泡去盐分，搭配番茄熬汤更健康'
      },
      {
        name: '盒马有机金针菇与嫩豆腐/脆笋片',
        amount: 220,
        unit: 'g',
        category: '豆制品',
        store: '盒马',
        recommendReason: '嫩豆腐与金针菇垫底吸汤，补钙又下饭'
      }
    ],
    steps:
      '1. 【酸菜漂洗降盐】酸菜切丝用清水反复淘洗浸泡10分钟去除多余盐分与亚硝酸盐，挤干水分。\n' +
      '2. 【熬制金汤垫底】少油炒香姜蒜与酸菜丝（可加半个番茄丁同炒提鲜），冲入开水煮沸5分钟，下入嫩豆腐块与金针菇煮熟捞出垫入深碗底。\n' +
      '3. 【鱼片全熟出锅】转中小火将黑鱼片逐片下入汤中，煮2~3分钟至鱼片100%雪白熟透连汤倒入碗中，撒葱花白芝麻即可（免重油泼辣子）。',
    nannyNote:
      '孕期吃酸菜鱼两大关键：①酸菜必须反复漂洗去盐；②省去最后一步滚油泼辣椒，改用酸菜番茄原汤提味，既解馋开胃又零负担！',
    twoMealGuide:
      '鱼片建议中午现煮现吃最滑嫩，也可留一半生鱼片冷藏，晚饭把原汤烧开现烫2分钟即食。'
  },
  {
    matchKeywords: ['糖醋小排', '糖醋排骨', '葱烤大排', '红烧排骨', '毛豆烧排骨'],
    slotType: 'meat',
    category: '补铁核心主荤',
    ironMg: 5.4,
    calciumMg: 195,
    prepTimeMinutes: 45,
    nutritionBadges: ['🩸 高能补铁', '🌶️ 开胃解馋', '🦴 高钙好吸收'],
    ingredients: [
      {
        name: '山姆黑猪精修肋排（斩寸段）',
        amount: 420,
        unit: 'g',
        category: '肉禽硬货',
        store: '山姆',
        recommendReason: '山姆黑猪小肋排骨细肉厚，最适合做本帮糖醋小排或红烧排骨'
      },
      {
        name: '盒马沙瓤粉番茄/手剥鲜毛豆仁/铁棍山药（按口味搭配）',
        amount: 180,
        unit: 'g',
        category: '鲜蔬豆品',
        store: '盒马',
        recommendReason: '用鲜番茄或镇江香醋调出自然酸甜，大幅减少冰糖用量'
      },
      {
        name: '生姜片、小葱与镇江香醋/低钠生抽',
        amount: 25,
        unit: 'g',
        category: '调味辅料',
        store: '自备',
        recommendReason: '免油炸少糖配方调味'
      }
    ],
    steps:
      '1. 【冷水焯排骨】黑猪肋排冷水下锅加姜片焯水3分钟，捞出务必用温热水洗净沥干。\n' +
      '2. 【少油煎香免油炸】锅内放少许油将排骨煎至两面金黄，加姜片、2勺低钠生抽、2勺镇江香醋、仅3小颗冰糖翻炒均匀。\n' +
      '3. 【慢焖收汁】冲入开水没过排骨，小火慢焖35分钟至脱骨软烂，大火收浓酸甜酱汁，撒熟白芝麻出锅。',
    nannyNote:
      '孕期控糖版糖醋小排：省去传统油炸步骤，冰糖用量减至平时的1/3，靠香醋与排骨原汁收出亮泽酱色，开胃不升糖！',
    twoMealGuide:
      '中午一次焖好两顿份量；晚饭加少许温水复热3分钟即可。'
  },
  {
    matchKeywords: ['鱼香肉丝', '京酱肉丝', '青椒肉丝', '茭白肉丝', '春笋炒肉丝'],
    slotType: 'semi',
    category: '适度重口开胃下饭菜',
    ironMg: 4.8,
    calciumMg: 135,
    prepTimeMinutes: 20,
    nutritionBadges: ['🌶️ 开胃解馋', '🩸 高能补铁'],
    ingredients: [
      {
        name: '山姆黑猪里脊肉/前腿瘦肉（切细丝）',
        amount: 280,
        unit: 'g',
        category: '肉禽硬货',
        store: '山姆',
        recommendReason: '山姆黑猪里脊纯瘦肉嫩滑无筋，切丝滑炒补铁低脂'
      },
      {
        name: '盒马临安春笋丝/太湖茭白丝与水果胡萝卜丝',
        amount: 200,
        unit: 'g',
        category: '鲜蔬豆品',
        store: '盒马',
        recommendReason: '盒马鲜笋丝或茭白丝清甜脆嫩，膳食纤维丰富'
      },
      {
        name: '山姆东北秋木耳丝（泡发）',
        amount: 80,
        unit: 'g',
        category: '肉禽硬货',
        store: '山姆',
        recommendReason: '黑木耳丝补铁润燥，丰富口感层次'
      }
    ],
    steps:
      '1. 【切丝焯配菜】黑猪里脊顺纹切细丝，加葱姜水、生抽、少许淀粉抓匀锁水；笋丝、木耳丝、胡萝卜丝沸水焯烫1分钟沥干。\n' +
      '2. 【调微酸甜碗汁】碗中用2勺生抽、2勺香醋、半勺零卡糖/少许白糖、1勺淀粉与3勺清水调成孕期低盐鱼香汁（不放重盐豆瓣酱或仅放极少许提色）。\n' +
      '3. 【大火合炒】热锅温油滑炒肉丝至100%变白全熟，下姜蒜末与焯好的三丝翻炒，淋入碗汁大火翻匀收汁出锅。',
    nannyNote:
      '孕期改良鱼香肉丝：不放重油重盐的红油豆瓣酱，用天然姜蒜葱与少糖醋汁调出醇正鱼香味，下饭又健康。',
    twoMealGuide:
      '阿姨中午切好两顿肉丝与配菜丝；中午炒一盘，晚饭前3分钟现炒另一盘。'
  }
];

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
    keywords: ['排骨', '肋排', '小排', '仔排', '子排', '大排'],
    upgradedName: '山姆黑猪精修肋排/大排',
    store: '山姆',
    category: '肉禽硬货',
    amount: 400,
    unit: 'g',
    ironMg: 4.2,
    calciumMg: 160,
    reason: '山姆黑猪肋排去血水彻底、肉质细嫩无腥味'
  },
  {
    keywords: ['红烧肉', '五花肉', '黑猪肉', '前腿肉', '梅花肉', '瘦肉', '肉丝', '肉片', '肉末', '肉饼', '肉圆', '猪肉'],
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
    keywords: ['猪蹄', '猪脚', '猪手', '猪肚'],
    upgradedName: '山姆黑猪切块前蹄/净猪肚',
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
    keywords: ['老母鸡', '土鸡', '鸡汤', '鸡块', '小公鸡', '三黄鸡', '白斩鸡', '葱油鸡', '椰子鸡'],
    upgradedName: '山姆散养清远鸡/走地鸡（半只）',
    store: '山姆',
    category: '肉禽硬货',
    amount: 450,
    unit: 'g',
    ironMg: 3.6,
    calciumMg: 130,
    reason: '山姆散养走地鸡肉紧皮薄，炖汤白切鲜甜不柴'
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
    keywords: ['鲈鱼', '清蒸鱼', '鳜鱼', '桂鱼', '多宝鱼', '白水鱼', '鲳鱼', '带鱼', '昂刺鱼', '鲫鱼'],
    upgradedName: '盒马鲜活海鲈鱼/清蒸鲜鱼（宰杀洗净）',
    store: '盒马',
    category: '水产河鲜',
    amount: 450,
    unit: 'g',
    ironMg: 1.6,
    calciumMg: 230,
    reason: '盒马鲜活鱼类无肌间小刺、现杀现送，清蒸或炖汤最保留DHA与鲜味'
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
    keywords: ['黑鱼', '鱼片', '鱼羹'],
    upgradedName: '盒马鲜活黑鱼片/鲈鱼片（免浆无刺）',
    store: '盒马',
    category: '水产河鲜',
    amount: 320,
    unit: 'g',
    ironMg: 1.8,
    calciumMg: 210,
    reason: '盒马现片鲜鱼片无小刺、高蛋白，适合做孕期番茄鱼片或宋嫂鱼羹'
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
    keywords: ['蛤蜊', '花甲', '文蛤', '蛏子', '扇贝', '干贝'],
    upgradedName: '盒马吐沙净养文蛤/扇贝肉',
    store: '盒马',
    category: '水产河鲜',
    amount: 300,
    unit: 'g',
    ironMg: 4.2,
    calciumMg: 240,
    reason: '盒马净养贝类吐沙干净，铁锌钙含量极高（务必煮至完全开口全熟）'
  },
  {
    keywords: ['鳝丝', '黄鳝'],
    upgradedName: '盒马鲜活现划去骨黄鳝丝',
    store: '盒马',
    category: '水产河鲜',
    amount: 280,
    unit: 'g',
    ironMg: 4.6,
    calciumMg: 190,
    reason: '黄鳝补血补铁极佳，盒马当日鲜划鳝丝保证绝对鲜活'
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
    keywords: ['香干', '豆干', '素鸡', '兰花干', '油豆腐', '烤麸'],
    upgradedName: '盒马非转基因五香香干/手工素鸡/鲜烤麸',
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
    upgradedName: '盒马高原有机西兰花/有机花菜',
    store: '盒马',
    category: '鲜蔬豆品',
    amount: 280,
    unit: 'g',
    ironMg: 1.5,
    calciumMg: 110,
    reason: '十字花科高钙高叶酸绿蔬，盒马当日鲜配营养不流失'
  },
  {
    keywords: ['鸡毛菜', '上海青', '青菜', '小青菜', '油菜', '菜心', '芥兰'],
    upgradedName: '盒马日日鲜上海鸡毛菜/广东菜心',
    store: '盒马',
    category: '鲜蔬豆品',
    amount: 350,
    unit: 'g',
    ironMg: 1.8,
    calciumMg: 190,
    reason: '绿叶菜钙与叶酸极高但易打蔫，强烈建议盒马T-1晚按日买鲜菜'
  },
  {
    keywords: ['菠菜', '苋菜', '枸杞叶', '空心菜', '茼蒿', '生菜', '油麦菜', '娃娃菜', '白菜', '荠菜'],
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
    keywords: ['丝瓜', '冬瓜', '南瓜', '黄瓜', '西葫芦', '苦瓜', '茄子'],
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
    keywords: ['萝卜', '白萝卜', '胡萝卜', '玉米'],
    upgradedName: '盒马水果胡萝卜/甜白萝卜/甜玉米',
    store: '盒马',
    category: '鲜蔬豆品',
    amount: 250,
    unit: 'g',
    ironMg: 0.9,
    calciumMg: 55,
    reason: '盒马鲜切萝卜与甜玉米清甜无渣，炖牛腩或排骨吸饱肉汤'
  },
  {
    keywords: ['莲藕', '藕', '茭白', '荸荠', '马蹄', '百合', '山药'],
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
    keywords: ['口蘑', '白蘑菇', '香菇', '平菇', '金针菇', '海鲜菇', '菌菇'],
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
 * 为任意菜品构建 3 套可选的推荐相关做法方案（供用户一键切换）
 */
function buildRecommendedPracticeVariants(cleanName, mainIngNames, primarySteps, primaryNote, primaryTwoMeal) {
  return [
    {
      id: 'pregnancy-safe',
      title: '🤰 方案一：孕期控糖少油·100%全熟做法（推荐默认）',
      tag: '少油减盐 · 铁钙高吸收',
      steps: primarySteps,
      nannyNote: primaryNote,
      twoMealGuide: primaryTwoMeal
    },
    {
      id: 'authentic-chef',
      title: '👨‍🍳 方案二：江浙大厨本帮·浓香入味家常做法',
      tag: '下厨房高分榜传统做法',
      steps:
        `1. 【大厨刀工与码味】将「${cleanName}」所需主料（${mainIngNames}）按纹理改刀；肉禽水产用葱姜汁抓匀静置10分钟去腥提鲜，蔬菜沸水加少许油盐焯烫保持翠绿。\n` +
        `2. 【火候煸香定味】热锅润油下葱段姜片爆出浓郁底香，主料入锅中大火翻炒/煎至表层微焦锁住原汁，沿锅边烹入头道生抽激发出酱香。\n` +
        `3. 【原汤合味收汁】加入高汤或开水与配菜同烧，待食材100%熟透入味后，少许水淀粉勾薄琉璃芡或自然收浓汤汁，淋几滴香油提亮出锅。`,
      nannyNote: `采用大厨“锅边烹酱油、原汤化原食”技法，无需过多调料即可做出饭店级复合香气；孕期食用请确保中心彻底全熟。`,
      twoMealGuide: primaryTwoMeal
    },
    {
      id: 'nanny-quick',
      title: '⚡ 方案三：阿姨省心统筹·一次备菜管两顿做法',
      tag: '20分钟快手 · 晚饭免折腾',
      steps:
        `1. 【中晚两顿分装预处理】阿姨中午一次性洗净切配好中晚两顿「${cleanName}」的全部食材（${mainIngNames}），肉类统一焯水或抓浆。\n` +
        `2. 【一锅同熟/分顿现做】若为炖菜/汤品，中午砂锅一次炖足2人两顿份量并撇净浮油，盛出一半留晚饭复热；若为快炒菜，中午现炒一盘，另一半净菜保鲜盒冷藏。\n` +
        `3. 【晚间3分钟上桌】晚饭前将预留半份直接复热或大火快炒3分钟至100%全熟即可上桌，兼顾极致新鲜与省时省力。`,
      nannyNote: `专为家庭保姆阿姨设计的“一次备菜管中晚两顿”动线，避免晚间重复洗切，同时严守孕期绿叶菜不隔顿、肉类全熟少油红线。`,
      twoMealGuide: primaryTwoMeal
    }
  ];
}

/**
 * 根据菜名智能生成完整菜谱方案（含山姆/盒马食材清单、铁钙数值、3套推荐相关做法、孕期叮嘱与热门菜谱链接）
 */
export function generateSmartRecipeByDishName(rawDishName = '', preferredSlotType = '') {
  const cleanName = String(rawDishName || '').trim();
  if (!cleanName) return null;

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

  // 0. 优先匹配内置特色菜专属菜谱库
  const matchedSpecialty = SPECIALTY_DISH_RECIPES.find((sp) =>
    sp.matchKeywords.some((kw) => cleanName.includes(kw) || kw.includes(cleanName))
  );

  if (matchedSpecialty) {
    const mainIngNames = matchedSpecialty.ingredients
      .map((i) => i.name.replace(/^(山姆|盒马)/, ''))
      .join('、');
    const recommendedPractices = buildRecommendedPracticeVariants(
      cleanName,
      mainIngNames,
      matchedSpecialty.steps,
      matchedSpecialty.nannyNote,
      matchedSpecialty.twoMealGuide
    );

    return {
      name: cleanName,
      slotType: preferredSlotType || matchedSpecialty.slotType,
      category: matchedSpecialty.category,
      nutritionBadges: matchedSpecialty.nutritionBadges,
      ironMg: matchedSpecialty.ironMg,
      calciumMg: matchedSpecialty.calciumMg,
      prepTimeMinutes: matchedSpecialty.prepTimeMinutes,
      ingredients: matchedSpecialty.ingredients.map((i) => ({ ...i })),
      steps: matchedSpecialty.steps,
      nannyNote: matchedSpecialty.nannyNote,
      twoMealGuide: matchedSpecialty.twoMealGuide,
      recommendedPractices,
      chefUrl: recommendedLinks[0].url,
      recommendedLinks
    };
  }

  // 1. 扫描菜名中命中的精确食材词条（保留菜名中的真实食材名，绝不张冠李戴替换成其他鱼或蔬菜）
  const matchedItems = [];
  const usedCoreKeywords = new Set();

  INGREDIENT_STORE_KNOWLEDGE.forEach((entry) => {
    const hitKw = entry.keywords.find((kw) => cleanName.includes(kw));
    if (hitKw && !usedCoreKeywords.has(hitKw)) {
      usedCoreKeywords.add(hitKw);
      const specificUpgradedName =
        entry.keywords.length === 1
          ? entry.upgradedName
          : entry.store === '山姆'
          ? `山姆精选${hitKw}`
          : `盒马日日鲜${hitKw}`;
      matchedItems.push({
        ...entry,
        upgradedName: specificUpgradedName
      });
    }
  });

  // 2. 智能推断所属餐次分类 (slotType & category)
  let slotType = preferredSlotType || 'meat';
  let category = '补铁核心主荤';
  const isSoup = /(汤|羹|煲|饮|笃)/.test(cleanName);
  const isSpicyOrSour = /(酸汤|酸菜|番茄|茄汁|糖醋|黑椒|杭椒|椒|开胃|小炒|爆|鱼香|宫保|干锅)/.test(cleanName);
  const hasMeat = matchedItems.some(
    (i) => i.store === '山姆' && !/(鸡蛋|牛奶|板栗|木耳|菌菇)/.test(i.upgradedName)
  );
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

  // 3. 构建真实匹配的「山姆 + 盒马」食材配比清单（绝不强塞与菜品无关的默认蔬菜）
  const ingredients = [];

  if (matchedItems.length > 0) {
    matchedItems.slice(0, 4).forEach((item) => {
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

  ingredients.push({
    name: '生姜片、小葱与低钠生抽',
    amount: 20,
    unit: 'g',
    category: '调味辅料',
    store: '自备',
    recommendReason: '家庭常备去腥提鲜辅料'
  });

  // 4. 计算营养指标与醒目营养标签
  const rawIron =
    matchedItems.reduce((sum, i) => sum + (i.ironMg || 2.0), 0) ||
    (slotType === 'meat' ? 6.0 : 2.8);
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
    .map((i) =>
      i.name.replace(
        /^(山姆|盒马)(Member's Mark|散养|精选|澳洲谷饲|澳洲|有机|手工|日日鲜|鲜活|冰鲜)?/g,
        ''
      )
    )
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

  const recommendedPractices = buildRecommendedPracticeVariants(
    cleanName,
    mainIngNames,
    steps,
    nannyNote,
    twoMealGuide
  );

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
    recommendedPractices,
    chefUrl: recommendedLinks[0].url,
    recommendedLinks
  };
}
