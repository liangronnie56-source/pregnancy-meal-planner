/**
 * 前端内置 28 道江浙沪孕期精选菜谱与默认周一至周五排菜计划
 * 作用：
 * 1. 确保无论后端是否启动或网络延迟，页面都能 100% 秒开展示周一至周五每日具体的「三菜一汤（一荤·一半荤·一素·一汤）」菜名；
 * 2. 支持用户在任意槽位直接从 28 道菜库中点选搭配，或自己输入新菜品名称。
 */

export const SEED_DISHES_28 = [
  // 一、🥩 补铁核心主荤 (8道) - slotType: 'meat'
  {
    id: 'dish-01',
    name: '外婆红烧黑猪肉配百叶结',
    slotType: 'meat',
    category: '补铁核心主荤',
    groupBadge: '🥩 补铁核心主荤',
    nutritionBadges: ['🩸 高能补铁', '🦴 高钙好吸收'],
    tags: ['本帮浓油赤酱', '铁钙双补', '软糯入味'],
    ironMg: 6.2,
    calciumMg: 260,
    calories: 480,
    prepTimeMinutes: 55,
    twoMealGuide: '中午一锅焖炖2人两顿份量；晚饭直接带汤复热5分钟，百叶结越炖越入味。',
    ingredients: [
      { name: '山姆黑猪五花/前腿肉（瘦肉为主）', amount: 350, unit: 'g', category: '肉禽硬货', store: '山姆' },
      { name: '盒马手工鲜百叶结', amount: 160, unit: 'g', category: '豆制品', store: '盒马' },
      { name: '生姜片与小葱结', amount: 25, unit: 'g', category: '调味辅料', store: '盒马' },
      { name: '低钠生抽、老抽与少许冰糖', amount: 20, unit: 'g', category: '调味辅料', store: '自备' }
    ],
    steps: '1. 黑猪肉切麻将块冷水下锅焯水，温水洗净沥干；百叶结沸水烫1分钟去豆腥。\n2. 锅内不放油小火把肉块煸出多余油脂并盛出多余猪油，下姜葱、生抽、老抽和3颗小冰糖翻炒上色。\n3. 冲入足量开水小火慢炖35分钟，放入百叶结续焖15分钟至汤汁浓稠收汁。',
    nannyNote: '孕期红烧肉控糖控脂红线：先煸出肥油倒掉，冰糖用量为平时的1/3；百叶结吸饱肉汁补钙又下饭，全熟软烂。'
  },
  {
    id: 'dish-02',
    name: '番茄土豆慢炖牛腩',
    slotType: 'meat',
    category: '补铁核心主荤',
    groupBadge: '🥩 补铁核心主荤',
    nutritionBadges: ['🩸 高能补铁'],
    tags: ['维C促铁王炸', '酸甜开胃', '一锅管两顿'],
    ironMg: 7.4,
    calciumMg: 68,
    calories: 450,
    prepTimeMinutes: 65,
    twoMealGuide: '最适合中午一锅慢炖好，盛出一半留作晚饭复热浇在米饭上，牛腩晚间更酥烂。',
    ingredients: [
      { name: '山姆澳洲谷饲牛腩块', amount: 400, unit: 'g', category: '肉禽硬货', store: '山姆' },
      { name: '沙瓤粉番茄（去皮）', amount: 400, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '黄心土豆', amount: 200, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '洋葱碎与生姜片', amount: 50, unit: 'g', category: '调味辅料', store: '盒马' }
    ],
    steps: '1. 牛腩冷水下锅加姜片焯水，务必用温热水冲洗干净。\n2. 2/3番茄切丁与洋葱煸炒出浓郁红沙汁，下牛腩翻炒均匀，加足量开水慢炖45分钟。\n3. 加入切块的土豆与剩余1/3番茄块再炖15分钟至酥烂，少盐调味即可。',
    nannyNote: '番茄富含天然维C，能让牛肉中的血红素铁吸收率翻倍；洗焯水后的牛腩切忌用冷水，否则肉质发柴。'
  },
  {
    id: 'dish-03',
    name: '杭椒黑椒爆牛柳',
    slotType: 'meat',
    category: '补铁核心主荤',
    groupBadge: '🥩 补铁核心主荤',
    nutritionBadges: ['🩸 高能补铁', '🌶️ 开胃解馋'],
    tags: ['快手高铁', '滑嫩不柴', '维C搭档'],
    ironMg: 6.8,
    calciumMg: 52,
    calories: 380,
    prepTimeMinutes: 20,
    twoMealGuide: '阿姨中午切好两顿牛柳抓浆冷藏；中午现炒一盘，晚饭前3分钟大火快炒另一半，保持极致滑嫩。',
    ingredients: [
      { name: '山姆澳洲牛里脊（牛柳）', amount: 350, unit: 'g', category: '肉禽硬货', store: '山姆' },
      { name: '微甜不辣杭椒（或彩椒）', amount: 180, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '白口蘑片', amount: 100, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '蒜片、现磨黑胡椒与红薯淀粉', amount: 20, unit: 'g', category: '调味辅料', store: '自备' }
    ],
    steps: '1. 牛柳逆纹切粗条，加葱姜水、低钠生抽、少许淀粉和一勺亚麻籽油抓匀锁水。\n2. 锅烧热下口蘑片与杭椒段干煸断生盛出。\n3. 热锅温油下蒜片爆香，倒入牛柳大火快速滑炒至100%全熟变色，合入杭椒口蘑，撒现磨黑胡椒翻匀。',
    nannyNote: '孕期吃牛柳严禁七分熟带血丝，必须炒至中心彻底变色全熟；逆纹切加葱姜水抓浆，全熟也一样嫩滑。'
  },
  {
    id: 'dish-04',
    name: '苏式酱爆猪肝（熟透去腥补血王牌）',
    slotType: 'meat',
    category: '补铁核心主荤',
    groupBadge: '🥩 补铁核心主荤',
    nutritionBadges: ['🩸 高能补铁'],
    tags: ['补血天花板', '每周限1次', '去腥嫩滑'],
    ironMg: 16.5,
    calciumMg: 65,
    calories: 320,
    prepTimeMinutes: 25,
    twoMealGuide: '猪肝建议中午现炒现吃不隔顿；晚间主荤可搭配同日炖汤中的肉类或加煎荷包蛋。',
    ingredients: [
      { name: '盒马散养黑猪鲜猪肝（山姆无鲜猪肝，盒马当日鲜买）', amount: 180, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '鲜嫩春笋片（或青蒜苗）', amount: 150, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '水发东北黑木耳', amount: 80, unit: 'g', category: '肉禽硬货', store: '山姆' },
      { name: '山姆Member\'s Mark鲜牛奶（泡肝去腥）', amount: 150, unit: 'ml', category: '肉禽硬货', store: '山姆' }
    ],
    steps: '1. 猪肝切3毫米薄片，流动水反复抓洗后浸入鲜牛奶浸泡20分钟彻底去腥，沥干加姜汁淀粉抓匀。\n2. 春笋片与黑木耳沸水焯烫2分钟捞出。\n3. 锅中水沸后关小火，下猪肝片烫至刚断生无血水捞出，再入热油锅加姜蒜、笋片木耳与少许酱汁大火快炒30秒出锅。',
    nannyNote: '红线提醒：猪肝必须彻底熟透无血水！采用“先沸水浸烫断生、再回锅快炒”法，既保证100%全熟安全，又不会把猪肝炒老发硬。每周排1次即可。'
  },
  {
    id: 'dish-05',
    name: '板栗红烧牛尾',
    slotType: 'meat',
    category: '补铁核心主荤',
    groupBadge: '🥩 补铁核心主荤',
    nutritionBadges: ['🩸 高能补铁', '🦴 高钙好吸收'],
    tags: ['胶原蛋白', '板栗健脾', '一锅炖两顿'],
    ironMg: 6.9,
    calciumMg: 115,
    calories: 490,
    prepTimeMinutes: 75,
    twoMealGuide: '中午高压锅/砂锅一次炖好2人中晚两顿份量，撇净表面浮油；晚饭直接复热即可。',
    ingredients: [
      { name: '山姆精选去脂牛尾段', amount: 420, unit: 'g', category: '肉禽硬货', store: '山姆' },
      { name: '山姆迁西去壳甘栗仁（板栗）', amount: 100, unit: 'g', category: '肉禽硬货', store: '山姆' },
      { name: '水果胡萝卜滚刀块', amount: 180, unit: 'g', category: '鲜蔬豆品', store: '盒马' }
    ],
    steps: '1. 牛尾冷水下锅焯水5分钟，温水洗净血沫。\n2. 转入砂锅或高压锅，加开水、姜片、低钠生抽慢炖50分钟，用撇油勺彻底撇去表层牛油。\n3. 下入胡萝卜块与板栗仁再焖15分钟至软糯收汁。',
    nannyNote: '牛尾富含铁、锌与胶原蛋白，但油脂偏多，阿姨炖好后务必把表层黄油撇干净；板栗算半个主食，孕妇当餐米饭可少吃两口控糖。'
  },
  {
    id: 'dish-06',
    name: '黑木耳红枣蒸滑鸡',
    slotType: 'meat',
    category: '补铁核心主荤',
    groupBadge: '🥩 补铁核心主荤',
    nutritionBadges: ['🩸 高能补铁'],
    tags: ['无油烟蒸菜', '木耳红枣补铁', '清甜鲜嫩'],
    ironMg: 5.8,
    calciumMg: 95,
    calories: 360,
    prepTimeMinutes: 25,
    twoMealGuide: '中午调好两盘鸡肉，中午现蒸一盘，另一盘盖保鲜膜放冰箱，晚饭水开上锅蒸12分钟即食。',
    ingredients: [
      { name: '山姆泰森散养走地鸡腿肉（去皮斩小块）', amount: 380, unit: 'g', category: '肉禽硬货', store: '山姆' },
      { name: '水发东北小碗黑木耳', amount: 100, unit: 'g', category: '肉禽硬货', store: '山姆' },
      { name: '新疆若羌灰枣（去核切条）', amount: 30, unit: 'g', category: '肉禽硬货', store: '山姆' }
    ],
    steps: '1. 鸡腿肉撕去黄色鸡皮与多余脂肪，斩小块洗净沥干，加姜丝、去核红枣条、少许生抽和淀粉抓匀腌制10分钟。\n2. 黑木耳现泡现洗，沸水焯烫2分钟铺于深盘底部。\n3. 将鸡块平铺在木耳上，水开入蒸锅大火足气蒸14分钟至完全熟透，撒枸杞与葱花即可。',
    nannyNote: '安全红线：黑木耳严禁隔夜泡发（防米酵菌酸），必须当天温水现泡并沸水焯烫！去皮鸡腿肉蒸制清爽不油腻。'
  },
  {
    id: 'dish-07',
    name: '蒜苗爆炒牛肉丝',
    slotType: 'meat',
    category: '补铁核心主荤',
    groupBadge: '🥩 补铁核心主荤',
    nutritionBadges: ['🩸 高能补铁'],
    tags: ['江南家常', '春笋蒜苗提香', '高铁下饭'],
    ironMg: 6.1,
    calciumMg: 74,
    calories: 370,
    prepTimeMinutes: 20,
    twoMealGuide: '中午切好牛肉丝分两份抓浆，中午、晚上各现炒一盘（各3分钟），口感最佳。',
    ingredients: [
      { name: '山姆澳洲牛里脊肉丝', amount: 320, unit: 'g', category: '肉禽硬货', store: '山姆' },
      { name: '本地嫩青蒜苗（及鲜春笋丝）', amount: 220, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '红甜椒丝（配色增维C）', amount: 60, unit: 'g', category: '鲜蔬豆品', store: '盒马' }
    ],
    steps: '1. 牛里脊逆纹切细丝，分次打入葱姜水，加半勺生抽和淀粉抓匀封油。\n2. 若配春笋丝先沸水焯烫3分钟去草酸；青蒜苗拍扁切寸段，蒜白蒜叶分开。\n3. 热锅温油滑熟牛肉丝至全熟盛出；底油爆香蒜白与红椒丝，下牛肉丝与蒜叶大火兜炒20秒出锅。',
    nannyNote: '青蒜苗自带天然杀菌香气，能很好地掩盖牛肉腥味，让孕期胃口大开；少盐快炒锁住铁质。'
  },
  {
    id: 'dish-08',
    name: '鲍汁焖鸭腿',
    slotType: 'meat',
    category: '补铁核心主荤',
    groupBadge: '🥩 补铁核心主荤',
    nutritionBadges: ['🩸 高能补铁'],
    tags: ['温和滋阴', '脱骨软烂', '铁质丰富'],
    ironMg: 6.5,
    calciumMg: 82,
    calories: 430,
    prepTimeMinutes: 50,
    twoMealGuide: '中午一次焖好两只大鸭腿，中午吃一只，晚上另一只连同冬菇鲍汁复热并烫几棵小青菜围边。',
    ingredients: [
      { name: '山姆精选散养麻鸭琵琶腿（2大只）', amount: 420, unit: 'g', category: '肉禽硬货', store: '山姆' },
      { name: '鲜冬菇（十字花刀）', amount: 120, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '上海青菜心（垫底）', amount: 160, unit: 'g', category: '鲜蔬豆品', store: '盒马' }
    ],
    steps: '1. 鸭腿洗净修去边角肥皮，划两刀冷水焯水后洗净。\n2. 干锅少油将鸭腿表皮煎至微黄出油，撇净多余鸭油，加姜片、冬菇、一勺鲍汁/蚝油与温水。\n3. 加盖中小火焖煮35分钟至鸭腿软烂脱骨，大火收浓汤汁，浇在焯熟的青菜心上。',
    nannyNote: '鸭肉性平偏凉，多放老姜片同焖可中和寒性；鸭腿铁含量远高于鸡肉且脂肪集中在皮下，煎出鸭油撇掉后清润不腻。'
  },

  // 二、🦐 补钙高蛋白水产/豆蛋 (8道) - slotType: 'semi'
  {
    id: 'dish-09',
    name: '本帮油爆大河虾（少油连壳微酥高钙）',
    slotType: 'semi',
    category: '补钙高蛋白水产/豆蛋',
    groupBadge: '🦐 补钙水产/豆蛋',
    nutritionBadges: ['🦴 高钙好吸收', '🩸 高能补铁'],
    tags: ['连壳补钙王', '江南名菜', '鲜甜微酥'],
    ironMg: 3.8,
    calciumMg: 385,
    calories: 310,
    prepTimeMinutes: 20,
    twoMealGuide: '河虾可中午一次煎焗好两顿份量，晚饭用平底锅干焙2分钟恢复酥脆。',
    ingredients: [
      { name: '盒马鲜活太湖大河虾（剪须枪）', amount: 300, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '小葱段与生姜片', amount: 25, unit: 'g', category: '调味辅料', store: '盒马' }
    ],
    steps: '1. 鲜活河虾剪去虾枪、虾须与长脚，洗净吸干水分。\n2. 平底不粘锅放两勺油，大火将河虾两面煎焙至虾壳红亮微酥脆。\n3. 烹入姜葱、一勺生抽、半勺零卡糖水及几滴香醋，大火颠锅15秒即成。',
    nannyNote: '河虾壳薄体小，煎酥后连壳嚼食是天然生物钙库！滴几滴醋还能促进虾壳钙质溶出吸收。'
  },
  {
    id: 'dish-10',
    name: '江南宋嫂鱼羹',
    slotType: 'semi',
    category: '补钙高蛋白水产/豆蛋',
    groupBadge: '🦐 补钙水产/豆蛋',
    nutritionBadges: ['🦴 高钙好吸收'],
    tags: ['杭州名肴', '无刺鱼肉', '高钙嫩豆腐'],
    ironMg: 2.6,
    calciumMg: 245,
    calories: 270,
    prepTimeMinutes: 25,
    twoMealGuide: '适合中午做好鱼肉与高汤底，分两碗；晚饭烧开后勾薄芡打入蛋花即可。',
    ingredients: [
      { name: '盒马鲜活鲈鱼（或免浆黑鱼片）', amount: 280, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '内酯嫩豆腐（切细丝）', amount: 150, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '山姆有机鸡蛋黄（打散）', amount: 2, unit: '个', category: '肉禽硬货', store: '山姆' }
    ],
    steps: '1. 鲈鱼取纯鱼柳加葱姜蒸8分钟至熟透，仔细拆骨去刺拨成小鱼片。\n2. 锅中加清水烧开，下焯过水的笋丝、冬菇丝与豆腐丝煮3分钟。\n3. 放入熟鱼肉片，淋水淀粉勾薄芡，转圈淋入蛋黄液推成云朵状。',
    nannyNote: '阿姨拆鱼肉时务必用手指仔细摸一遍确保100%无小刺；鱼肉+豆腐+蛋黄三重营养，极易消化吸收。'
  },
  {
    id: 'dish-11',
    name: '老豆腐鲫鱼奶白汤',
    slotType: 'semi',
    category: '补钙高蛋白水产/豆蛋',
    groupBadge: '🦐 补钙水产/豆蛋',
    nutritionBadges: ['🦴 高钙好吸收'],
    tags: ['滤刺纯汤', '千滚老豆腐', '高钙下饭'],
    ironMg: 2.4,
    calciumMg: 340,
    calories: 310,
    prepTimeMinutes: 35,
    twoMealGuide: '中午煎鱼熬出浓白鱼汤滤掉鱼刺，加老豆腐炖一锅管中晚两顿，只吃吸饱鱼汤的高钙老豆腐和喝汤，完全不怕卡刺！',
    ingredients: [
      { name: '盒马鲜活野生小鲫鱼', amount: 350, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '盒马有机老北豆腐（切厚片）', amount: 300, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '白玉菇与小葱姜片', amount: 100, unit: 'g', category: '鲜蔬豆品', store: '盒马' }
    ],
    steps: '1. 鲫鱼去鳞鳃及黑膜，擦干两面煎黄。\n2. 冲入滚烫开水与姜片大火熬煮12分钟成浓白鱼汤，用细漏勺将鱼骨鱼刺完全过滤掉。\n3. 在纯鱼汤中放入老北豆腐块与白玉菇慢炖15分钟至豆腐起蜂窝吸满鲜汤。',
    nannyNote: '采用“熬浓汤后用漏勺滤除鱼身、只用纯奶白鱼汤慢炖老豆腐”的做法，让孕妇安心大口吃高钙豆腐，零鱼刺风险！'
  },
  {
    id: 'dish-12',
    name: '毛豆百叶结烧肉',
    slotType: 'semi',
    category: '补钙高蛋白水产/豆蛋',
    groupBadge: '🦐 补钙水产/豆蛋',
    nutritionBadges: ['🦴 高钙好吸收', '🩸 高能补铁'],
    tags: ['高钙百叶', '时令毛豆', '一锅炖两顿'],
    ironMg: 4.5,
    calciumMg: 295,
    calories: 390,
    prepTimeMinutes: 35,
    twoMealGuide: '中午一次焖好两顿份量；晚饭复热时毛豆仁与百叶结更加软糯入味。',
    ingredients: [
      { name: '盒马鲜百叶结（千张结）', amount: 200, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '山姆黑猪精瘦前腿肉块', amount: 200, unit: 'g', category: '肉禽硬货', store: '山姆' },
      { name: '盒马手剥鲜毛豆仁', amount: 150, unit: 'g', category: '鲜蔬豆品', store: '盒马' }
    ],
    steps: '1. 百叶结沸水焯烫1分钟；猪肉切小块焯水后煸炒微黄。\n2. 加姜片、生抽和温水慢炖20分钟。\n3. 倒入鲜毛豆仁与百叶结一同焖煮12分钟至毛豆酥软。',
    nannyNote: '百叶（千张）每百克含钙高达300mg以上，搭配富含植物铁与叶酸的鲜毛豆仁，是江浙沪家常补钙补铁标配。'
  },
  {
    id: 'dish-13',
    name: '虾仁滑蛋配秋葵',
    slotType: 'semi',
    category: '补钙高蛋白水产/豆蛋',
    groupBadge: '🦐 补钙水产/豆蛋',
    nutritionBadges: ['🦴 高钙好吸收'],
    tags: ['快手滑嫩', '秋葵高钙叶酸', '加奶滑蛋'],
    ironMg: 3.2,
    calciumMg: 230,
    calories: 310,
    prepTimeMinutes: 15,
    twoMealGuide: '快手菜建议分中晚两次现炒（每次仅需5分钟），鸡蛋加鲜奶现炒最松软。',
    ingredients: [
      { name: '盒马手剥河虾仁（或大青虾仁）', amount: 220, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '山姆有机鲜鸡蛋', amount: 4, unit: '个', category: '肉禽硬货', store: '山姆' },
      { name: '鲜嫩绿秋葵', amount: 160, unit: 'g', category: '鲜蔬豆品', store: '盒马' }
    ],
    steps: '1. 秋葵沸水整根焯烫1分钟切五角星薄片；虾仁挑去虾线。\n2. 鸡蛋打散加入40ml鲜牛奶与少许盐搅匀。\n3. 先把虾仁滑炒至全熟，倒入秋葵片与牛奶蛋液，中小火推炒至蛋液全部凝固熟透。',
    nannyNote: '秋葵钙含量堪比牛奶且富含可溶性膳食纤维防孕期便秘；给孕妇做滑蛋请确保蛋液完全凝固无生蛋液。'
  },
  {
    id: 'dish-14',
    name: '银鱼跑蛋',
    slotType: 'semi',
    category: '补钙高蛋白水产/豆蛋',
    groupBadge: '🦐 补钙水产/豆蛋',
    nutritionBadges: ['🦴 高钙好吸收'],
    tags: ['太湖三白', '整鱼高钙无骨', '松软鲜香'],
    ironMg: 2.8,
    calciumMg: 360,
    calories: 295,
    prepTimeMinutes: 15,
    twoMealGuide: '太湖银鱼极易熟，阿姨中午洗净分两份，中午现炒一盘、晚饭前3分钟现炒一盘。',
    ingredients: [
      { name: '盒马太湖鲜银鱼', amount: 240, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '山姆有机鲜鸡蛋', amount: 4, unit: '个', category: '肉禽硬货', store: '山姆' },
      { name: '温牛奶与小葱花', amount: 40, unit: 'g', category: '调味辅料', store: '盒马' }
    ],
    steps: '1. 太湖银鱼漂洗干净，沸水加姜片快速汆烫20秒沥干。\n2. 鸡蛋打散，加入少许温牛奶、盐和葱花搅匀。\n3. 热锅温油先将银鱼略翻炒，淋入蛋液中小火慢推至两面金黄熟透即可。',
    nannyNote: '银鱼通体无骨无刺，整条食用钙质极高（每百克含钙超300mg），完全没有卡刺顾虑。'
  },
  {
    id: 'dish-15',
    name: '清蒸大黄鱼',
    slotType: 'semi',
    category: '补钙高蛋白水产/豆蛋',
    groupBadge: '🦐 补钙水产/豆蛋',
    nutritionBadges: ['🦴 高钙好吸收'],
    tags: ['深海DHA', '蒜瓣嫩肉', '嫩豆腐铺底'],
    ironMg: 2.3,
    calciumMg: 255,
    calories: 290,
    prepTimeMinutes: 18,
    twoMealGuide: '大黄鱼适合中午现蒸趁鲜吃完鱼身，盘底铺双倍嫩豆腐吸满鲜鱼汁可留半份晚饭热食。',
    ingredients: [
      { name: '盒马冰鲜舟山大黄鱼（1条）', amount: 450, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '盒马内酯嫩豆腐（铺底）', amount: 250, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '金华火腿薄片与冬菇片', amount: 35, unit: 'g', category: '鲜蔬豆品', store: '盒马' }
    ],
    steps: '1. 嫩豆腐切厚片铺盘底；大黄鱼去鳞鳃刮净黑膜，改花刀立在豆腐上。\n2. 夹入火腿片、冬菇片与姜片，水开大火蒸9分钟至全熟。\n3. 拣去葱姜，撒葱丝，淋少许热油与低钠蒸鱼豉油。',
    nannyNote: '黄鱼是低汞高DHA海鱼首选，蒜瓣肉没有细小肌间刺；盘底铺一层嫩豆腐既补钙又能吸收鲜美鱼汁。'
  },
  {
    id: 'dish-16',
    name: '蟹味菇日本豆腐煲',
    slotType: 'semi',
    category: '补钙高蛋白水产/豆蛋',
    groupBadge: '🦐 补钙水产/豆蛋',
    nutritionBadges: ['🦴 高钙好吸收'],
    tags: ['菌菇维D促钙', '嫩滑下饭', '砂锅保温'],
    ironMg: 3.1,
    calciumMg: 225,
    calories: 305,
    prepTimeMinutes: 22,
    twoMealGuide: '砂锅煲菜非常适合中午做一煲，盛出一碗留晚饭小火咕嘟3分钟复热，拌饭一绝。',
    ingredients: [
      { name: '玉子日本豆腐（鸡蛋豆腐）', amount: 300, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '盒马蟹味菇与白玉菇', amount: 180, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '手剥鲜虾仁与青豆仁', amount: 120, unit: 'g', category: '鲜蔬豆品', store: '盒马' }
    ],
    steps: '1. 日本豆腐切厚圆片拍少许淀粉，少油两面煎至金黄定型。\n2. 蟹味菇焯水1分钟；另起锅爆香蒜末，下虾仁、青豆与蟹味菇翻炒。\n3. 加少许温水与蚝油生抽，放入日本豆腐中小火煲5分钟收汁。',
    nannyNote: '蟹味菇富含天然维生素D前体，能帮助肠道更好地吸收虾仁和豆腐里的钙质。'
  },

  // 三、🌶️ 适度重口开胃下饭菜 (4道) - slotType: 'semi'
  {
    id: 'dish-17',
    name: '金汤酸菜黑鱼片（少刺高钙开胃）',
    slotType: 'semi',
    category: '适度重口开胃下饭菜',
    groupBadge: '🌶️ 开胃下饭菜',
    nutritionBadges: ['🌶️ 开胃解馋', '🦴 高钙好吸收'],
    tags: ['南瓜金汤不燥', '低盐酸菜解腻', '无刺黑鱼'],
    ironMg: 3.4,
    calciumMg: 210,
    calories: 330,
    prepTimeMinutes: 25,
    twoMealGuide: '南瓜酸菜金汤底与老豆腐可中午熬好两顿量；晚饭把金汤烧开，现下留出的一半黑鱼片烫熟。',
    ingredients: [
      { name: '盒马免浆去刺黑鱼片', amount: 320, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '有机老坛低盐酸菜（充分淘洗）', amount: 100, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '蒸熟贝贝南瓜泥（自制健康金汤）', amount: 80, unit: 'g', category: '肉禽硬货', store: '山姆' },
      { name: '老豆腐片与金针菇（垫底）', amount: 180, unit: 'g', category: '鲜蔬豆品', store: '盒马' }
    ],
    steps: '1. 酸菜用清水反复淘洗3遍浸泡减盐，挤干炒香。\n2. 锅内加开水调入蒸熟压碎的南瓜泥煮出天然金汤，下酸菜、老豆腐与金针菇煮5分钟捞出垫底。\n3. 小火将黑鱼片逐片下锅煮至全熟变白（约60秒）连汤倒入碗中。',
    nannyNote: '用天然南瓜泥调出金汤代替工业浓汤宝，不泼滚油干辣椒，酸爽开胃零负担！'
  },
  {
    id: 'dish-18',
    name: '贵州酸汤肥牛卷（番茄发酵酸香促铁）',
    slotType: 'semi',
    category: '适度重口开胃下饭菜',
    groupBadge: '🌶️ 开胃下饭菜',
    nutritionBadges: ['🌶️ 开胃解馋', '🩸 高能补铁'],
    tags: ['红酸汤开胃', '肥牛补铁', '豆芽豆腐垫底'],
    ironMg: 5.9,
    calciumMg: 120,
    calories: 395,
    prepTimeMinutes: 20,
    twoMealGuide: '番茄酸汤底中午熬好分两份；中晚两顿分别烫熟肥牛卷兑入酸汤最鲜嫩。',
    ingredients: [
      { name: '山姆澳洲谷饲肥牛卷（偏瘦）', amount: 320, unit: 'g', category: '肉禽硬货', store: '山姆' },
      { name: '贵州凯里番茄红酸汤', amount: 45, unit: 'g', category: '调味辅料', store: '盒马' },
      { name: '新鲜沙瓤番茄与黄豆芽', amount: 280, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '盒马内酯豆腐与白玉菇', amount: 180, unit: 'g', category: '鲜蔬豆品', store: '盒马' }
    ],
    steps: '1. 肥牛卷沸水焯烫至完全变色，撇净浮油捞出。\n2. 新鲜番茄丁与两勺红酸汤炒出红油酸香，冲入开水，下黄豆芽、白玉菇与豆腐块煮6分钟。\n3. 放入焯熟的肥牛卷咕嘟1分钟吸饱酸汤即成。',
    nannyNote: '天然番茄发酵的红酸汤富含维C与有机酸，既能缓解孕期反胃没胃口，又能大幅提升肥牛铁质的吸收率。'
  },
  {
    id: 'dish-19',
    name: '农家小炒肉配香干（高钙香干+微辣开胃）',
    slotType: 'semi',
    category: '适度重口开胃下饭菜',
    groupBadge: '🌶️ 开胃下饭菜',
    nutritionBadges: ['🌶️ 开胃解馋', '🦴 高钙好吸收', '🩸 高能补铁'],
    tags: ['米饭杀手', '高钙豆干', '微辣解腻'],
    ironMg: 4.8,
    calciumMg: 310,
    calories: 385,
    prepTimeMinutes: 20,
    twoMealGuide: '香干越热越入味，可中午一锅炒好两顿量，晚饭加少许温水复热焖2分钟同样下饭。',
    ingredients: [
      { name: '盒马五香小香干（豆腐干）', amount: 220, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '山姆黑猪梅花肉/前腿肉薄片', amount: 220, unit: 'g', category: '肉禽硬货', store: '山姆' },
      { name: '本地不辣螺丝椒（去籽去筋微辣）', amount: 160, unit: 'g', category: '鲜蔬豆品', store: '盒马' }
    ],
    steps: '1. 香干切薄片焯烫1分钟；青椒去籽去筋膜（减辣留香）切滚刀片干煸盛出。\n2. 少油将黑猪肉片煸炒至全熟微焦，下蒜片、豆豉与香干片翻炒2分钟。\n3. 合入青椒与青蒜叶，淋半勺生抽快炒出锅。',
    nannyNote: '把青椒里面的白筋和辣椒籽刮掉，就只有椒香和极其温和的微辣，香干更是孕期补钙主力。'
  },
  {
    id: 'dish-20',
    name: '藤椒莴笋滑牛肉片',
    slotType: 'semi',
    category: '适度重口开胃下饭菜',
    groupBadge: '🌶️ 开胃下饭菜',
    nutritionBadges: ['🌶️ 开胃解馋', '🩸 高能补铁'],
    tags: ['清香微麻', '脆嫩莴笋', '高铁牛肉'],
    ironMg: 5.5,
    calciumMg: 88,
    calories: 340,
    prepTimeMinutes: 20,
    twoMealGuide: '莴笋与黑木耳铺底可中午备好，牛肉片沸水滑熟淋少许清香藤椒油，清爽不油腻。',
    ingredients: [
      { name: '山姆澳洲牛上脑/牛里脊切片', amount: 300, unit: 'g', category: '肉禽硬货', store: '山姆' },
      { name: '鲜嫩青莴笋（切片）', amount: 250, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '水发东北黑木耳', amount: 80, unit: 'g', category: '肉禽硬货', store: '山姆' }
    ],
    steps: '1. 牛肉片加葱姜水、生抽和淀粉抓匀；莴笋片与黑木耳沸水焯熟铺在汤碗底。\n2. 锅中加清水烧开，下牛肉片滑煮90秒至100%全熟捞在莴笋上。\n3. 浇入原汤，表面滴半小勺藤椒油激发清香即可。',
    nannyNote: '藤椒油自带柠檬清香，只需滴几滴就能瞬间打开孕期味蕾，完全不燥热不上火。'
  },

  // 四、🥬 江浙时令绿叶/高钙素菜 (4道) - slotType: 'veg'
  {
    id: 'dish-21',
    name: '蒜泥鸡毛菜/上海青',
    slotType: 'veg',
    category: '江浙时令绿叶/高钙素菜',
    groupBadge: '🥬 时令高钙素菜',
    nutritionBadges: ['🦴 高钙好吸收'],
    tags: ['绿叶补钙王', '现炒翠绿', '天然高叶酸'],
    ironMg: 3.1,
    calciumMg: 240,
    calories: 145,
    prepTimeMinutes: 10,
    twoMealGuide: '绿叶菜严禁隔顿复热！阿姨中午洗好两份沥干，中午现炒一半、晚饭前2分钟现炒另一半。',
    ingredients: [
      { name: '盒马崇明鸡毛菜（或矮脚上海青）', amount: 500, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '水发小碗黑木耳', amount: 80, unit: 'g', category: '肉禽硬货', store: '山姆' },
      { name: '新鲜蒜末', amount: 15, unit: 'g', category: '调味辅料', store: '盒马' }
    ],
    steps: '1. 鸡毛菜洗净沥干水分，分两份（中午一份、晚上一份）。\n2. 热锅少油爆香蒜末，大火下鸡毛菜快速翻炒90秒至断生翠绿，少盐出锅。',
    nannyNote: '重要叮嘱：绿叶蔬菜必须“中午现炒一半、晚上现炒一半”，不吃隔顿绿叶菜！鸡毛菜钙含量比牛奶还高。'
  },
  {
    id: 'dish-22',
    name: '虾皮烧冬瓜（极高钙）',
    slotType: 'veg',
    category: '江浙时令绿叶/高钙素菜',
    groupBadge: '🥬 时令高钙素菜',
    nutritionBadges: ['🦴 高钙好吸收'],
    tags: ['无盐虾皮高钙', '孕晚利水消肿', '清甜软嫩'],
    ironMg: 2.2,
    calciumMg: 280,
    calories: 130,
    prepTimeMinutes: 15,
    twoMealGuide: '冬瓜属于瓜果类蔬菜，中午焖好一盘或分两次快烧均可，晚间吃利水消水肿效果极佳。',
    ingredients: [
      { name: '盒马黑皮老冬瓜（去皮切厚片）', amount: 500, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '淡干无盐虾皮', amount: 20, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '小葱花与姜丝', amount: 12, unit: 'g', category: '调味辅料', store: '盒马' }
    ],
    steps: '1. 虾皮用清水冲洗沥干；冬瓜去皮切厚片。\n2. 少油将无盐虾皮与姜丝小火焙香。\n3. 下冬瓜片翻炒，加小半碗温水焖煮7分钟至透明软糯，撒葱花出锅。',
    nannyNote: '选用淡干无盐虾皮并在下锅前淘洗，既获得极高的海洋钙质，又有效缓解孕晚期下肢水肿。'
  },
  {
    id: 'dish-23',
    name: '上汤枸杞叶浸老豆腐',
    slotType: 'veg',
    category: '江浙时令绿叶/高钙素菜',
    groupBadge: '🥬 时令高钙素菜',
    nutritionBadges: ['🦴 高钙好吸收', '🩸 高能补铁'],
    tags: ['植物钙铁库', '护眼清润', '豆香浓郁'],
    ironMg: 3.9,
    calciumMg: 320,
    calories: 210,
    prepTimeMinutes: 15,
    twoMealGuide: '老豆腐与上汤可中午备好，绿叶菜分中晚两顿下锅滚烫1分钟即食。',
    ingredients: [
      { name: '盒马新鲜枸杞叶（或苋菜/鸡毛菜）', amount: 300, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '有机老北豆腐（切小方块）', amount: 250, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '熟咸鸭蛋黄半颗与虾皮（严禁放皮蛋）', amount: 20, unit: 'g', category: '调味辅料', store: '盒马' }
    ],
    steps: '1. 枸杞叶摘嫩叶洗净；老北豆腐切块焯水。\n2. 少油拍蒜瓣与半颗熟咸蛋黄炒出金沙泡沫，冲入开水煮出上汤。\n3. 下老豆腐慢煮5分钟，出锅前投入枸杞叶与枸杞子烫1分钟即可。',
    nannyNote: '孕期红线：传统上汤菜会放皮蛋（含铅风险），孕期严禁放皮蛋！改用半颗熟咸蛋黄+虾皮吊汤，鲜美且高钙。'
  },
  {
    id: 'dish-24',
    name: '油焖春笋/茭白炒毛豆',
    slotType: 'veg',
    category: '江浙时令绿叶/高钙素菜',
    groupBadge: '🥬 时令高钙素菜',
    nutritionBadges: ['🦴 高钙好吸收'],
    tags: ['江南时令双鲜', '高膳食纤维', '开胃下饭'],
    ironMg: 3.3,
    calciumMg: 165,
    calories: 230,
    prepTimeMinutes: 20,
    twoMealGuide: '茭白、春笋与毛豆均属耐复热根茎豆类，中午一次焖炒好两顿份量，晚饭复热口感依然脆嫩。',
    ingredients: [
      { name: '盒马太湖练塘茭白（或鲜嫩春笋）', amount: 350, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '手剥鲜毛豆仁', amount: 180, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '黑木耳丝', amount: 50, unit: 'g', category: '鲜蔬豆品', store: '盒马' }
    ],
    steps: '1. 春笋或茭白切块，与鲜毛豆仁冷水下锅沸煮3分钟去除草酸捞出。\n2. 热锅少油下笋块/茭白与毛豆仁煸炒微黄。\n3. 加一勺低钠生抽和小半碗温水，加盖焖5分钟收汁。',
    nannyNote: '春笋和茭白下锅炒之前务必先沸水焯烫3分钟去掉草酸，这样才不会影响同餐钙和铁的吸收！'
  },

  // 五、🍲 滋补靓汤 (4道) - slotType: 'soup'
  {
    id: 'dish-25',
    name: '山药排骨玉米汤',
    slotType: 'soup',
    category: '滋补靓汤',
    groupBadge: '🍲 滋补靓汤',
    nutritionBadges: ['🦴 高钙好吸收', '🩸 高能补铁'],
    tags: ['健脾养胃', '清甜不腻', '一煲管两顿'],
    ironMg: 3.5,
    calciumMg: 195,
    calories: 320,
    prepTimeMinutes: 65,
    twoMealGuide: '阿姨中午用砂锅一煲炖好2人中晚两顿份量；晚饭盛出半锅直接加热，山药软糯汤清甜。',
    ingredients: [
      { name: '山姆黑猪精肋排', amount: 350, unit: 'g', category: '肉禽硬货', store: '山姆' },
      { name: '山姆温县铁棍山药', amount: 220, unit: 'g', category: '肉禽硬货', store: '山姆' },
      { name: '水果甜玉米（切段）与胡萝卜', amount: 220, unit: 'g', category: '鲜蔬豆品', store: '盒马' }
    ],
    steps: '1. 精肋排冷水焯水洗净，转入砂锅加开水、姜片、甜玉米段小火慢炖40分钟。\n2. 撇净表面浮油，加入去皮铁棍山药与胡萝卜块续炖20分钟，少盐调味。',
    nannyNote: '铁棍山药健脾养胃；炖汤时务必撇去表层浮油，喝清汤吃瘦排骨长胎不长肉。'
  },
  {
    id: 'dish-26',
    name: '番茄豆腐鱼头汤',
    slotType: 'soup',
    category: '滋补靓汤',
    groupBadge: '🍲 滋补靓汤',
    nutritionBadges: ['🦴 高钙好吸收'],
    tags: ['高钙奶白汤', '富含DHA卵磷脂', '酸甜鲜美'],
    ironMg: 2.9,
    calciumMg: 350,
    calories: 310,
    prepTimeMinutes: 35,
    twoMealGuide: '中午一锅熬好浓白番茄鱼头豆腐汤，分中晚两顿饮用，晚间豆腐吸满酸甜鱼汤更开胃。',
    ingredients: [
      { name: '盒马千岛湖有机花鲢鱼头（半个）', amount: 400, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '盒马老北豆腐（切块）', amount: 280, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '沙瓤粉番茄（去皮切块）', amount: 250, unit: 'g', category: '鲜蔬豆品', store: '盒马' }
    ],
    steps: '1. 鱼头去鳃刮净腹内黑膜，擦干两面煎至金黄。\n2. 冲入滚开水大火熬煮10分钟至汤色雪白，下老豆腐块与番茄块。\n3. 中小火慢炖15分钟至汤色微红浓白，少盐撒葱花。',
    nannyNote: '鱼头富含宝宝大脑发育所需的DHA与卵磷脂，搭配老豆腐与酸甜番茄，一碗搞定350mg以上高钙。'
  },
  {
    id: 'dish-27',
    name: '黄豆猪蹄汤',
    slotType: 'soup',
    category: '滋补靓汤',
    groupBadge: '🍲 滋补靓汤',
    nutritionBadges: ['🦴 高钙好吸收', '🩸 高能补铁'],
    tags: ['胶原高钙', '黄豆植物蛋白', '脱油不腻'],
    ironMg: 4.1,
    calciumMg: 265,
    calories: 420,
    prepTimeMinutes: 80,
    twoMealGuide: '中午高压锅炖好后放凉撇掉表层油脂，分两顿温热饮用，软糯不肥腻。',
    ingredients: [
      { name: '山姆黑猪前蹄（斩小块）', amount: 380, unit: 'g', category: '肉禽硬货', store: '山姆' },
      { name: '山姆有机非转基因黄豆（提前泡发）', amount: 80, unit: 'g', category: '肉禽硬货', store: '山姆' },
      { name: '去核红枣与老姜片', amount: 25, unit: 'g', category: '调味辅料', store: '山姆' }
    ],
    steps: '1. 黄豆提前泡发3小时；猪前蹄冷水加姜片焯水洗净。\n2. 猪蹄与黄豆、姜片、红枣入锅慢炖65分钟至软烂脱骨。\n3. 静置后用撇油勺彻底撇净表层浮油，少盐调味。',
    nannyNote: '选猪前蹄（瘦肉和蹄筋多），炖好后务必撇净浮油；泡发炖烂的黄豆钙与铁含量极高。'
  },
  {
    id: 'dish-28',
    name: '虫草花乌鸡红枣汤',
    slotType: 'soup',
    category: '滋补靓汤',
    groupBadge: '🍲 滋补靓汤',
    nutritionBadges: ['🩸 高能补铁'],
    tags: ['气血双补', '金汤清甜', '提高免疫'],
    ironMg: 4.6,
    calciumMg: 140,
    calories: 295,
    prepTimeMinutes: 65,
    twoMealGuide: '中午一盅慢炖好2人中晚两顿份量，金黄清亮不油腻，晚饭直接热透饮用。',
    ingredients: [
      { name: '山姆散养乌骨鸡（半只去皮切块）', amount: 400, unit: 'g', category: '肉禽硬货', store: '山姆' },
      { name: '盒马新鲜虫草花', amount: 60, unit: 'g', category: '鲜蔬豆品', store: '盒马' },
      { name: '新疆若羌灰枣（去核）与铁棍山药', amount: 140, unit: 'g', category: '肉禽硬货', store: '山姆' }
    ],
    steps: '1. 乌鸡块撕去鸡皮及黄色脂肪块，冷水加姜片焯水洗净。\n2. 转入砂锅加足量开水、去核红枣、虫草花小火慢炖40分钟。\n3. 加入山药段续炖15分钟，出锅前撒枸杞与少许盐即可。',
    nannyNote: '乌鸡富含铁、锌与优质氨基酸，去皮炖汤完全不油腻；虫草花清甜提鲜增强孕期抵抗力。'
  }
];

