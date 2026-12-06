/**
 * Quest, achievement and location data. Pure data: add a quest here and it works — nothing in the engine changes.
 *
 * Quest:   { id, category, difficulty, title, description, giver?, autoAccept?, requires?[], pool?:'daily',
 *            objectives:[{ id, event, count, unique?, uniqueField?, match?, text }], rewards:{xp,coins} }
 * Events (emitted via ProgressionSystem.reportActivity):
 *   info:read{key=index}  npc:talk{key=name,tags}  kiosk:read{key=id,tags}  pillar:read{key}  location:enter{key=id,tags}
 *   dm:correct{key=questionId}  lab:open{key=labId}  lab:question{key=qid,lab}  lab:complete{key=lab/module,lab,module}
 *   minigame:win{key=game}  secret:found{key}
 */

export const CATEGORIES = {
  main:        { icon: '⭐', color: '#ffc83d', label: { zh: '主线任务', en: 'Main Quest',          ms: 'Misi Utama' } },
  side:        { icon: '📌', color: '#38bdf8', label: { zh: '支线任务', en: 'Side Quest',          ms: 'Misi Sampingan' } },
  daily:       { icon: '📅', color: '#34d399', label: { zh: '每日任务', en: 'Daily Mission',       ms: 'Misi Harian' } },
  exploration: { icon: '🧭', color: '#a78bfa', label: { zh: '探索任务', en: 'Exploration Mission', ms: 'Misi Penerokaan' } },
  npc:         { icon: '💬', color: '#fb923c', label: { zh: 'NPC 任务', en: 'NPC Mission',         ms: 'Misi NPC' } },
  learning:    { icon: '💻', color: '#22d3ee', label: { zh: '计算机学习任务', en: 'Computing Learning Mission', ms: 'Misi Pembelajaran Komputer' } },
};

/** NPC name → tags attached to `npc:talk` events (used by objectives such as "meet 3 computing experts"). */
export const NPC_TAGS = {
  'Chu Jenn Weng': ['founder', 'expert'], 'Steven Siaw': ['founder', 'expert'], 'Yeoh Shih Hoong': ['founder', 'expert'],
  'Ts Dr Lim SC': ['computing', 'expert'], 'Ms Syira': ['computing', 'expert'], 'Ms Khor JY': ['computing', 'expert'], 'Mr Eng YK': ['computing', 'expert'],
  'Dr Janaka Low': ['education'], 'Cindy': ['education'],
};

/** Walk-in zones. The engine reports `location:enter` the first time (and every time, for daily missions) the player is inside. */
export const LOCATIONS = [
  { id: 'loc_entrance',   x: 1,   z: 45,  r: 9,  y: [3, 7],   tags: ['landmark'],             name: { zh: '主入口广场', en: 'Main Entrance Plaza', ms: 'Plaza Pintu Masuk' } },
  { id: 'loc_courtyard',  x: 0,   z: 0,   r: 12, y: [3, 7],   tags: ['landmark', 'green'],    name: { zh: '中央圆形庭院', en: 'Central Courtyard', ms: 'Laman Dalaman Bulat' } },
  { id: 'loc_atrium',     x: 36,  z: 0,   r: 8,  y: [3, 7],   tags: ['landmark', 'building'], name: { zh: 'VITROX 大楼中庭', en: 'VITROX Building Atrium', ms: 'Atrium Bangunan VITROX' } },
  { id: 'loc_gallery',    x: 12,  z: 15,  r: 7,  y: [3, 7],   tags: ['landmark', 'building'], name: { zh: 'ViTrox 展览廊', en: 'ViTrox Gallery', ms: 'Galeri ViTrox' } },
  { id: 'loc_canteen',    x: 36,  z: -13, r: 7,  y: [3, 7],   tags: ['landmark', 'building'], name: { zh: '食堂', en: 'Canteen', ms: 'Kantin' } },
  { id: 'loc_roof',       x: 12,  z: 10,  r: 9,  y: [11, 15], tags: ['landmark', 'green'],    name: { zh: '绿色屋顶花园', en: 'Green Roof Garden', ms: 'Taman Bumbung Hijau' } },
  { id: 'loc_academy',    x: 46,  z: 8,   r: 10, y: [15, 19], tags: ['landmark', 'building', 'tech'], name: { zh: '计算机学院实验室', en: 'Computing Academy Labs', ms: 'Makmal Akademi Pengkomputeran' } },
  { id: 'loc_datamine',   x: 46,  z: -8,  r: 10, y: [15, 19], tags: ['landmark', 'building', 'tech'], name: { zh: 'DataMine 电脑室', en: 'DataMine Computer Room', ms: 'Bilik Komputer DataMine' } },
  { id: 'loc_labbuilding',x: -22, z: -38, r: 10, y: [3, 7],   tags: ['landmark', 'building'], name: { zh: '实验楼', en: 'Lab Building', ms: 'Bangunan Makmal' } },
  { id: 'loc_court',      x: -55, z: 25,  r: 10, y: [3, 7],   tags: ['landmark'],             name: { zh: '篮球场', en: 'Basketball Court', ms: 'Gelanggang Bola Keranjang' } },
  { id: 'loc_fishpond',   x: 112, z: -7,  r: 20, y: [3, 7],   tags: ['landmark', 'eastside', 'green'], name: { zh: 'Campus 3.0 鱼池庭院', en: 'Campus 3.0 Fish-Pond Court', ms: 'Halaman Kolam Ikan Campus 3.0' } },
  { id: 'loc_education',  x: 177, z: -7,  r: 22, y: [3, 8],   tags: ['landmark', 'eastside', 'building'], name: { zh: 'ViTrox Education', en: 'ViTrox Education', ms: 'ViTrox Education' } },
  { id: 'loc_sakura',     x: 177, z: 25,  r: 14, y: [3, 7],   tags: ['landmark', 'eastside', 'green'], name: { zh: '樱花花园', en: 'Sakura Garden', ms: 'Taman Sakura' } },
];

