/** Campus characters: position, look, role and dialogue in zh / en / ms. Pure data; the engine builds the avatars. */
export const NPCS = [
  { name:'Game Master', color:0xffd23f, tie:0x333333, expr:'happy', range:2, x:-45.5, y:4, z:2.5, baseYaw:Math.PI,
    role:{ zh:'游戏向导', en:'Game Master', ms:'Game Master' },
    dialog:{
      zh:'🎮 嗨，我是 Game Master，先教你怎么玩这个游戏！⌨️ 移动用 WASD，🖱️ 鼠标转视角，⬆️ 空格跳跃，✈️ 按 F 切换飞行模式。🧱 左下角的快捷栏是你手上的方块，按数字键 1-9 或滚动鼠标滚轮切换。🎯 瞄准一个方块——⛏️ 鼠标左键可以「打掉」它，🧱 鼠标右键则会把你手上选中的方块「放」在你面对的那一面。💬 走近 NPC 或金色信息方块时按 E 可以互动/阅读，📋 按 Q 能看任务清单。🎉 祝你在 ViTrox Campus 玩得开心！😄 对了，友情提醒：「再放一个方块就好」这句话，往往一不小心就变成「再玩三个小时」——我们都是这样过来的！',
      en:"🎮 Hi, I'm the Game Master — let me show you how to play! ⌨️ Move with WASD, 🖱️ look around with the mouse, ⬆️ jump with Space, and ✈️ press F to toggle flying. 🧱 The hotbar in the bottom-left is the block in your hand — switch it with number keys 1-9 or the mouse scroll wheel. 🎯 Aim at a block: ⛏️ left-click breaks it, and 🧱 right-click places the block you're holding onto the face you're looking at. 💬 Press E near an NPC or a golden info block to interact or read, and 📋 press Q to see your quest checklist. 🎉 Have fun exploring ViTrox Campus! 😄 Oh, and fair warning: \"just one more block\" has a sneaky way of turning into three more hours — we've all been there!",
      ms:'🎮 Hai, saya Game Master — biar saya tunjukkan cara bermain! ⌨️ Bergerak dengan WASD, 🖱️ pusingkan pandangan dengan tetikus, ⬆️ lompat dengan Space, dan ✈️ tekan F untuk bertukar mod terbang. 🧱 Bar pantas di bawah kiri ialah blok di tangan anda — tukar dengan kekunci nombor 1-9 atau roda tetikus. 🎯 Bidik satu blok: ⛏️ klik kiri memecahkannya, dan 🧱 klik kanan meletakkan blok yang anda pegang pada permukaan yang anda hadapi. 💬 Tekan E berhampiran NPC atau blok maklumat emas untuk berinteraksi/membaca, dan 📋 tekan Q untuk melihat senarai misi anda. 🎉 Selamat berseronok meneroka ViTrox Campus! 😄 Oh, dan amaran mesra: "letak satu blok lagi sahaja" selalunya bertukar menjadi "main tiga jam lagi" tanpa disedari — kita semua pernah alaminya!' } },
  { name:'Ahmad', color:0x2c4a86, expr:'neutral', x:3.5, y:4, z:55.5, baseYaw:Math.PI,
    role:{ zh:'保安', en:'Security Guard', ms:'Pengawal Keselamatan' },
    dialog:{
      zh:'欢迎来到 ViTrox Campus 2.0！沿着这条步道直走就是没有大门的入口——对，我们这里连大门都不需要。记得找找园区里 10 个金色信息方块，按 E 就能学到建筑知识！',
      en:'Welcome to ViTrox Campus 2.0! Follow this path straight ahead and you will reach the entrance with no door — yes, we do not even need a gate here. Look for the 10 golden info blocks around the campus and press E to learn!',
      ms:'Selamat datang ke ViTrox Campus 2.0! Ikut laluan ini terus dan anda akan sampai ke pintu masuk tanpa pintu — ya, kami tidak perlukan pagar pun. Cari 10 blok maklumat emas di sekitar kampus dan tekan E untuk belajar!' } },
  { name:'Siti', color:0x1b9aaa, expr:'smile', style:'hijab', range:1.5, x:0.5, y:4, z:18.8, baseYaw:Math.PI,
    role:{ zh:'前台接待', en:'Receptionist', ms:'Penyambut Tetamu' },
    dialog:{
      zh:'欢迎！这里就是著名的「无门入口」——建筑师故意不装大门，让庭院向所有人敞开。往里走是圆形大草坪，西边深灰色的塔里有楼梯可以上屋顶花园。对了，您的右手边就是 ViTrox Gallery——沿着蓝色地毯走，可以看到奖杯、纪念品和公司历史，一直通到食堂。',
      en:'Welcome! This is the famous doorless entrance — the architects deliberately left out the gate so the courtyard opens to everyone. Ahead is the big round lawn, and the dark tower on the west has stairs up to the roof garden. Oh, and on your right is the ViTrox Gallery — follow the blue carpet past the trophies, memorabilia and company history, all the way to the canteen.',
      ms:'Selamat datang! Inilah pintu masuk tanpa pintu yang terkenal — arkitek sengaja tidak memasang pintu supaya laman terbuka kepada semua. Di hadapan ialah padang bulat yang besar, dan menara gelap di barat ada tangga ke taman bumbung. Oh ya, di sebelah kanan anda ialah Galeri ViTrox — susuri permaidani biru melepasi trofi, cenderamata dan sejarah syarikat, terus ke kantin.' } },
  { name:'Mei Ling', color:0xd4643c, expr:'smile', style:'f', x:0.5, y:8, z:20.5,
    role:{ zh:'视觉检测工程师', en:'Vision Engineer', ms:'Jurutera Penglihatan' },
    dialog:{
      zh:'我是这里的视觉检测工程师。最喜欢午休时来这座二楼连桥上站一会儿——从这里能俯瞰整个入口大厅，看着同事们进进出出。待会儿我要去主楼的食堂吃饭，你也来吗？',
      en:'I am a machine-vision engineer here. I love coming up to this 2nd-floor skybridge on my lunch break — from here I can look down over the whole entrance hall and watch everyone come and go. I am heading to the canteen in the main building later, want to come along?',
      ms:'Saya jurutera penglihatan mesin di sini. Saya suka datang ke jejambat tingkat dua ini semasa waktu rehat — dari sini saya boleh melihat seluruh dewan pintu masuk dan melihat rakan sekerja keluar masuk. Nanti saya ke kantin di bangunan utama, nak ikut?' } },
  { name:'Kumar', color:0x3e7d3a, expr:'happy', x:15.5, y:12, z:-13.5,
    role:{ zh:'园丁', en:'Gardener', ms:'Tukang Kebun' },
    dialog:{
      zh:'屋顶露台上的盆栽都是我照顾的！绿色屋顶能隔热、留住雨水，减少空调能耗。你是从庭院那座深灰色楼梯塔爬上来的吧？风景不错吧！',
      en:'I look after all the planters up here! The green roof insulates the building, holds rainwater, and cuts air-conditioning energy. Did you climb up through the dark stair tower from the courtyard? Quite a view, right?',
      ms:'Saya yang menjaga semua pasu tanaman di atas sini! Bumbung hijau menebat bangunan, menakung air hujan, dan menjimatkan tenaga penyaman udara. Anda naik melalui menara tangga gelap dari laman itu, kan? Cantik pemandangannya!' } },
  { name:'Chef Tan', color:0xf0f0f0, expr:'happy', range:1.5, x:36.5, y:4, z:-13.5,
    role:{ zh:'食堂厨师', en:'Canteen Chef', ms:'Cef Kantin' },
    dialog:{
      zh:'今天有椰浆饭和炒粿条！在 ViTrox，工程师们像大学生一样在食堂一起吃饭聊天。吃完记得把餐盘拿到外面的洗碗棚哦——就在南边檐下。',
      en:'Today we have nasi lemak and char kway teow! At ViTrox, engineers eat and chat together in the canteen like university students. After your meal, please bring the tray to the washing shed outside — just under the canopy on the south side.',
      ms:'Hari ini ada nasi lemak dan char kuey teow! Di ViTrox, para jurutera makan dan berbual bersama di kantin macam pelajar universiti. Selepas makan, tolong bawa dulang ke bangsal basuh di luar — di bawah kanopi sebelah selatan.' } },
  { name:'Aina', color:0xc94f7c, expr:'happy', style:'f', range:5, x:-45.5, y:4, z:20.5,
    role:{ zh:'ViTrox 学院学生', en:'ViTrox College Student', ms:'Pelajar Kolej ViTrox' },
    dialog:{
      zh:'嗨！我是 ViTrox 学院的学生，下课就来球场投几个球。听说这个园区把工厂和校园混在一起——所以我们在工业园里也有篮球场！要不要来一场三对三？',
      en:'Hi! I am a ViTrox College student — I shoot some hoops here after class. They say this campus mixes factory with school, so we even get a basketball court inside an industrial park! Up for a three-on-three?',
      ms:'Hai! Saya pelajar Kolej ViTrox — selepas kelas saya main bola keranjang di sini. Kata orang, kampus ini campurkan kilang dengan sekolah, jadi ada gelanggang bola keranjang dalam taman perindustrian! Nak main tiga lawan tiga?' } },
  { name:'Encik Lim', color:0x777788, expr:'neutral', x:21.5, y:4, z:45.5,
    role:{ zh:'职员', en:'Staff', ms:'Kakitangan' },
    dialog:{
      zh:'早上好！我刚停好车。你看每辆车都停在白线里——整齐的停车场也是园区规划的一部分。对了，西边还有一个大得多的停车场，几百个车位呢！',
      en:'Good morning! I just parked my car. See how every car sits inside the white lines — a tidy car park is part of the campus planning too. By the way, there is a much bigger car park on the west side, hundreds of lots!',
      ms:'Selamat pagi! Saya baru letak kereta. Tengok, setiap kereta parkir dalam garisan putih — tempat letak kereta yang kemas juga sebahagian perancangan kampus. Oh ya, ada tempat letak kereta jauh lebih besar di sebelah barat, beratus-ratus petak!' } },
  { name:'Grace', color:0x3a3f4a, expr:'smile', style:'f', range:3, x:12.5, y:4, z:15.0,
    role:{ zh:'贵宾接待 · ViTrox Gallery', en:'Guest Relations · ViTrox Gallery', ms:'Perhubungan Tetamu · Galeri ViTrox' },
    dialog:{
      zh:'欢迎来到 ViTrox Gallery！这条从入口延伸到食堂的环形走廊，是我们接待贵宾的地方。展台上是历年的奖杯和纪念品，墙上的相框讲述公司的历史——2000 年几位工程师创业，2005 年在 MESDAQ 上市，2009 年转主板，2018 年搬进 Campus 2.0，2021 年又购地扩建 Campus 3.0。参观完，沿着蓝地毯走到底就是食堂，请贵宾喝杯咖啡再走！',
      en:'Welcome to the ViTrox Gallery! This curved corridor running from the entrance to the canteen is where we receive our honoured guests. The pedestals hold trophies and memorabilia from over the years, and the framed wall tells our history — engineers founding the company in 2000, listing on MESDAQ in 2005, moving to the Main Board in 2009, settling into Campus 2.0 in 2018, and acquiring land for Campus 3.0 in 2021. After the tour, follow the blue carpet to the canteen for a coffee!',
      ms:'Selamat datang ke Galeri ViTrox! Koridor melengkung dari pintu masuk ke kantin ini ialah tempat kami menerima tetamu kehormat. Di atas pedestal terdapat trofi dan cenderamata sepanjang tahun, dan bingkai di dinding menceritakan sejarah kami — jurutera mengasaskan syarikat pada 2000, disenaraikan di MESDAQ pada 2005, berpindah ke Papan Utama pada 2009, mendiami Campus 2.0 pada 2018, dan memperoleh tanah Campus 3.0 pada 2021. Selepas lawatan, susuri permaidani biru ke kantin untuk secawan kopi!' } },
  { name:'Jason', color:0x0074ba, expr:'smile', x:-22.5, y:4, z:-38.5,
    role:{ zh:'设备工程师（实验楼 1F）', en:'Equipment Engineer (Lab 1F)', ms:'Jurutera Peralatan (Makmal 1F)' },
    dialog:{
      zh:'欢迎来到实验楼！每一层都摆着 ViTrox 自研的检测设备——TR3000i 卷带机、TH 系列视觉分选机、V510 光学检测系统。芯片从料盘进去，高速相机拍照检测，不合格的自动被挑出来。看到机器顶上的三色信号灯了吗？绿灯亮表示运行正常。北边墙角有楼梯，上楼还能看到更多机器！',
      en:'Welcome to the lab building! Every floor carries inspection systems developed by ViTrox itself — the TR3000i tray-to-tape handler, TH-series vision handlers and the V510 optical inspection system. Chips enter on trays, high-speed cameras photograph and inspect them, and defective ones are sorted out automatically. See the tri-colour tower light on each machine? Green means all good. There is a staircase in the north corner — more machines upstairs!',
      ms:'Selamat datang ke bangunan makmal! Setiap tingkat ada sistem pemeriksaan yang dibangunkan sendiri oleh ViTrox — TR3000i tray-to-tape, siri TH vision handler dan sistem pemeriksaan optik V510. Cip masuk melalui dulang, kamera berkelajuan tinggi memeriksanya, dan yang rosak diasingkan secara automatik. Nampak lampu menara tiga warna pada setiap mesin? Hijau bermaksud semuanya baik. Ada tangga di sudut utara — lebih banyak mesin di tingkat atas!' } },
  { name:'Priya', color:0xe8e8e6, expr:'happy', style:'f', x:-22.5, y:12, z:-38.5,
    role:{ zh:'视觉算法工程师（实验楼 3F）', en:'Vision Algorithm Engineer (Lab 3F)', ms:'Jurutera Algoritma Penglihatan (Makmal 3F)' },
    dialog:{
      zh:'嗨，你爬上 3 楼啦！我在调试这些机器的视觉算法。每台设备侧面的圆盘是卷带盘——检测合格的芯片被封进卷带，运往全世界的电子工厂。我们的相机一秒能检查几十颗芯片，比人眼快得多也准得多——这就是「机器视觉」的魔力！',
      en:'Hi, you made it to the 3rd floor! I am tuning the vision algorithms on these machines. The round disc on the side of each machine is a tape reel — chips that pass inspection are sealed into tape and shipped to electronics factories worldwide. Our cameras inspect dozens of chips every second, far faster and more accurate than human eyes — the magic of machine vision!',
      ms:'Hai, anda sampai ke tingkat 3! Saya sedang menala algoritma penglihatan mesin-mesin ini. Cakera bulat di sisi setiap mesin ialah gulungan pita — cip yang lulus pemeriksaan dimeterai ke dalam pita dan dihantar ke kilang elektronik seluruh dunia. Kamera kami memeriksa berpuluh cip setiap saat, jauh lebih pantas dan tepat daripada mata manusia — itulah keajaiban penglihatan mesin!' } },
  /* —— 三位 ViTrox 创办人（参照官方创业故事）：站在园区心脏·庭院中央圆坪 —— */
  { name:'Chu Jenn Weng', color:0x2b2f36, expr:'smile', tie:0xb02a2a, range:18,
    x:0.0, y:4, z:-2.8, baseYaw:Math.PI,
    role:{ zh:'创办人 · 总裁兼首席执行官', en:'Co-Founder · President & CEO', ms:'Pengasas Bersama · Presiden & CEO' },
    dialog:{
      zh:'你好！我是 Chu Jenn Weng，ViTrox 的创办人之一。2000 年，我们几个马来西亚理科大学（USM）毕业的工程师怀着一个梦想创立了 ViTrox——用机器视觉让电子制造更可靠。从很小的起步走到今天这整个园区，我们的愿景从没变过：成为世界上最值得信赖的科技公司。建这个校园式的园区，就是想让每个人在绿色的环境里快乐地创新。',
      en:"Hello! I am Chu Jenn Weng, one of the founders of ViTrox. In 2000, a few of us engineers who graduated from Universiti Sains Malaysia started ViTrox with one dream — to make electronics manufacturing more reliable through machine vision. From a very small beginning to this whole campus, our vision has never changed: to become the world's most trusted technology company. We built this campus-like workplace so everyone can innovate happily in a green environment.",
      ms:'Helo! Saya Chu Jenn Weng, salah seorang pengasas ViTrox. Pada tahun 2000, beberapa orang jurutera lulusan Universiti Sains Malaysia memulakan ViTrox dengan satu impian — menjadikan pembuatan elektronik lebih boleh dipercayai melalui penglihatan mesin. Daripada permulaan yang sangat kecil hingga ke seluruh kampus ini, visi kami tidak pernah berubah: menjadi syarikat teknologi yang paling dipercayai di dunia. Kampus ini dibina supaya semua orang dapat berinovasi dengan gembira dalam persekitaran hijau.' } },
  { name:'Steven Siaw', color:0x1f3a5f, expr:'smile', tie:0x1b9aaa, range:18,
    x:-2.6, y:4, z:0.8, baseYaw:Math.PI,
    role:{ zh:'创办人 · 高级执行副总裁', en:'Co-Founder · Senior Executive VP', ms:'Pengasas Bersama · Naib Presiden Eksekutif Kanan' },
    dialog:{
      zh:'我是 Steven Siaw Kok Tong。当年我以计算机科学一等荣誉学位从 USM 毕业，和伙伴们一起创立了 ViTrox，现在负责业务发展和技术创新。送你一句话：保持好奇心，敢把新技术用在没人试过的地方——我们的 AI 视觉检测系统，就是这样一步一步做出来的。',
      en:'I am Steven Siaw Kok Tong. I graduated from USM with First-Class Honours in Computer Science and co-founded ViTrox with my partners; today I lead business development and technological innovation. Here is a thought for you: stay curious, and dare to apply new technology where no one has tried before — that is exactly how our AI vision inspection systems were built, step by step.',
      ms:'Saya Steven Siaw Kok Tong. Saya lulus dari USM dengan Ijazah Kepujian Kelas Pertama dalam Sains Komputer dan mengasaskan ViTrox bersama rakan-rakan; kini saya menerajui pembangunan perniagaan dan inovasi teknologi. Satu pesanan untuk anda: kekalkan sifat ingin tahu dan beranilah menggunakan teknologi baharu di tempat yang belum pernah dicuba — begitulah sistem pemeriksaan penglihatan AI kami dibina, langkah demi langkah.' } },
  { name:'Yeoh Shih Hoong', color:0x4a5058, expr:'happy', tie:0x2f5fb8, range:18,
    x:2.6, y:4, z:0.8, baseYaw:Math.PI,
    role:{ zh:'创办人 · 高级执行副总裁', en:'Co-Founder · Senior Executive VP', ms:'Pengasas Bersama · Naib Presiden Eksekutif Kanan' },
    dialog:{
      zh:'我是 Yeoh Shih Hoong。我的故事有点特别——我原本只是 USM 派来的实习生，实习结束后就跟着大家一起创业，成了 ViTrox 创始团队的一员，从创立那天起一直负责产品和软件开发。所以，千万别小看任何一次实习机会！把眼前的事做到最好，它可能会改变你的一生。',
      en:"I am Yeoh Shih Hoong. My story is a little special — I was just an intern from USM, and when the internship ended I joined the team at ViTrox's inception, becoming part of the founding trio and driving product and software development ever since. So never underestimate an internship! Do your very best at whatever is in front of you — it might change your whole life.",
      ms:'Saya Yeoh Shih Hoong. Kisah saya agak istimewa — saya hanyalah pelajar latihan industri dari USM, dan selepas tamat latihan saya terus menyertai pasukan ini sejak penubuhan ViTrox, menjadi sebahagian trio pengasas dan menerajui pembangunan produk dan perisian sejak itu. Jadi, jangan sesekali pandang rendah peluang latihan industri! Buat yang terbaik dalam apa jua di hadapan anda — ia mungkin mengubah seluruh hidup anda.' } },
  { name:'Ar. Chan', color:0x222222, expr:'smile', range:1.6, x:117.5, y:4, z:-12.5,
    role:{ zh:'建筑师', en:'Architect', ms:'Arkitek' },
    dialog:{
      zh:'我是设计团队的建筑师。Campus 3.0 延续了 2.0 的语言：白色板楼、细长的竖窗、铺满光伏板的屋顶。这方鱼池不只是好看——水面能给庭院降温，鱼和睡莲让工程师们放松眼睛和心情。',
      en:'I am an architect from the design team. Campus 3.0 continues the language of 2.0: white slabs, slender vertical windows, rooftops full of solar panels. This pond is not just pretty — the water cools the court, and the fish and lilies help engineers rest their eyes and minds.',
      ms:'Saya arkitek daripada pasukan reka bentuk. Campus 3.0 meneruskan bahasa 2.0: blok putih, tingkap menegak yang ramping, bumbung penuh panel solar. Kolam ini bukan sekadar cantik — airnya menyejukkan laman, dan ikan serta teratai membantu jurutera merehatkan mata dan minda.' } },
  { name:'Dr Janaka Low', color:0x1f3a5f, tie:0x8a1f2b, expr:'smile', range:3, x:148, y:4, z:0, baseYaw:Math.PI/2,
    role:{ zh:'校长 · ViTrox Education', en:'Principal · ViTrox Education', ms:'Pengetua · ViTrox Education' },
    dialog:{
      zh:'欢迎来到 ViTrox Education！我是这里的校长。我们最近才完成品牌重塑——ViTrox College、ViTrox TVET 和 ViTrox Corporate Academy 现在都统一用「ViTrox」的签名式样，代表我们对教育与人才培养的专注使命，也让学生和企业一眼就能认出我们和母公司是同一个家族。欢迎进来看看这栋弯曲的玻璃飘带大楼！',
      en:"Welcome to ViTrox Education! I'm the Principal here. We just completed a rebrand — ViTrox College, ViTrox TVET and ViTrox Corporate Academy now share one unified 'ViTrox' signature, representing our dedicated mission to education and talent development, so students and partners instantly recognise us as part of the same family as our parent company. Come take a look at this curving glass-ribbon building!",
      ms:'Selamat datang ke ViTrox Education! Saya Pengetua di sini. Kami baru selesai menjenamakan semula — ViTrox College, ViTrox TVET dan ViTrox Corporate Academy kini berkongsi tandatangan "ViTrox" yang bersatu, mewakili misi khusus kami terhadap pendidikan dan pembangunan bakat, supaya pelajar dan rakan kongsi terus mengenali kami sebagai sebahagian keluarga yang sama dengan syarikat induk. Jemput masuk melihat bangunan reben kaca yang melengkung ini!' } },
  { name:'Cindy', color:0xd9822b, expr:'happy', style:'f', range:20, x:180, y:4, z:-5, baseYaw:Math.PI/2,
    role:{ zh:'市场专员 · ViTrox College', en:'Marketing Officer · ViTrox College', ms:'Pegawai Pemasaran · ViTrox College' },
    dialog:{
      zh:'嗨，我是 Cindy，负责 ViTrox College 的招生与市场推广。如果你对科技行业感兴趣，欢迎了解我们的 ViTrox Diploma Programme——课程紧密结合 ViTrox 真实的研发与生产环境，让学生一边上课一边接触业界的实际项目，毕业后能直接衔接就业或升学。这层楼摆的几台信息机就是各个文凭/学士课程的介绍，欢迎逐一去看看！',
      en:"Hi, I'm Cindy, and I handle student recruitment and marketing for ViTrox College. If you're interested in the tech industry, take a look at our ViTrox Diploma Programme — the curriculum is closely tied to ViTrox's real R&D and production environment, so students get hands-on exposure to actual industry projects while they study, with a clear path into employment or further studies after graduating. The kiosks scattered around this floor each introduce a different diploma or degree programme — feel free to check them all out!",
      ms:'Hai, saya Cindy, dan saya mengendalikan pengambilan pelajar dan pemasaran untuk ViTrox College. Jika anda berminat dengan industri teknologi, lihatlah Program Diploma ViTrox kami — kurikulumnya berkait rapat dengan persekitaran R&D dan pengeluaran sebenar ViTrox, jadi pelajar mendapat pendedahan langsung kepada projek industri sebenar semasa belajar, dengan laluan jelas ke arah pekerjaan atau pengajian lanjutan selepas bergraduat. Mesin maklumat yang tersebar di tingkat ini masing-masing memperkenalkan satu program diploma atau ijazah — jemput lihat semuanya!' } },
  /* —— Campus 3.0（北侧新园区）的两位新角色 —— */
  { name:'Hafiz', color:0x0074ba, tie:0xffd23f, expr:'happy', range:2, x:44.5, y:4, z:-73.5, baseYaw:Math.PI,
    role:{ zh:'Campus 3.0 园区向导', en:'Campus 3.0 Site Guide', ms:'Pemandu Tapak Campus 3.0' },
    dialog:{
      zh:'嗨，我是 Hafiz，Campus 3.0 的园区向导！🧭 你身后是 Campus 2.0，往北穿过门架就是 Campus 3.0——一直到北边的 E28 高速公路都是新园区。🔬 西北是弧形研发大楼，⭕ 正中间是有露天庭院的环形圆楼，🏢 东边是两栋白色办公楼和研究厂房。每栋楼前都有信息亭，读完 6 个就能完成「Campus 3.0 探索」任务。迷路了就看左上角的小地图，或者按 N 打开大地图！',
      en:"Hi, I'm Hafiz, the Campus 3.0 site guide! 🧭 Behind you is Campus 2.0; head north under the gateway and you're in Campus 3.0 — the new district runs all the way up to the E28 highway. 🔬 The curved R&D building is in the north-west, ⭕ the ring building with its open courtyard sits right in the middle, and 🏢 the two white office blocks and the research hall are to the east. Every building has an info kiosk in front — read all 6 to complete the Campus 3.0 Explorer quest. If you get lost, check the minimap in the top-left or press N for the big map!",
      ms:'Hai, saya Hafiz, pemandu tapak Campus 3.0! 🧭 Di belakang anda ialah Campus 2.0; terus ke utara di bawah gerbang dan anda berada di Campus 3.0 — daerah baharu ini menjangkau sampai ke lebuh raya E28. 🔬 Bangunan R&D melengkung di barat laut, ⭕ bangunan cincin dengan halaman terbuka di tengah-tengah, dan 🏢 dua blok pejabat putih serta dewan penyelidikan di timur. Setiap bangunan ada kiosk maklumat di hadapannya — baca kesemua 6 untuk melengkapkan misi Penjelajah Campus 3.0. Jika sesat, lihat peta kecil di kiri atas atau tekan N untuk peta besar!' } },
  { name:'Wei Ling', color:0xe8e8e6, expr:'smile', style:'f', range:2, x:118.5, y:4, z:-129.5, baseYaw:0,
    role:{ zh:'研发工程师 · Campus 3.0', en:'R&D Engineer · Campus 3.0', ms:'Jurutera R&D · Campus 3.0' },
    dialog:{
      zh:'嗨，我是 Wei Ling，在 Campus 3.0 做研发。😊 我最喜欢这个圆楼的庭院：每一层都对着玻璃幕墙，抬头就能看见树和天空，想问题想累了就下来走一圈。从这里往西是弧形研发大楼，我们的实验室和办公室都在那里，往东就是研究厂房——设计一改，马上就能去现场试。研发和制造挨得这么近，就是 ViTrox 做事情的方式！',
      en:"Hi, I'm Wei Ling, an R&D engineer at Campus 3.0. 😊 This courtyard in the ring building is my favourite spot: every floor looks onto it through the glass, so you can always see trees and sky, and when I'm stuck on a problem I come down for a walk. West of here is the curved R&D building where our labs and offices are, and east is the research hall — when a design changes we can try it on the floor right away. Keeping R&D and manufacturing this close together is how ViTrox gets things done!",
      ms:'Hai, saya Wei Ling, jurutera R&D di Campus 3.0. 😊 Halaman dalam bangunan cincin ini tempat kegemaran saya: setiap tingkat menghadapnya melalui kaca, jadi anda sentiasa nampak pokok dan langit, dan apabila saya buntu dengan sesuatu masalah saya turun berjalan-jalan. Di barat ialah bangunan R&D melengkung tempat makmal dan pejabat kami, dan di timur ialah dewan penyelidikan — apabila reka bentuk berubah kami boleh mencubanya di lantai pengeluaran dengan segera. Mendekatkan R&D dan pembuatan beginilah cara ViTrox bekerja!' } },
  /* —— Computing School 核心人物兼讲师：常驻 VITROX 招牌大楼四楼电脑室 —— */
  { name:'Ts Dr Lim SC', color:0x2c3e50, tie:0x1b9aaa, expr:'smile', range:4, x:44, y:16, z:-8, baseYaw:0,
    role:{ zh:'Programme Leader · 软件工程', en:'Programme Leader, Computing School · Software Engineering', ms:'Programme Leader, Computing School · Kejuruteraan Perisian' },
    dialog:{
      zh:'欢迎来到 Computing School 的电脑室！我是 Lim SC 博士，也考取了 Ts（专业技术员）资格，同时是 ViTrox College「Diploma in Computer Science」文凭课程的 Programme Leader——从需求分析、系统设计到测试维护，教学生怎么把一个想法变成可靠的软件产品。想了解这个文凭课程的完整内容，可以到 college.vitrox.edu.my/diploma（第 4 页）查询。旁边绿屏的电脑是我们给新生设计的 DataMine 教学任务，用一间虚构公司的故事学 C/C++ 基础语法，欢迎坐下来试一试！',
      en:"Welcome to the Computing School's computer lab! I'm Dr Lim SC, and I also hold a Ts (Technologist) certification. I'm also the Programme Leader for the Diploma in Computer Science at ViTrox College — covering everything from requirements analysis and system design to testing and maintenance, teaching students how to turn an idea into a reliable software product. For the full programme details, check out college.vitrox.edu.my/diploma (page 4). The green-screen computers nearby are the DataMine exercise we designed for new students, learning C/C++ syntax fundamentals through a fictional company's story. Feel free to sit down and give it a try!",
      ms:'Selamat datang ke makmal komputer Computing School! Saya Dr Lim SC, dan saya juga memiliki kelayakan Ts (Teknologis). Saya juga Programme Leader untuk Diploma in Computer Science di ViTrox College — merangkumi analisis keperluan, reka bentuk sistem, hingga pengujian dan penyelenggaraan, mengajar pelajar cara mengubah satu idea menjadi produk perisian yang boleh dipercayai. Untuk maklumat penuh program ini, layari college.vitrox.edu.my/diploma (halaman 4). Komputer skrin hijau berdekatan ialah latihan DataMine yang kami reka untuk pelajar baharu, belajar asas sintaks C/C++ melalui kisah sebuah syarikat fiksyen. Jemput duduk dan cuba!' } },
  { name:'Ms Syira', color:0x6a4c93, expr:'happy', style:'hijab', range:4, x:49, y:16, z:-2, baseYaw:Math.PI, anim:'networking',
    role:{ zh:'讲师 · 数据科学', en:'Lecturer · Data Science', ms:'Pensyarah · Sains Data' },
    dialog:{
      zh:'嗨，我是 Syira，教数据科学（Data Science）。简单说，就是从一大堆数据里找出有用的规律——比如帮 ViTrox 分析产线的检测数据，找出瑕疵的原因。看到那三台绿屏电脑了吗？那是给编程新手准备的 DataMine 工作站，从认识算法开始，一步步打好基础，将来也能像我一样跟数据打交道！对了，这些数据分析之前，都要先透过网络从产线传到我的电脑——想看看数据包在网络里怎么跑的吗？',
      en:"Hi, I'm Syira, and I teach Data Science. Simply put, it's about finding useful patterns in a huge pile of data — like helping ViTrox analyse inspection data from the production line to find out why defects happen. Notice those three green-screen computers? Those are the DataMine workstations set up for programming beginners — starting from understanding algorithms, building a solid foundation step by step, so one day you can work with data just like I do! By the way, all that data has to travel over the network to reach my computer before I can analyse it — want to see how a data packet actually travels?",
      ms:'Hai, saya Syira, dan saya mengajar Sains Data. Secara ringkas, ia tentang mencari corak berguna daripada timbunan data yang besar — seperti membantu ViTrox menganalisis data pemeriksaan daripada barisan pengeluaran untuk mengetahui punca kecacatan. Perasan tiga komputer skrin hijau itu? Itu ialah stesen kerja DataMine yang disediakan untuk pemula pengaturcaraan — bermula daripada memahami algoritma, membina asas yang kukuh langkah demi langkah, supaya suatu hari nanti anda juga boleh bekerja dengan data seperti saya! Oh ya, semua data itu perlu melalui rangkaian untuk sampai ke komputer saya sebelum boleh dianalisis — nak lihat bagaimana paket data sebenarnya bergerak?' } },
  { name:'Ms Khor JY', color:0x1f7a5c, expr:'smile', style:'f', range:4, x:52, y:16, z:8, baseYaw:Math.PI,
    role:{ zh:'讲师 · 移动应用开发（Flutter）', en:'Lecturer · Mobile App Dev (Flutter)', ms:'Pensyarah · Pembangunan Apl Mudah Alih (Flutter)' },
    dialog:{
      zh:'你是自己爬楼梯上来的吧？做得好！我是 Khor JY，教移动应用开发，主要用 Flutter 这套框架——一套代码就能同时做出 Android 和 iOS 手机 App，效率很高。我常跟学生说：写程序就像爬这条楼梯一样，急不来，一步一步搭好界面、串好功能，App 才会稳。',
      en:"You climbed all the way up the stairs yourself — well done! I'm Khor JY, and I teach Mobile Application Development, mainly using the Flutter framework — one codebase that builds both Android and iOS apps, which is very efficient. I always tell my students: building an app is a bit like climbing this staircase — you can't rush it, you build the interface and wire up the features one step at a time, and that's what makes an app solid.",
      ms:'Anda mendaki tangga ini sendiri — syabas! Saya Khor JY, dan saya mengajar Pembangunan Aplikasi Mudah Alih, kebanyakannya menggunakan rangka kerja Flutter — satu kod boleh membina apl Android dan iOS sekali gus, sangat cekap. Saya selalu berpesan kepada pelajar: membina apl agak seperti mendaki tangga ini — tidak boleh tergesa-gesa, bina antara muka dan sambungkan fungsi langkah demi langkah, barulah apl itu kukuh.' } },
  { name:'Mr Eng YK', color:0x8a5a2b, expr:'neutral', range:4, x:44, y:16, z:11, baseYaw:Math.PI, anim:'os',
    role:{ zh:'讲师 · 人工智能', en:'Lecturer · Artificial Intelligence', ms:'Pensyarah · Kecerdasan Buatan' },
    dialog:{
      zh:'嘿，我是 Eng YK，教人工智能（AI）。你知道吗，隔壁实验楼里那些 ViTrox 检测设备，用的就是机器视觉这种 AI 技术，能一秒检查几十颗芯片，比人眼快得多。我在这间电脑室带学生做 AI 专题项目，从最简单的分类模型开始练手。不过再厉害的 AI 程序，最终都要靠操作系统（Operating System）把 CPU 轮流分配给每个任务才能跑起来——想看看 CPU 是怎么在多个程序之间切换的吗？欢迎常来找我们几位讲师聊聊！',
      en:"Hey, I'm Eng YK, and I teach Artificial Intelligence. Did you know those ViTrox inspection machines in the lab building next door use machine vision, a form of AI, to inspect dozens of chips a second — far faster than the human eye? I run AI project work with students in this computer room, starting from simple classification models. But even the smartest AI program only runs because the Operating System keeps sharing out the CPU between every task — want to see how the CPU switches between programs? Feel free to drop by and chat with any of us lecturers anytime!",
      ms:'Hei, saya Eng YK, dan saya mengajar Kecerdasan Buatan (AI). Tahukah anda mesin pemeriksaan ViTrox di bangunan makmal sebelah menggunakan penglihatan mesin, satu bentuk AI, untuk memeriksa berpuluh cip sesaat — jauh lebih pantas daripada mata manusia? Saya menjalankan kerja projek AI bersama pelajar di bilik komputer ini, bermula daripada model klasifikasi yang mudah. Tetapi program AI paling bijak sekalipun hanya boleh berjalan kerana Sistem Operasi (Operating System) sentiasa berkongsi CPU antara setiap tugasan — nak lihat bagaimana CPU bertukar antara program? Jemput singgah untuk berbual dengan mana-mana daripada kami pensyarah bila-bila masa!' } },
  /* —— 隐藏彩蛋 NPC：不在任何任务清单里，藏在 Campus 3.0 东北角一座没人特意提起的螺旋小花园中央 —— */
  { name:'???', color:0xffd700, expr:'happy', range:3, x:137, y:4, z:-44, baseYaw:-Math.PI/2,
    role:{ zh:'🥚 隐藏彩蛋', en:'🥚 Hidden Easter Egg', ms:'🥚 Telur Easter Tersembunyi' },
    dialog:{
      zh:'恭喜你，找到隐藏彩蛋了！这里是庭院之外一座无人问津的螺旋小花园——不在任何任务清单里，只是留给愿意多走几步、四处看看的探险家。做游戏和做产品一样：真正打动人的细节，往往藏在没人要求你做的地方。谢谢你把 ViTrox Campus 逛得这么仔细！',
      en:'Congratulations, you found the hidden easter egg! This little spiral garden sits far outside the courtyard, tucked away where nobody has to look — it is not on any quest list, just left here for explorers willing to wander a few extra steps. Making a game is a lot like building a product: the details that really move people are often the ones nobody asked you to make. Thanks for exploring ViTrox Campus this thoroughly!',
      ms:'Tahniah, anda jumpa telur Easter tersembunyi! Taman kecil berbentuk lingkaran ini terletak jauh di luar laman, di tempat yang tiada siapa perlu pergi — ia tiada dalam senarai misi, cuma ditinggalkan untuk penjelajah yang sanggup berjalan beberapa langkah lagi. Membina permainan sama seperti membina produk: perincian yang benar-benar menyentuh hati selalunya perkara yang tiada siapa minta anda buat. Terima kasih kerana meneroka ViTrox Campus dengan begitu teliti!' } },
];