export const DEFAULT_WEEKDAY_CONFIG = [
  // ================= 第一周（Week 1 · 周一至周五） =================
  {
    dayIndex: 0,
    weekNum: 1,
    dayKey: 'mon',
    shortLabel: '周一',
    dayLabel: '第一周·周一',
    meals: { meat: 'dish-01', semi: 'dish-09', veg: 'dish-21', soup: 'dish-25' }
  },
  {
    dayIndex: 1,
    weekNum: 1,
    dayKey: 'tue',
    shortLabel: '周二',
    dayLabel: '第一周·周二',
    meals: { meat: 'dish-02', semi: 'dish-17', veg: 'dish-22', soup: 'dish-26' }
  },
  {
    dayIndex: 2,
    weekNum: 1,
    dayKey: 'wed',
    shortLabel: '周三',
    dayLabel: '第一周·周三',
    meals: { meat: 'dish-04', semi: 'dish-11', veg: 'dish-23', soup: 'dish-28' }
  },
  {
    dayIndex: 3,
    weekNum: 1,
    dayKey: 'thu',
    shortLabel: '周四',
    dayLabel: '第一周·周四',
    meals: { meat: 'dish-03', semi: 'dish-19', veg: 'dish-24', soup: 'dish-27' }
  },
  {
    dayIndex: 4,
    weekNum: 1,
    dayKey: 'fri',
    shortLabel: '周五',
    dayLabel: '第一周·周五',
    meals: { meat: 'dish-05', semi: 'dish-15', veg: 'dish-21', soup: 'dish-25' }
  },
  // ================= 第二周（Week 2 · 下周一至下周五） =================
  {
    dayIndex: 5,
    weekNum: 2,
    dayKey: 'w2_mon',
    shortLabel: '周一',
    dayLabel: '第二周·周一',
    meals: { meat: 'dish-06', semi: 'dish-10', veg: 'dish-22', soup: 'dish-26' }
  },
  {
    dayIndex: 6,
    weekNum: 2,
    dayKey: 'w2_tue',
    shortLabel: '周二',
    dayLabel: '第二周·周二',
    meals: { meat: 'dish-07', semi: 'dish-12', veg: 'dish-23', soup: 'dish-27' }
  },
  {
    dayIndex: 7,
    weekNum: 2,
    dayKey: 'w2_wed',
    shortLabel: '周三',
    dayLabel: '第二周·周三',
    meals: { meat: 'dish-08', semi: 'dish-14', veg: 'dish-24', soup: 'dish-28' }
  },
  {
    dayIndex: 8,
    weekNum: 2,
    dayKey: 'w2_thu',
    shortLabel: '周四',
    dayLabel: '第二周·周四',
    meals: { meat: 'dish-02', semi: 'dish-16', veg: 'dish-21', soup: 'dish-25' }
  },
  {
    dayIndex: 9,
    weekNum: 2,
    dayKey: 'w2_fri',
    shortLabel: '周五',
    dayLabel: '第二周·周五',
    meals: { meat: 'dish-01', semi: 'dish-18', veg: 'dish-22', soup: 'dish-26' }
  }
];