const T = (zh, en, ms) => ({ zh, en, ms });

export const QUESTS = [
  /* ───────────── MAIN QUEST CHAIN ───────────── */
  { id: 'main_welcome', category: 'main', difficulty: 'easy', autoAccept: true,
    title: T('欢迎来到 ViTrox', 'Welcome to ViTrox', 'Selamat Datang ke ViTrox'),
    description: T('找到篮球场南门的 Game Master，完成新手教学。', 'Find the Game Master at the basketball court\'s south gate and finish the tutorial.', 'Cari Game Master di pintu selatan gelanggang bola keranjang dan selesaikan tutorial.'),
    objectives: [{ id: 'gm', event: 'npc:talk', count: 1, unique: true, match: { key: 'Game Master' }, text: T('和 Game Master 对话', 'Talk to the Game Master', 'Berbual dengan Game Master') }],
    rewards: { xp: 30, coins: 10 } },

  { id: 'main_explore_campus', category: 'main', difficulty: 'normal', autoAccept: true, requires: ['main_welcome'],
    title: T('任务 1：探索园区', 'Quest 1: Explore the Campus', 'Misi 1: Terokai Kampus'),
    description: T('参观 5 处重要的园区地点——入口、庭院、展览廊、食堂、屋顶花园……任选。', 'Visit five important campus locations — the entrance, courtyard, gallery, canteen, roof garden… your pick.', 'Lawati lima lokasi penting kampus — pintu masuk, halaman, galeri, kantin, taman bumbung… pilihan anda.'),
    objectives: [{ id: 'places', event: 'location:enter', count: 5, unique: true, match: { tag: 'landmark' }, text: T('参观重要地点', 'Visit landmark locations', 'Lawati lokasi penting') }],
    rewards: { xp: 100, coins: 30 } },

  { id: 'main_meet_experts', category: 'main', difficulty: 'normal', autoAccept: true, requires: ['main_explore_campus'],
    title: T('任务 2：认识计算机专家', 'Quest 2: Meet the Computing Experts', 'Misi 2: Kenali Pakar Pengkomputeran'),
    description: T('到 VITROX 大楼四楼电脑室，和 Computing School 的讲师聊聊。', 'Go to the 4th-floor computer rooms of the VITROX building and talk to the Computing School lecturers.', 'Pergi ke bilik komputer tingkat 4 bangunan VITROX dan berbual dengan pensyarah Computing School.'),
    objectives: [{ id: 'experts', event: 'npc:talk', count: 3, unique: true, match: { tag: 'computing' }, text: T('和 3 位计算机讲师对话', 'Talk to 3 computing lecturers', 'Berbual dengan 3 pensyarah komputer') }],
    rewards: { xp: 100, coins: 30 } },

  { id: 'main_programming', category: 'main', difficulty: 'normal', autoAccept: true, requires: ['main_meet_experts'],
    title: T('任务 3：编程挑战', 'Quest 3: Programming Challenge', 'Misi 3: Cabaran Pengaturcaraan'),
    description: T('在编程实验室完成任意一个编程活动（C、C++、Python、JavaScript 或 HTML/CSS）。', 'Finish any programming activity in the Programming Lab (C, C++, Python, JavaScript or HTML/CSS).', 'Selesaikan mana-mana aktiviti pengaturcaraan di Makmal Pengaturcaraan (C, C++, Python, JavaScript atau HTML/CSS).'),
    objectives: [{ id: 'prog', event: 'lab:complete', count: 1, unique: true, match: { lab: 'programming' }, text: T('完成 1 个编程活动', 'Complete 1 programming activity', 'Selesaikan 1 aktiviti pengaturcaraan') }],
    rewards: { xp: 120, coins: 40 } },

  { id: 'main_database', category: 'main', difficulty: 'normal', autoAccept: true, requires: ['main_programming'],
    title: T('任务 4：数据库探险家', 'Quest 4: Database Explorer', 'Misi 4: Penjelajah Pangkalan Data'),
    description: T('在数据库实验室完成两个知识挑战。', 'Complete two knowledge challenges in the Database Lab.', 'Selesaikan dua cabaran pengetahuan di Makmal Pangkalan Data.'),
    objectives: [{ id: 'db', event: 'lab:complete', count: 2, unique: true, match: { lab: 'database' }, text: T('完成 2 个数据库挑战', 'Complete 2 database challenges', 'Selesaikan 2 cabaran pangkalan data') }],
    rewards: { xp: 120, coins: 40 } },

  { id: 'main_technology', category: 'main', difficulty: 'normal', autoAccept: true, requires: ['main_database'],
    title: T('任务 5：科技探索者', 'Quest 5: Technology Explorer', 'Misi 5: Penjelajah Teknologi'),
    description: T('参观全部 5 个科技学习站：编程、数据库、网络、人工智能、网络安全。', 'Visit all five technology learning stations: Programming, Database, Networking, AI and Cybersecurity.', 'Lawati kesemua lima stesen pembelajaran teknologi: Pengaturcaraan, Pangkalan Data, Rangkaian, AI dan Keselamatan Siber.'),
    objectives: [{ id: 'stations', event: 'lab:open', count: 5, unique: true, text: T('参观学习站', 'Visit learning stations', 'Lawati stesen pembelajaran') }],
    rewards: { xp: 150, coins: 50 } },

  { id: 'main_scholar', category: 'main', difficulty: 'hard', autoAccept: true, requires: ['main_technology'],
    title: T('终章：ViTrox 科技学者', 'Finale: ViTrox Tech Scholar', 'Kemuncak: Sarjana Teknologi ViTrox'),
    description: T('读完 10 个金色信息方块，并答对全部 10 道 DataMine 题目。', 'Read all 10 golden info blocks and answer all 10 DataMine questions correctly.', 'Baca kesemua 10 blok maklumat emas dan jawab kesemua 10 soalan DataMine dengan betul.'),
    objectives: [
      { id: 'info', event: 'info:read', count: 10, unique: true, text: T('阅读金色信息方块', 'Read golden info blocks', 'Baca blok maklumat emas') },
      { id: 'dm', event: 'dm:correct', count: 10, unique: true, text: T('答对 DataMine 题目', 'Answer DataMine questions correctly', 'Jawab soalan DataMine dengan betul') }],
    rewards: { xp: 300, coins: 100 } },

  /* ───────────── EXPLORATION ───────────── */
  { id: 'exp_architecture', category: 'exploration', difficulty: 'easy', requires: ['main_welcome'],
    title: T('建筑小学者', 'Architecture Scholar', 'Sarjana Seni Bina'),
    description: T('阅读 5 个金色信息方块，了解园区的设计理念。', 'Read five golden info blocks to learn the ideas behind the campus design.', 'Baca lima blok maklumat emas untuk mengetahui idea di sebalik reka bentuk kampus.'),
    objectives: [{ id: 'info', event: 'info:read', count: 5, unique: true, text: T('阅读信息方块', 'Read info blocks', 'Baca blok maklumat') }],
    rewards: { xp: 60, coins: 20 } },
  { id: 'exp_eastside', category: 'exploration', difficulty: 'normal', requires: ['main_welcome'],
    title: T('东翼故事', 'East Side Story', 'Kisah Sayap Timur'),
    description: T('走到园区东边：鱼池庭院、ViTrox Education 和樱花花园。', 'Walk to the east of the campus: the fish-pond court, ViTrox Education and the sakura garden.', 'Berjalan ke timur kampus: halaman kolam ikan, ViTrox Education dan taman sakura.'),
    objectives: [{ id: 'east', event: 'location:enter', count: 3, unique: true, match: { tag: 'eastside' }, text: T('参观东翼 3 处地点', 'Visit 3 east-side places', 'Lawati 3 tempat di sayap timur') }],
    rewards: { xp: 70, coins: 25 } },
  { id: 'exp_green', category: 'exploration', difficulty: 'easy', requires: ['main_welcome'],
    title: T('绿手指', 'Green Thumb', 'Jari Hijau'),
    description: T('走访园区里 3 处绿地：庭院、屋顶花园、鱼池庭院或樱花花园。', 'Visit three green spaces: the courtyard, roof garden, fish-pond court or sakura garden.', 'Lawati tiga ruang hijau: halaman, taman bumbung, halaman kolam ikan atau taman sakura.'),
    objectives: [{ id: 'green', event: 'location:enter', count: 3, unique: true, match: { tag: 'green' }, text: T('参观绿地', 'Visit green spaces', 'Lawati ruang hijau') }],
    rewards: { xp: 50, coins: 15 } },
  { id: 'exp_values', category: 'exploration', difficulty: 'easy', giver: 'Siti', requires: ['main_welcome'],
    title: T('活出核心价值', 'Live the Values', 'Hayati Nilai Teras'),
    description: T('Siti 想知道你认不认识 ViTrox 的 I.A.C.T.G. 核心价值——去入口左侧的 5 根石柱前读一读。', 'Siti wonders if you know ViTrox\'s I.A.C.T.G. core values — read the five stone pillars to the left of the entrance.', 'Siti ingin tahu sama ada anda mengenali nilai teras I.A.C.T.G. ViTrox — baca lima tiang batu di sebelah kiri pintu masuk.'),
    objectives: [{ id: 'pillars', event: 'pillar:read', count: 5, unique: true, text: T('阅读价值石柱', 'Read value pillars', 'Baca tiang nilai') }],
    rewards: { xp: 70, coins: 25 } },
  { id: 'exp_programmes', category: 'exploration', difficulty: 'normal', giver: 'Cindy', requires: ['main_welcome'],
    title: T('课程猎人', 'Programme Hunter', 'Pemburu Program'),
    description: T('Cindy 请你看看 ViTrox College 的课程展示亭——至少读 4 个。', 'Cindy asks you to browse ViTrox College\'s programme kiosks — read at least four.', 'Cindy meminta anda melihat kiosk program ViTrox College — baca sekurang-kurangnya empat.'),
    objectives: [{ id: 'kiosks', event: 'kiosk:read', count: 4, unique: true, text: T('阅读课程展示亭', 'Read programme kiosks', 'Baca kiosk program') }],
    rewards: { xp: 70, coins: 25 } },

  /* ───────────── NPC MISSIONS ───────────── */
  { id: 'npc_aina', category: 'npc', difficulty: 'easy', giver: 'Aina', requires: ['main_welcome'],
    title: T('罚球好友', 'Free-Throw Friend', 'Rakan Lontaran Percuma'),
    description: T('Aina 在篮球场等你：赢下一轮罚球挑战（命中 3 球以上）。', 'Aina is waiting at the court: win a free-throw round (3 or more shots).', 'Aina menunggu di gelanggang: menangi satu pusingan lontaran percuma (3 bola atau lebih).'),
    objectives: [{ id: 'win', event: 'minigame:win', count: 1, match: { game: 'basketball' }, text: T('赢下罚球挑战', 'Win the free-throw challenge', 'Menangi cabaran lontaran percuma') }],
    rewards: { xp: 60, coins: 20 } },
  { id: 'npc_priya', category: 'npc', difficulty: 'normal', giver: 'Priya', requires: ['main_welcome'],
    title: T('火眼金睛', 'Eagle Eye', 'Mata Helang'),
    description: T('Priya 需要质检帮手：在「找次品」小游戏里至少抓到 4 个次品。', 'Priya needs a quality-control helper: catch at least 4 defects in the Defect Spotter game.', 'Priya memerlukan pembantu kawalan kualiti: tangkap sekurang-kurangnya 4 kecacatan dalam permainan Pengesan Kecacatan.'),
    objectives: [{ id: 'win', event: 'minigame:win', count: 1, match: { game: 'defect' }, text: T('通过找次品挑战', 'Pass the Defect Spotter', 'Lulus Pengesan Kecacatan') }],
    rewards: { xp: 70, coins: 25 } },
  { id: 'npc_grace', category: 'npc', difficulty: 'easy', giver: 'Grace', requires: ['main_welcome'],
    title: T('公司史学家', 'Company Historian', 'Ahli Sejarah Syarikat'),
    description: T('Grace 想让你看看 ViTrox 的历史：逛逛展览廊，再去读那台启发公司的相机。', 'Grace wants you to see ViTrox\'s history: walk the gallery and read about the camera that inspired the company.', 'Grace mahu anda melihat sejarah ViTrox: jalan di galeri dan baca tentang kamera yang mengilhamkan syarikat.'),
    objectives: [
      { id: 'gallery', event: 'location:enter', count: 1, match: { key: 'loc_gallery' }, text: T('参观展览廊', 'Visit the gallery', 'Lawati galeri') },
      { id: 'camera', event: 'info:read', count: 1, match: { key: '7' }, text: T('阅读相机的故事', 'Read the camera story', 'Baca kisah kamera') }],
    rewards: { xp: 60, coins: 20 } },
  { id: 'npc_chef', category: 'npc', difficulty: 'easy', giver: 'Chef Tan', requires: ['main_welcome'],
    title: T('午餐跑腿', 'Lunch Run', 'Larian Makan Tengah Hari'),
    description: T('Chef Tan 请你帮忙跑一趟：去入口广场、中央庭院和食堂转一圈。', 'Chef Tan needs you to run a loop: the entrance plaza, the central courtyard, then the canteen.', 'Chef Tan meminta anda berlari satu pusingan: plaza pintu masuk, halaman tengah, kemudian kantin.'),
    objectives: [
      { id: 'a', event: 'location:enter', count: 1, match: { key: 'loc_entrance' }, text: T('入口广场', 'Entrance plaza', 'Plaza pintu masuk') },
      { id: 'b', event: 'location:enter', count: 1, match: { key: 'loc_courtyard' }, text: T('中央庭院', 'Central courtyard', 'Halaman tengah') },
      { id: 'c', event: 'location:enter', count: 1, match: { key: 'loc_canteen' }, text: T('食堂', 'Canteen', 'Kantin') }],
    rewards: { xp: 50, coins: 15 } },
  { id: 'npc_kumar', category: 'npc', difficulty: 'easy', giver: 'Kumar', requires: ['main_welcome'],
    title: T('屋顶园丁的朋友', 'The Roof Gardener\'s Friend', 'Kawan Tukang Kebun Bumbung'),
    description: T('Kumar 在屋顶照顾植物：去读读「绿色屋顶花园」的信息方块。', 'Kumar looks after the roof plants: read the "Green Roof Garden" info block.', 'Kumar menjaga tumbuhan di bumbung: baca blok maklumat "Taman Bumbung Hijau".'),
    objectives: [{ id: 'roof', event: 'info:read', count: 1, match: { key: '3' }, text: T('阅读绿色屋顶花园', 'Read the Green Roof Garden block', 'Baca blok Taman Bumbung Hijau') }],
    rewards: { xp: 40, coins: 15 } },

  /* ───────────── COMPUTING LEARNING MISSIONS ───────────── */
  { id: 'learn_datamine', category: 'learning', difficulty: 'normal', giver: 'Ts Dr Lim SC', requires: ['main_welcome'],
    title: T('DataMine 毕业生', 'DataMine Graduate', 'Graduan DataMine'),
    description: T('Dr Lim 的挑战：答对全部 10 道 DataMine 题目。', 'Dr Lim\'s challenge: answer all 10 DataMine questions correctly.', 'Cabaran Dr Lim: jawab kesemua 10 soalan DataMine dengan betul.'),
    objectives: [{ id: 'dm', event: 'dm:correct', count: 10, unique: true, text: T('答对 DataMine 题目', 'Correct DataMine answers', 'Jawapan DataMine yang betul') }],
    rewards: { xp: 120, coins: 40 } },
  { id: 'learn_network', category: 'learning', difficulty: 'normal', giver: 'Ms Syira', requires: ['main_welcome'],
    title: T('网络工程师', 'Network Engineer', 'Jurutera Rangkaian'),
    description: T('Syira 老师：在网络实验室完成两个活动。', 'Ms Syira: complete two activities in the Networking Lab.', 'Cik Syira: selesaikan dua aktiviti di Makmal Rangkaian.'),
    objectives: [{ id: 'net', event: 'lab:complete', count: 2, unique: true, match: { lab: 'networking' }, text: T('完成网络活动', 'Complete networking activities', 'Selesaikan aktiviti rangkaian') }],
    rewards: { xp: 110, coins: 35 } },
  { id: 'learn_ai', category: 'learning', difficulty: 'normal', giver: 'Mr Eng YK', requires: ['main_welcome'],
    title: T('人工智能先锋', 'AI Pioneer', 'Perintis AI'),
    description: T('Eng 老师：在人工智能实验室完成两个活动。', 'Mr Eng: complete two activities in the Artificial Intelligence Lab.', 'Encik Eng: selesaikan dua aktiviti di Makmal Kecerdasan Buatan.'),
    objectives: [{ id: 'ai', event: 'lab:complete', count: 2, unique: true, match: { lab: 'ai' }, text: T('完成 AI 活动', 'Complete AI activities', 'Selesaikan aktiviti AI') }],
    rewards: { xp: 110, coins: 35 } },
  { id: 'learn_cyber', category: 'learning', difficulty: 'normal', giver: 'Jason', requires: ['main_welcome'],
    title: T('网络安全守护者', 'Cyber Guardian', 'Pengawal Siber'),
    description: T('Jason 提醒你：在网络安全实验室完成两个活动，学会保护自己。', 'Jason reminds you: complete two activities in the Cybersecurity Lab and learn to protect yourself.', 'Jason mengingatkan anda: selesaikan dua aktiviti di Makmal Keselamatan Siber dan belajar melindungi diri.'),
    objectives: [{ id: 'cyber', event: 'lab:complete', count: 2, unique: true, match: { lab: 'cyber' }, text: T('完成安全活动', 'Complete security activities', 'Selesaikan aktiviti keselamatan') }],
    rewards: { xp: 110, coins: 35 } },
  { id: 'learn_allrounder', category: 'learning', difficulty: 'hard', requires: ['main_programming'],
    title: T('全能学习者', 'The All-Rounder', 'Pelajar Serba Boleh'),
    description: T('在 5 个不同的实验室各完成至少一个活动。', 'Complete at least one activity in each of the five labs.', 'Selesaikan sekurang-kurangnya satu aktiviti dalam setiap lima makmal.'),
    objectives: [{ id: 'all', event: 'lab:complete', count: 5, unique: true, uniqueField: 'lab', text: T('不同实验室的活动', 'Activities in different labs', 'Aktiviti di makmal berbeza') }],
    rewards: { xp: 200, coins: 70 } },

  /* ───────────── SIDE QUEST ───────────── */
  { id: 'side_sports', category: 'side', difficulty: 'normal', requires: ['main_welcome'],
    title: T('赢家全包', 'Winner Takes All', 'Pemenang Mengambil Semua'),
    description: T('在园区的两个小游戏里都取胜：罚球挑战和找次品。', 'Win both mini-games on campus: the Free-Throw Challenge and the Defect Spotter.', 'Menang kedua-dua permainan mini di kampus: Cabaran Lontaran Percuma dan Pengesan Kecacatan.'),
    objectives: [{ id: 'games', event: 'minigame:win', count: 2, unique: true, text: T('赢下小游戏', 'Win mini-games', 'Menangi permainan mini') }],
    rewards: { xp: 90, coins: 30 } },
  { id: 'side_talkative', category: 'side', difficulty: 'normal', requires: ['main_welcome'],
    title: T('社交达人', 'Social Butterfly', 'Kupu-kupu Sosial'),
    description: T('和 10 位不同的角色聊天。', 'Chat with ten different characters.', 'Berbual dengan sepuluh watak berbeza.'),
    objectives: [{ id: 'chat', event: 'npc:talk', count: 10, unique: true, text: T('和不同角色对话', 'Talk to different characters', 'Berbual dengan watak berbeza') }],
    rewards: { xp: 90, coins: 30 } },
  { id: 'side_founders', category: 'side', difficulty: 'normal', requires: ['main_explore_campus'],
    title: T('创办人故事', 'The Founders\' Story', 'Kisah Pengasas'),
    description: T('找到并和 ViTrox 的三位创办人交谈。', 'Find and talk to ViTrox\'s three co-founders.', 'Cari dan berbual dengan tiga pengasas bersama ViTrox.'),
    objectives: [{ id: 'founders', event: 'npc:talk', count: 3, unique: true, match: { tag: 'founder' }, text: T('和创办人对话', 'Talk to the founders', 'Berbual dengan pengasas') }],
    rewards: { xp: 100, coins: 35 } },

  /* ───────────── DAILY MISSION POOL (3 are picked per day) ───────────── */
  { id: 'd_talk3', pool: 'daily', category: 'daily', difficulty: 'easy',
    title: T('今日闲聊', 'Daily Chat', 'Sembang Harian'), description: T('今天和 3 位不同的角色聊天。', 'Chat with 3 different characters today.', 'Berbual dengan 3 watak berbeza hari ini.'),
    objectives: [{ id: 'n', event: 'npc:talk', count: 3, unique: true, text: T('和角色对话', 'Talk to characters', 'Berbual dengan watak') }], rewards: { xp: 20, coins: 8 } },
  { id: 'd_read2', pool: 'daily', category: 'daily', difficulty: 'easy',
    title: T('今日一读', 'Daily Reading', 'Bacaan Harian'), description: T('今天阅读 2 个金色信息方块。', 'Read 2 golden info blocks today.', 'Baca 2 blok maklumat emas hari ini.'),
    objectives: [{ id: 'n', event: 'info:read', count: 2, unique: true, text: T('阅读信息方块', 'Read info blocks', 'Baca blok maklumat') }], rewards: { xp: 20, coins: 8 } },
  { id: 'd_visit3', pool: 'daily', category: 'daily', difficulty: 'easy',
    title: T('今日漫步', 'Daily Stroll', 'Jalan-jalan Harian'), description: T('今天走访 3 处不同的园区地点。', 'Visit 3 different campus locations today.', 'Lawati 3 lokasi kampus berbeza hari ini.'),
    objectives: [{ id: 'n', event: 'location:enter', count: 3, unique: true, text: T('参观地点', 'Visit locations', 'Lawati lokasi') }], rewards: { xp: 20, coins: 8 } },
  { id: 'd_dm3', pool: 'daily', category: 'daily', difficulty: 'normal',
    title: T('今日 DataMine', 'Daily DataMine', 'DataMine Harian'), description: T('今天答对 3 道 DataMine 题目。', 'Answer 3 DataMine questions correctly today.', 'Jawab 3 soalan DataMine dengan betul hari ini.'),
    objectives: [{ id: 'n', event: 'dm:correct', count: 3, unique: true, text: T('答对题目', 'Correct answers', 'Jawapan betul') }], rewards: { xp: 25, coins: 10 } },
  { id: 'd_lab5', pool: 'daily', category: 'daily', difficulty: 'normal',
    title: T('今日练习', 'Daily Practice', 'Latihan Harian'), description: T('在学习实验室里答对 5 道题。', 'Answer 5 questions correctly in the learning labs.', 'Jawab 5 soalan dengan betul di makmal pembelajaran.'),
    objectives: [{ id: 'n', event: 'lab:question', count: 5, unique: true, text: T('答对实验室题目', 'Correct lab answers', 'Jawapan makmal yang betul') }], rewards: { xp: 25, coins: 10 } },
  { id: 'd_kiosk2', pool: 'daily', category: 'daily', difficulty: 'easy',
    title: T('今日课程', 'Daily Programmes', 'Program Harian'), description: T('今天阅读 2 个课程展示亭。', 'Read 2 programme kiosks today.', 'Baca 2 kiosk program hari ini.'),
    objectives: [{ id: 'n', event: 'kiosk:read', count: 2, unique: true, text: T('阅读展示亭', 'Read kiosks', 'Baca kiosk') }], rewards: { xp: 20, coins: 8 } },
  { id: 'd_minigame', pool: 'daily', category: 'daily', difficulty: 'normal',
    title: T('今日小赢家', 'Daily Winner', 'Pemenang Harian'), description: T('今天赢下一个小游戏。', 'Win a mini-game today.', 'Menangi satu permainan mini hari ini.'),
    objectives: [{ id: 'n', event: 'minigame:win', count: 1, text: T('赢下小游戏', 'Win a mini-game', 'Menangi permainan mini') }], rewards: { xp: 30, coins: 12 } },
  { id: 'd_module', pool: 'daily', category: 'daily', difficulty: 'hard',
    title: T('今日学习', 'Daily Lesson', 'Pelajaran Harian'), description: T('今天完成一个学习实验室的活动。', 'Finish one learning-lab activity today.', 'Selesaikan satu aktiviti makmal pembelajaran hari ini.'),
    objectives: [{ id: 'n', event: 'lab:complete', count: 1, text: T('完成实验室活动', 'Finish a lab activity', 'Selesaikan aktiviti makmal') }], rewards: { xp: 30, coins: 12 } },
];