export const BASE_SLOT_KEYS = ['meat', 'semi', 'veg', 'soup'];

export function buildHydratedPlanFromConfig(
  dayConfigs = DEFAULT_WEEKDAY_CONFIG,
  allDishes = SEED_DISHES_28,
  lockedSlots = {}
) {
  const dishMap = new Map(allDishes.map((d) => [d.id, d]));
  const locks = lockedSlots && typeof lockedSlots === 'object' ? lockedSlots : {};

  const days = DEFAULT_WEEKDAY_CONFIG.map((fallbackDay, idx) => {
    const existingDay =
      (Array.isArray(dayConfigs)
        ? dayConfigs.find((d) => d.dayKey === fallbackDay.dayKey) || dayConfigs[idx]
        : null) || {};
    const rawMeals = existingDay.meals || {};

    const resolvedIds = {};
    const activeSlotKeys = [];

    // 1. 标准四菜槽位（支持锁菜 dishId 强制恢复，以及支持被左滑删除 '__deleted__'）
    BASE_SLOT_KEYS.forEach((slotKey) => {
      const lockKey = `${fallbackDay.dayKey}:${slotKey}`;
      const lockedVal = locks[lockKey];
      const val = rawMeals[slotKey];

      if (typeof lockedVal === 'string' && dishMap.has(lockedVal)) {
        resolvedIds[slotKey] = lockedVal;
        activeSlotKeys.push(slotKey);
      } else if (val === '__deleted__') {
        resolvedIds[slotKey] = '__deleted__';
      } else if (val && dishMap.has(val)) {
        resolvedIds[slotKey] = val;
        activeSlotKeys.push(slotKey);
      } else {
        resolvedIds[slotKey] = fallbackDay.meals[slotKey];
        activeSlotKeys.push(slotKey);
      }
    });

    // 2. 用户通过「+ 增加新菜品」额外添加的动态槽位 (extra_*)，以及 lockedSlots 中记录的 extra_* 槽位
    const extraKeysSet = new Set([
      ...Object.keys(rawMeals).filter((k) => k.startsWith('extra_')),
      ...Object.keys(locks)
        .filter((lk) => lk.startsWith(`${fallbackDay.dayKey}:extra_`))
        .map((lk) => lk.split(':')[1])
    ]);

    extraKeysSet.forEach((k) => {
      const lockKey = `${fallbackDay.dayKey}:${k}`;
      const lockedVal = locks[lockKey];
      const rawVal = rawMeals[k];
      if (rawVal === '__deleted__') return;
      const candidateId =
        typeof lockedVal === 'string' && dishMap.has(lockedVal) ? lockedVal : rawVal;
      if (candidateId && dishMap.has(candidateId)) {
        resolvedIds[k] = candidateId;
        activeSlotKeys.push(k);
      }
    });

    const mealsDetailed = {};
    let totalIron = 0;
    let totalCalcium = 0;
    let totalCalories = 0;

    activeSlotKeys.forEach((slotKey) => {
      const dish = dishMap.get(resolvedIds[slotKey]) || SEED_DISHES_28[0];
      mealsDetailed[slotKey] = {
        mealKey: slotKey,
        dishId: dish.id,
        dish
      };
      totalIron += Number(dish.ironMg || 0);
      totalCalcium += Number(dish.calciumMg || 0);
      totalCalories += Number(dish.calories || 0);
    });

    const vegName = mealsDetailed.veg?.dish?.name || '时令鲜蔬';
    const soupName = mealsDetailed.soup?.dish?.name || '滋补汤品';

    return {
      dayIndex: idx,
      weekNum: fallbackDay.weekNum,
      dayKey: fallbackDay.dayKey,
      shortLabel: fallbackDay.shortLabel,
      dayLabel: fallbackDay.dayLabel,
      meals: resolvedIds,
      activeSlotKeys,
      mealsDetailed,
      nannyDaySummary: `中午现炒「${vegName}」与快手菜，一锅慢炖「${soupName}」留晚饭复热，轻松管好孕妇+妈妈2人中晚两顿。`,
      nutrition: {
        ironMg: Number(totalIron.toFixed(1)),
        calciumMg: Math.round(totalCalcium),
        calories: Math.round(totalCalories),
        ironStatus: totalIron >= 15 ? '🩸 补铁充沛' : '建议加红枣/红肉',
        calciumStatus: totalCalcium >= 700 ? '🦴 高钙达标' : '配早晚鲜奶满格'
      }
    };
  });

  return {
    generatedAt: new Date().toISOString(),
    weekTitle: '江浙沪孕期 · 两周10日循环「一荤一半荤一素一汤」黄金食谱',
    targets: { dailyIronMg: 20, dailyCalciumMg: 800 },
    days
  };
}

const HEMA_ORDER_NIGHT_MAP = {
  mon: '第一周·周日晚上（买周一鲜菜）',
  tue: '第一周·周一晚上（买周二鲜菜）',
  wed: '第一周·周二晚上（买周三鲜菜）',
  thu: '第一周·周三晚上（买周四鲜菜）',
  fri: '第一周·周四晚上（买周五鲜菜）',
  w2_mon: '第二周·周日晚上（买下周一鲜菜）',
  w2_tue: '第二周·周一晚上（买下周二鲜菜）',
  w2_wed: '第二周·周二晚上（买下周三鲜菜）',
  w2_thu: '第二周·周三晚上（买下周四鲜菜）',
  w2_fri: '第二周·周四晚上（买下周五鲜菜）'
};

const SLOT_SHORT_LABEL = {
  meat: '🥩 一荤',
  semi: '🦐 一半荤',
  veg: '🥬 一素',
  soup: '🍲 一汤'
};

/**
 * 根据当前双周食谱实时反推：
 * 1. 山姆会员店「两周4批分批备肉」清单（第一周2批 + 第二周2批）
 * 2. 盒马鲜生「T-1 每日买鲜菜」反推下单日历（覆盖第一周与第二周全部10个工作日）
 */
export function buildShoppingDataFromPlan(hydratedPlan, checkedMap = {}) {
  const days = hydratedPlan?.days || [];

  const buildSamBatch = (batchKey, weekNum, batchTitle, orderTimeLabel, batchAdvice, targetDayKeys) => {
    const map = new Map();
    days
      .filter((d) => targetDayKeys.includes(d.dayKey))
      .forEach((day) => {
        Object.keys(day.mealsDetailed || {}).forEach((slotKey) => {
          const dish = day.mealsDetailed?.[slotKey]?.dish;
          if (!dish) return;
          (dish.ingredients || [])
            .filter((ing) => (ing.store || '盒马') === '山姆')
            .forEach((ing) => {
              const itemId = `山姆::${batchKey}::${ing.name.trim()}::${ing.unit}`;
              const globalId = `山姆::${ing.name.trim()}::${ing.unit}`;
              if (!map.has(itemId)) {
                map.set(itemId, {
                  id: itemId,
                  globalId,
                  batchKey,
                  weekNum,
                  name: ing.name.trim(),
                  totalAmount: 0,
                  unit: ing.unit,
                  category: ing.category || '肉禽硬货',
                  store: '山姆',
                  checked: Boolean(checkedMap[itemId] || checkedMap[globalId]),
                  usedIn: []
                });
              }
              const entry = map.get(itemId);
              entry.totalAmount = Number((entry.totalAmount + Number(ing.amount || 0)).toFixed(1));
              entry.usedIn.push({
                dayKey: day.dayKey,
                dayLabel: day.dayLabel,
                mealKey: slotKey,
                mealLabel: SLOT_SHORT_LABEL[slotKey] || '✨ 加菜',
                dishName: dish.name,
                amount: ing.amount,
                unit: ing.unit
              });
            });
        });
      });

    const items = Array.from(map.values());
    return {
      batchKey,
      weekNum,
      batchTitle,
      orderTimeLabel,
      batchAdvice,
      targetDayKeys,
      totalCount: items.length,
      checkedCount: items.filter((i) => i.checked).length,
      items
    };
  };

  const samBatches = [
    buildSamBatch(
      'batch1',
      1,
      '第一周·第1批：管本周一至周三（3天正餐硬货）',
      '📅 建议下单：第一周·周日白天 · 山姆极速达',
      '一次性买齐第一周前半周牛腩、黑猪肉、肋排、乌鸡及有机鸡蛋，按顿分装冷藏',
      ['mon', 'tue', 'wed']
    ),
    buildSamBatch(
      'batch2',
      1,
      '第一周·第2批：管本周四至周五（2天正餐硬货）',
      '📅 建议下单：第一周·周三晚间 · 山姆极速达',
      '二次补货第一周后半周牛柳、牛尾、肥牛卷等鲜肉，确保肉质鲜嫩不冻柴',
      ['thu', 'fri']
    ),
    buildSamBatch(
      'batch3',
      2,
      '第二周·第1批：管下周一至周三（3天正餐硬货）',
      '📅 建议下单：第二周·周日白天 · 山姆极速达',
      '开启第二周循环备肉，买齐下周前半周主荤与炖汤肉禽硬货',
      ['w2_mon', 'w2_tue', 'w2_wed']
    ),
    buildSamBatch(
      'batch4',
      2,
      '第二周·第2批：管下周四至周五（2天正餐硬货）',
      '📅 建议下单：第二周·周三晚间 · 山姆极速达',
      '补齐第二周周四至周五所需山姆冷鲜肉禽硬货',
      ['w2_thu', 'w2_fri']
    )
  ];

  // 盒马 T-1 每日买鲜菜日历（覆盖双周10天）
  const hemaDailyCalendar = days.map((day) => {
    const map = new Map();
    const activeKeys = Object.keys(day.mealsDetailed || {});
    activeKeys.forEach((slotKey) => {
      const dish = day.mealsDetailed?.[slotKey]?.dish;
      if (!dish) return;
      (dish.ingredients || [])
        .filter((ing) => (ing.store || '盒马') === '盒马')
        .forEach((ing) => {
          const itemId = `盒马::${day.dayKey}::${ing.name.trim()}::${ing.unit}`;
          const globalId = `盒马::${ing.name.trim()}::${ing.unit}`;
          if (!map.has(itemId)) {
            map.set(itemId, {
              id: itemId,
              globalId,
              weekNum: day.weekNum || (day.dayKey.startsWith('w2_') ? 2 : 1),
              dayKey: day.dayKey,
              dayLabel: day.dayLabel,
              orderNightLabel:
                HEMA_ORDER_NIGHT_MAP[day.dayKey] || `前一天晚间（买${day.dayLabel}）`,
              name: ing.name.trim(),
              totalAmount: 0,
              unit: ing.unit,
              category: ing.category || '鲜蔬豆品',
              store: '盒马',
              checked: Boolean(checkedMap[itemId] || checkedMap[globalId]),
              usedIn: []
            });
          }
          const entry = map.get(itemId);
          entry.totalAmount = Number((entry.totalAmount + Number(ing.amount || 0)).toFixed(1));
          entry.usedIn.push({
            dayKey: day.dayKey,
            dayLabel: day.dayLabel,
            mealKey: slotKey,
            mealLabel: SLOT_SHORT_LABEL[slotKey] || '✨ 加菜',
            dishName: dish.name,
            amount: ing.amount,
            unit: ing.unit
          });
        });
    });

    const items = Array.from(map.values());
    return {
      weekNum: day.weekNum || (day.dayKey.startsWith('w2_') ? 2 : 1),
      dayKey: day.dayKey,
      dayLabel: day.dayLabel,
      orderNightLabel: HEMA_ORDER_NIGHT_MAP[day.dayKey] || `前一天晚间（买${day.dayLabel}）`,
      dishesSummary: activeKeys
        .map((k) => day.mealsDetailed?.[k]?.dish?.name)
        .filter(Boolean),
      totalCount: items.length,
      checkedCount: items.filter((i) => i.checked).length,
      items
    };
  });

  const allChecklistItems = [
    ...samBatches.flatMap((b) => b.items),
    ...hemaDailyCalendar.flatMap((d) => d.items)
  ];

  return {
    samBatches,
    hemaDailyCalendar,
    totalCount: allChecklistItems.length,
    checkedCount: allChecklistItems.filter((i) => i.checked).length
  };
}