/** Achievements: { id, icon, title, desc, when:{...}, reward? }  (rules documented in AchievementSystem) */
export const ACHIEVEMENTS = [
  { id: 'first_steps', icon: '👋', title: T('第一次问候', 'First Hello', 'Sapaan Pertama'),            desc: T('和一位角色聊天。', 'Talk to a character.', 'Berbual dengan seorang watak.'),                         when: { seen: 'npc:talk', count: 1 },       reward: { xp: 10, coins: 2 } },
  { id: 'chatterbox',  icon: '💬', title: T('话匣子', 'Chatterbox', 'Peramah'),                         desc: T('和 10 位角色聊天。', 'Talk to 10 characters.', 'Berbual dengan 10 watak.'),                              when: { seen: 'npc:talk', count: 10 },      reward: { xp: 30, coins: 10 } },
  { id: 'scholar',     icon: '🏛️', title: T('建筑学者', 'Architecture Scholar', 'Sarjana Seni Bina'),   desc: T('读完 10 个信息方块。', 'Read all 10 info blocks.', 'Baca kesemua 10 blok maklumat.'),                    when: { seen: 'info:read', count: 10 },     reward: { xp: 50, coins: 20 } },
  { id: 'explorer',    icon: '🧭', title: T('园区探险家', 'Campus Explorer', 'Penjelajah Kampus'),      desc: T('参观 8 处地点。', 'Visit 8 locations.', 'Lawati 8 lokasi.'),                                           when: { seen: 'location:enter', count: 8 }, reward: { xp: 40, coins: 15 } },
  { id: 'values',      icon: '💎', title: T('价值守护者', 'Value Keeper', 'Penjaga Nilai'),             desc: T('读完 5 根价值石柱。', 'Read all 5 value pillars.', 'Baca kesemua 5 tiang nilai.'),                       when: { seen: 'pillar:read', count: 5 },    reward: { xp: 30, coins: 10 } },
  { id: 'quiz_master', icon: '🧠', title: T('问答大师', 'Quiz Master', 'Pakar Kuiz'),                   desc: T('答对 10 道 DataMine 题目。', 'Answer all 10 DataMine questions.', 'Jawab kesemua 10 soalan DataMine.'),   when: { seen: 'dm:correct', count: 10 },    reward: { xp: 60, coins: 20 } },
  { id: 'coder',       icon: '⌨️', title: T('初级程序员', 'Junior Coder', 'Pengaturcara Junior'),       desc: T('完成第一个实验室活动。', 'Finish your first lab activity.', 'Selesaikan aktiviti makmal pertama anda.'), when: { seen: 'lab:complete', count: 1 },   reward: { xp: 30, coins: 10 } },
  { id: 'polymath',    icon: '🎓', title: T('博学者', 'Polymath', 'Polimat'),                           desc: T('完成 5 个实验室里的全部活动。', 'Master every activity in all 5 labs.', 'Kuasai semua aktiviti di kesemua 5 makmal.'), when: { labs: 5 },                  reward: { xp: 150, coins: 50 } },
  { id: 'champion',    icon: '🏆', title: T('小游戏冠军', 'Mini-Game Champ', 'Juara Permainan Mini'),   desc: T('赢下两个小游戏。', 'Win both mini-games.', 'Menang kedua-dua permainan mini.'),                        when: { seen: 'minigame:win', count: 2 },   reward: { xp: 40, coins: 15 } },
  { id: 'questy',      icon: '📜', title: T('任务达人', 'Quest Runner', 'Pelari Misi'),                 desc: T('完成 5 个任务。', 'Complete 5 quests.', 'Selesaikan 5 misi.'),                                         when: { quests: 5 },                reward: { xp: 50, coins: 20 } },
  { id: 'level5',      icon: '⬆️', title: T('等级 5', 'Level 5', 'Tahap 5'),                            desc: T('升到 5 级。', 'Reach level 5.', 'Capai tahap 5.'),                                                     when: { level: 5 },                 reward: { xp: 0, coins: 25 } },
  { id: 'level10',     icon: '🌟', title: T('等级 10', 'Level 10', 'Tahap 10'),                         desc: T('升到 10 级。', 'Reach level 10.', 'Capai tahap 10.'),                                                  when: { level: 10 },                reward: { xp: 0, coins: 60 } },
  { id: 'secret',      icon: '🥚', title: T('隐藏的朋友', 'Hidden Friend', 'Rakan Tersembunyi'),        desc: T('找到藏起来的角色。', 'Find the hidden character.', 'Cari watak tersembunyi.'),                           when: { seen: 'secret:found', count: 1 },  reward: { xp: 0, coins: 30 } },
];
