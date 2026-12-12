import { esc } from './format.js';

/** Shared planetary activation reference copy (Human Design lens).
 * Chinese copy is curated from the local Human Design knowledge base and course materials;
 * English preserves the upstream reference wording.
 */
const summaries = {
  "sun": [
    "核心身份与外显生命力：太阳是你向世界散发的主要光芒，也是整张图最醒目的主题。",
    "Expression and life force: the activated gate carries the Sun theme.",
    "核心身分與外顯生命力：太陽是你向世界散發的主要光芒，也是整張圖最醒目的主題。"
  ],
  "earth": [
    "扎根与稳定：地球与太阳遥遥相对，撑住你的底盘，让你在现实生活里站得稳、活得踏实。",
    "Grounding and balance: opposite the Sun, it anchors that theme in lived experience.",
    "扎根與穩定：地球與太陽遙遙相對，撐住你的底盤，讓你在現實生活裡站得穩、活得踏實。"
  ],
  "moon": [
    "内在驱动力：月亮像潮汐般牵引你前行，揭示藏在日常行动背后的情感渴望与牵挂。",
    "Driving force: the activated gate points to a theme behind movement and action.",
    "內在驅動力：月亮像潮汐般牽引你前行，揭示藏在日常行動背後的情感渴望與牽掛。"
  ],
  "northNode": [
    "未来方向与后半生舞台：北交点指向成熟后逐渐步入的人生环境与生活背景。",
    "Future direction and environment: this node describes a developing life backdrop.",
    "未來方向與後半生舞台：北交點指向成熟後逐漸步入的人生環境與生活背景。"
  ],
  "southNode": [
    "早期舞台与过往基石：南交点承载你前半生熟悉的模式、积累的经验与前世的业力。",
    "Earlier direction and environment: this node describes a familiar life backdrop.",
    "早期舞台與過往基石：南交點承載你前半生熟悉的模式、累積的經驗與前世的業力。"
  ],
  "mercury": [
    "思考与沟通：水星决定你看事情的切入角度，以及此生最想向外界传达的信息。",
    "Thinking and communication: the activated gate marks a theme seeking expression.",
    "思考與溝通：水星決定你看事情的切入角度，以及此生最想向外界傳達的訊息。"
  ],
  "venus": [
    "价值观与审美观：金星标出你心中值得守护的准则、美的标准，以及关系里的底线。",
    "Values and relating: the activated gate colors how values appear in relationships.",
    "價值觀與審美觀：金星標出你心中值得守護的準則、美的標準，以及關係裡的底線。"
  ],
  "mars": [
    "爆发力与原始冲劲：火星带着野性与未打磨的热情，容易在此跌倒，也藏着长成实力的潜力。",
    "Use of energy: the activated gate points to a drive that can mature with experience.",
    "爆發力與原始衝勁：火星帶著野性與未打磨的熱情，容易在此跌倒，也藏著長成實力的潛力。"
  ],
  "jupiter": [
    "内在法则与扩展：守住木星所在闸门的准则，幸运、资源与丰盛会随之而来。",
    "Principles and expansion: the activated gate carries themes of law and protection.",
    "內在法則與擴展：守住木星所在閘門的準則，幸運、資源與豐盛會隨之而來。"
  ],
  "saturn": [
    "纪律、限制与严师：当你偏离真实轨道，土星会用阻力与考验把你拉回正途。",
    "Responsibility and limits: the activated gate points to lessons of discipline.",
    "紀律、限制與嚴師：當你偏離真實軌道，土星會用阻力與考驗把你拉回正途。"
  ],
  "uranus": [
    "独特性与突变：天王星标出你天生不按常理出牌的地方，也是人生容易突发转折之处。",
    "Uniqueness and change: the activated gate points to departures from old patterns.",
    "獨特性與突變：天王星標出你天生不按常理出牌的地方，也是人生容易突發轉折之處。"
  ],
  "neptune": [
    "迷雾、幻觉与灵性：海王星隔着一层神秘面纱，功课在于放下掌控，在臣服中看见智慧。",
    "Veiling and perception: the activated gate points to a theme that may take time to see clearly.",
    "迷霧、幻覺與靈性：海王星隔著一層神秘面紗，功課在於放下掌控，在臣服中看見智慧。"
  ],
  "pluto": [
    "深层真相与蜕变：冥王星把一个主题带到极深处，剥去表象，促使旧模式彻底瓦解与重生。",
    "Truth and transformation: the activated gate points to a theme of deep change.",
    "深層真相與蛻變：冥王星把一個主題帶到極深處，剝去表象，促使舊模式徹底瓦解與重生。"
  ]
};

const details = {
  "sun": [
    "太阳是整张出生图里分量最重的激活，与对面的地球合在一起，承载了约 70% 的微中子影响。它就像你对外亮出的生命名片，决定你以怎样的气质和主题站在人群之中。\n\n如果借占星来类比，太阳所在的闸门就像细分得更彻底的太阳星座：星座分成 12 份，闸门则细分为 64 份。太阳的光不断往外散放，它落入哪个闸门，那个闸门的主题就会成为你最鲜明的外在显现。\n\n每张图都有两颗太阳。黑色的人格太阳是你意识里认得的自己，你知道自己想展现什么；红色的设计太阳走在身体与气场里，往往身边的人比你更早看见。两颗太阳通常落在不同闸门，先分开看清各自的主调，再合起来体悟整个人生主题。\n\n**读懂一张人类图，先从太阳看起。**",
    "The Sun represents one of the positions where a person's life force is most concentrated in expression, and is one of the chart's most important activations.\n\nThe Sun's Gate places that Gate's theme in a highly visible position, becoming a major life theme that a person continually radiates, expresses, and conveys to others.\n\nThe Personality Sun is usually easier for the person to recognize and identify with. The Design Sun is expressed more through the body, behavior, and other people's observations of you.\n\nTraditional Human Design teaching often uses about 70% to emphasize the importance of the Sun / Earth axis in the chart. The point here is not to calculate an exact percentage of energy, but to understand that the Sun and the Earth opposite it form a central axis for reading the whole chart.",
    "太陽是整張出生圖裡分量最重的啟動，與對面的地球合在一起，承載了約 70% 的微中子影響。它就像你對外亮出的生命名片，決定你以怎樣的氣質和主題站在人群之中。\n\n如果借占星來類比，太陽所在的閘門就像細分得更徹底的太陽星座：星座分成 12 份，閘門則細分為 64 份。太陽的光不斷往外散放，它落入哪個閘門，那個閘門的主題就會成為你最鮮明的外在顯現。\n\n每張圖都有兩顆太陽。黑色的人格太陽是你意識裡認得的自己，你知道自己想展現什麼；紅色的設計太陽走在身體與氣場裡，往往身邊的人比你更早看見。兩顆太陽通常落在不同閘門，先分開看清各自的主調，再合起來體悟整個人生主題。\n\n**讀懂一張人類圖，先從太陽看起。**"
  ],
  "earth": [
    "地球在轮盘上永远位于太阳正对面，两者相隔 180 度。太阳负责向外发光、建立外在形象，地球则负责往下扎根，决定你在物质世界里怎样活才踏实自在，是一生安身立命的根基。\n\n太阳的能量强烈而外放，如果没有地球托底，光亮很容易散成悬在半空的理想。地球所在的闸门，指出让你感到安稳、平衡与被支撑的落脚点；当你觉得心里发虚、总找不到着落时，往往是忽略了地球对应的生活功课。\n\n太阳和地球适合成对阅读。黑色的人格地球是你意识里明白自己需要的稳定来源，红色的设计地球则是身体在现实里真正仰赖的支撑。\n\n**太阳让你被世界看见，地球让你在世间站得住。**",
    "The Earth is always opposite the Sun on the wheel.\n\nIf the Sun represents the main theme of life force and expression, the Earth is more like the foundation that allows this force to stand firmly, take root, and remain balanced.\n\nThe Earth's Gate often indicates the theme through which a person can bring the Sun's power into real life, bodily experience, and stable daily operation, rather than leaving it only in ideals, expression, or impulse.\n\nThe Sun / Earth are therefore best read as a pair: one shines, the other provides firm footing.",
    "地球在輪盤上永遠位於太陽正對面，兩者相隔 180 度。太陽負責向外發光、建立外在形象，地球則負責往下扎根，決定你在物質世界裡怎樣活才踏實自在，是一生安身立命的根基。\n\n太陽的能量強烈而外放，如果沒有地球托底，光亮很容易散成懸在半空的理想。地球所在的閘門，指出讓你感到安穩、平衡與被支撐的落腳點；當你覺得心裡發虛、總找不到著落時，往往是忽略了地球對應的生活功課。\n\n太陽和地球適合成對閱讀。黑色的人格地球是你意識裡明白自己需要的穩定來源，紅色的設計地球則是身體在現實裡真正仰賴的支撐。\n\n**太陽讓你被世界看見，地球讓你在世間站得住。**"
  ],
  "moon": [
    "月亮掌管你的内在驱动力、情感本质与隐藏的渴望。它就像天上的月亮牵动地球潮汐一样，安静而持续地拉动你的注意力，在头脑反应过来之前，已经把你推向某些人、事和体验。\n\n想知道自己为什么反复回到同一类处境，或者什么能让你真正感到心里充实、在哪里最容易不安内耗，答案常常藏在月亮所在的闸门里。黑色的人格月亮是你意识里察觉得到的渴望，红色的设计月亮则在身体底层默默推动你的日常行动。\n\n月亮也是所有星体里运行最快的一颗，大约一天就会走过三个闸门。因此在日常行运里，它最常牵动一天之内情绪与念头的快速变化。对于反映者而言，月亮走完一整圈的周期更是月亮权威做重大决定的核心依据。",
    "The Moon is associated with driving force, focus, and themes that readily move a person in life.\n\nThe Moon's Gate often appears as a force that continually draws attention: certain kinds of things readily bring a feeling of wanting to act, approach, or experience.\n\nIt does not automatically equal your Inner Authority. Apart from the special mechanism of Reflectors with Lunar Authority, the planetary meaning of the Moon and the way decisions are made are two different matters.\n\nWhen reading the Moon, the emphasis is on observing: **what theme keeps driving this person forward?**",
    "月亮掌管你的內在驅動力、情感本質與隱藏的渴望。它就像天上的月亮牽動地球潮汐一樣，安靜而持續地拉動你的注意力，在頭腦反應過來之前，已經把你推向某些人、事和體驗。\n\n想知道自己為什麼反覆回到同一類處境，或者什麼能讓你真正感到心裡充實、在哪裡最容易不安內耗，答案常常藏在月亮所在的閘門裡。黑色的人格月亮是你意識裡察覺得到的渴望，紅色的設計月亮則在身體底層默默推動你的日常行動。\n\n月亮也是所有星體裡運行最快的一顆，大約一天就會走過三個閘門。因此在日常流日裡，它最常牽動一天之內情緒與念頭的快速變化。對於反映者而言，月亮走完一整圈的週期更是月亮權威做重大決定的核心依據。"
  ],
  "northNode": [
    "南北交点属于月亮轨道与黄道交会形成的两个虚点，共同画出一生的环境轨迹。北交点处在未来的那一端，指向你人生下半场逐渐步入的大环境与生命舞台。\n\n交点谈的更多是你身处的场域、遇见的人群与外在脉络。随着生命推进，通常在 38 至 42 岁天王星对分前后，人生的重心会从南交点慢慢移向北交点。这份过渡是渐进展开的，前半生在南交点攒下的经验、人脉与阅历，都会在后半生沉淀成熟，让你在这个舞台上看得更清、走得更稳。\n\n黑色的人格北交点反映你意识中逐渐向往的方向感，红色的设计北交点则指向让身体感到顺畅、真正适合你扎根的现实环境。",
    "The North Node describes the backdrop and stage toward which life gradually moves.\n\nIt is not a task that must be completed, nor a requirement to abandon South Node experience. As life progresses, the environment, people encountered, areas of focus, and ways of observing the world gradually change.\n\nExperience accumulated through the South Node becomes the foundation carried into the North Node's new stage.\n\nThis transition is usually gradual and often becomes more apparent around the phase Human Design calls Uranus Opposition, roughly within the age range of 38–42.\n\nThe Personality Node relates more to the backdrop of awareness and perspective; the Design Node relates more to the environments and situations actually experienced by the body.",
    "南北交點屬於月亮軌道與黃道交會形成的兩個虛點，共同畫出一生的環境軌跡。北交點處在未來的那一端，指向你人生下半場逐漸步入的大環境與生命舞台。\n\n交點談的更多是你身處的場域、遇見的人群與外在脈絡。隨著生命推進，通常在 38 至 42 歲天王星對分前後，人生的重心會從南交點慢慢移向北交點。這份過渡是漸進展開的，前半生在南交點攢下的經驗、人脈與閱歷，都會在後半生沉澱成熟，讓你在這個舞台上看得更清、走得更穩。\n\n黑色的人格北交點反映你意識中逐漸嚮往的方向感，紅色的設計北交點則指向讓身體感到順暢、真正適合你扎根的現實環境。"
  ],
  "southNode": [
    "南交点是人生轨迹的起点，代表前半生熟悉的生活舞台、早年反复经历的模式，以及带着走过来的过往经验与前世的业力。\n\n在生命的前半段，南交点对应的环境让你感到熟悉而有安全感。不过许多人在这个闸门上，早年往往会先经历主题相反的一面，跌跌撞撞地把正反两面都体会透了，才慢慢磨出识人与处事的智慧，知道这股力量该用在什么地方。\n\n南交点是走向北交点的基石，让人站稳起步，却不必一辈子停留在熟悉的舒适区里。38 至 42 岁前后，重心自然会带着前半生的积累转向北交点。黑色的人格南交点是你早年意识里的观察视角，红色的设计南交点则是身体天然置身其中的成长土壤。",
    "The South Node resembles the stage backdrop of early life or a more familiar phase.\n\nIt primarily describes the environments and themes you inhabit over time, repeatedly encounter, and gradually gain experience in, rather than who you are.\n\nDuring the first half of life, South Node themes are usually more familiar, like roads traveled many times. As the life cycle progresses, the emphasis gradually moves from the South Node toward the North Node.\n\nThis change is gradual rather than a sudden switch on a particular day. It often becomes noticeable around the phase Human Design calls Uranus Opposition, roughly within the age range of 38–42.\n\nThe Personality Node relates more to the backdrop of conscious observation; the Design Node relates more to the environments and situations the body actually inhabits.",
    "南交點是人生軌跡的起點，代表前半生熟悉的生活舞台、早年反覆經歷的模式，以及帶著走過來的過往經驗與前世的業力。\n\n在生命的前半段，南交點對應的環境讓你感到熟悉而有安全感。不過許多人在這個閘門上，早年往往會先經歷主題相反的一面，跌跌撞撞地把正反兩面都體會透了，才慢慢磨出識人與處事的智慧，知道這股力量該用在什麼地方。\n\n南交點是走向北交點的基石，讓人站穩起步，卻不必一輩子停留在熟悉的舒適區裡。38 至 42 歲前後，重心自然會帶著前半生的累積轉向北交點。黑色的人格南交點是你早年意識裡的觀察視角，紅色的設計南交點則是身體天然置身其中的成長土壤。"
  ],
  "mercury": [
    "水星关乎思考方式、表达脉络以及你此生需要向外界传达的核心讯息。语言和思维原本一体两面：你习惯从什么角度切入一件事、怎样开口别人才听得进去，很大程度上受水星所在闸门的染色。\n\n同一件事摆在眼前，不同的人会看见截然不同的重点，水星标出的正是你心智最常运转、也最想化作言语分享的主题。活在真我状态时，水星所在闸门的表达往往坦诚、敏锐而切中要害；落入非我时，同一股力量则容易变成为了迎合场面而说的话。\n\n黑色的人格水星是你平时乐意聊起、自己也清楚的表达领域，红色的设计水星则是身体与语气里自然流露出的讯息，往往旁人比你更早听见。",
    "Mercury is associated with thinking, exchanging information, and communication.\n\nMercury's Gate brings a theme into the realm of how I talk about it, how I express it, and what is worth saying.\n\nIt can appear both as frequent thought about a particular theme and as a recurring concern that others hear in your expression.\n\nWhen reading Mercury, you can ask:\n\n**What theme does this person most naturally bring into language, information, and communication?**",
    "水星關乎思考方式、表達脈絡以及你此生需要向外界傳達的核心訊息。語言和思維原本一體兩面：你習慣從什麼角度切入一件事、怎樣開口別人才聽得進去，很大程度上受水星所在閘門的染色。\n\n同一件事擺在眼前，不同的人會看見截然不同的重點，水星標出的正是你心智最常運轉、也最想化作言語分享的主題。活在真我狀態時，水星所在閘門的表達往往坦誠、敏銳而切中要害；落入非我時，同一股力量則容易變成為了迎合場面而說的話。\n\n黑色的人格水星是你平時樂意聊起、自己也清楚的表達領域，紅色的設計水星則是身體與語氣裡自然流露出的訊息，往往旁人比你更早聽見。"
  ],
  "venus": [
    "金星对应价值观、道德准则、审美观，以及你在亲密关系与人际合作中的基本态度。它决定了在你眼里什么是对的、美的、值得长期守护的。\n\n审美与价值原本相通：你会被怎样的人和气质吸引，为什么在某些环境里格外舒展、在另一些场合却浑身别扭，往往都与金星所在的闸门同频。它同时划出了你心里的底线，在感情或合作里，这条线一旦被触碰，你的抵触和立场会变得非常清晰。\n\n黑色的人格金星是你意识里认同并愿意捍卫的原则，红色的设计金星则是身体不假思索就会遵循的标准。看清两颗金星，既能明白自己真正在乎什么，也能避开消耗自己的关系雷区。",
    "Venus is associated with values, moral standards, boundaries in relationships, and aesthetic judgments.\n\nVenus's Gate suggests the themes in which a person is more likely to develop standards of what is right, what is worthwhile, what they appreciate, and what they cannot accept.\n\nThese standards enter relationships, money, aesthetics, and the way people relate to one another.\n\nWhen reading Venus, the emphasis goes beyond simply equating it with love, to asking:\n\n**How does this Gate's theme become a person's measure of value?**",
    "金星對應價值觀、道德準則、審美觀，以及你在親密關係與人際合作中的基本態度。它決定了在你眼裡什麼是對的、美的、值得長期守護的。\n\n審美與價值原本相通：你會被怎樣的人和氣質吸引，為什麼在某些環境裡格外舒展、在另一些場合卻渾身彆扭，往往都與金星所在的閘門同頻。它同時劃出了你心裡的底線，在感情或合作裡，這條線一旦被觸碰，你的抵觸和立場會變得非常清晰。\n\n黑色的人格金星是你意識裡認同並願意捍衛的原則，紅色的設計金星則是身體不假思索就會遵循的標準。看清兩顆金星，既能明白自己真正在乎什麼，也能避開消耗自己的關係雷區。"
  ],
  "mars": [
    "火星承载着爆发力、原始本能与一股尚未打磨的冲劲。这股能量直接、野性，像刚冒头的热血，年轻或缺乏方向时最容易在这里莽撞行事、栽跟头，因此常带有“青涩与不成熟”的色彩。\n\n在日常互动里，火星所在闸门往往是最容易擦出火花和冲突的地方。一碰到相关议题，你可能本能地竖起防线、立刻反击，也可能因为怕失去什么而勉强妥协，事后积下更深的非我情绪，显示者转为愤怒，生产者陷入挫败，投射者感到苦涩。\n\n这份未经修饰的冲劲同样蕴藏着极强的潜力。经过时间的碰撞与历练，原本横冲直撞的力道会慢慢沉淀下来，长成你最敢破局、最有干劲的实战能力。",
    "Mars carries themes of action, impulse, desire, and immature energy in the process of growth.\n\nMars's Gate may initially appear in a direct, hurried, or poorly measured way. Real-world collisions, mistakes, and experience are needed to gradually learn to use it more maturely.\n\nMars is therefore more than strong drive to act. More importantly:\n\n**There is a drive here that needs education, practice, and maturation.**\n\nAs experience accumulates, the same Gate's Mars theme can develop from impulse into genuinely usable strength.",
    "火星承載著爆發力、原始本能與一股尚未打磨的衝勁。這股能量直接、野性，像剛冒頭的熱血，年輕或缺乏方向時最容易在這裡莽撞行事、栽跟頭，因此常帶有「青澀與不成熟」的色彩。\n\n在日常互動裡，火星所在閘門往往是最容易擦出火花和衝突的地方。一碰到相關議題，你可能本能地豎起防線、立刻反擊，也可能因為怕失去什麼而勉強妥協，事後積下更深的非我情緒，顯示者轉為憤怒，生產者陷入挫敗，投射者感到苦澀。\n\n這份未經修飾的衝勁同樣蘊藏著極強的潛力。經過時間的碰撞與歷練，原本橫衝直撞的力道會慢慢沉澱下來，長成你最敢破局、最有幹勁的實戰能力。"
  ],
  "jupiter": [
    "木星象征内在法则、扩展与恩赐，既是你图里的幸运点，也映照出容易踩坑的盲点。\n\n这里的“法则”指回到你自身的策略与内在权威，守住木星所在闸门对应的处事原则。当你在这个主题上走得坦荡、跟对的人做对的事，木星的放大效应会为你打开机会之门，带来资源、助力与丰盛。反过来，如果在这个位置上执迷不悟、反复违背自身准则，木星同样会放大摩擦，让好运转成阻力与消耗。\n\n黑色的人格木星是你能够清晰觉察并主动守住的信念，红色的设计木星则是写进身体运作里的底层法则。善待木星所在闸门，人生的舒展与福气常从这里生发。",
    "Jupiter is associated with principles, laws, protection, and expansion.\n\nJupiter's Gate suggests the themes in which a person readily forms their own principles, and the growth, opportunities, and expansion more likely to arise when those principles are followed.\n\nTraditional teaching also often describes Jupiter in terms of luck, blessings, and expansion. Luck here is less like randomly winning a prize and closer to:\n\n**When a person follows the principles represented by this position, expansion and opportunities are more likely to arise along this theme.**",
    "木星象徵內在法則、擴展與恩賜，既是你圖裡的幸運點，也映照出容易踩坑的盲點。\n\n這裡的「法則」指回到你自身的策略與內在權威，守住木星所在閘門對應的處事原則。當你在這個主題上走得坦蕩、跟對的人做對的事，木星的放大效應會為你打開機會之門，帶來資源、助力與豐盛。反過來，如果在這個位置上執迷不悟、反覆違背自身準則，木星同樣會放大摩擦，讓好運轉成阻力與消耗。\n\n黑色的人格木星是你能夠清晰覺察並主動守住的信念，紅色的設計木星則是寫進身體運作裡的底層法則。善待木星所在閘門，人生的舒展與福氣常從這裡生發。"
  ],
  "saturn": [
    "土星是整张图里的纪律者与严师，掌管限制、边界、现实责任与成长考验。木星在走对路时给予恩赐，土星则在偏离轨道时亮起红灯。\n\n人若没有边界和纪律，很容易顺着非我惯性一路狂奔，直到撞得头破血流。每当你为了迎合外界、贪图省事而背离真实设计，土星所在的领域往往最先给出反馈：进展受阻、反复遇到同样的难题，甚至通过身体的疲惫与警讯逼你停下来补课。\n\n把这份阻力看成护持成长的提醒，会轻松很多。土星不给速成捷径，只要愿意在它所在的闸门上沉下心来承担责任、守住底线，这里最终会锤炼成你最扎实、最经得起考验的立身骨气。",
    "Saturn is associated with limits, responsibility, discipline, consequences, and maturity.\n\nSaturn's Gate is often not the easiest part. It makes a theme difficult to treat carelessly: if it is not faced seriously, reality often demands learning it again through resistance, costs, or recurring lessons.\n\nAs experience grows, a position that once felt limiting may gradually become one of the person's most principled, reliable, and authoritative areas.\n\nSaturn is therefore better understood as:\n\n**A theme that needs time, responsibility, and real-world testing to mature.**",
    "土星是整張圖裡的紀律者與嚴師，掌管限制、邊界、現實責任與成長考驗。木星在走對路時給予恩賜，土星則在偏離軌道時亮起紅燈。\n\n人若沒有邊界和紀律，很容易順著非我慣性一路狂奔，直到撞得頭破血流。每當你為了迎合外界、貪圖省事而背離真實設計，土星所在的領域往往最先給出回饋：進展受阻、反覆遇到同樣的難題，甚至透過身體的疲憊與警訊逼你停下來補課。\n\n把這份阻力看成護持成長的提醒，會輕鬆很多。土星不給速成捷徑，只要願意在它所在的閘門上沉下心來承擔責任、守住底線，這裡最終會錘鍊成你最扎實、最經得起考驗的立身骨氣。"
  ],
  "uranus": [
    "天王星代表非传统、突变、独立与打破常规的觉醒力量。它落在哪个闸门，你在那个主题上就很难安于现成的套路，看问题的角度和处理事情的办法，往往带着鲜明的个人印记，甚至有些离经叛道。\n\n它也是生命里容易发生突然转折的催化剂。当旧框架已经装不下你的成长，天王星常以出其不意的变化把旧秩序掀开，推着你走向更真实的独特路径。\n\n天王星绕行黄道一圈约需 84 年，会在同一个闸门停留一年多，属于代际星体。相近年龄段出生的人往往共享这股时代革新底色，再与整张出生图交织，长出每个人独一无二的突破方式。",
    "Uranus is associated with mutation, uniqueness, breaking old patterns, and unexpected change.\n\nUranus's Gate often shows an unconventional side: certain experiences, expressions, or changes break through the existing order, giving this theme a distinctly individual uniqueness.\n\nBecause Uranus moves relatively slowly, it also carries the qualities of an era and generation. People born in the same period may share similar Uranus Gates, but the Line, connections with other planets, and the structure of the whole chart determine its specific expression in an individual's life.",
    "天王星代表非傳統、突變、獨立與打破常規的覺醒力量。它落在哪個閘門，你在那個主題上就很難安於現成的套路，看問題的角度和處理事情的辦法，往往帶著鮮明的個人印記，甚至有些離經叛道。\n\n它也是生命裡容易發生突然轉折的催化劑。當舊框架已經裝不下你的成長，天王星常以出其不意的變化把舊秩序掀開，推著你走向更真實的獨特路徑。\n\n天王星繞行黃道一圈約需 84 年，會在同一個閘門停留一年多，屬於代際星體。相近年齡段出生的人往往共享這股時代革新底色，再與整張出生圖交織，長出每個人獨一無二的突破方式。"
  ],
  "neptune": [
    "海王星象征神秘面纱、幻觉、灵性与臣服。它落在哪个闸门，那个领域就往往带着一层雾气，很难单靠头脑的分析把一切算得明明白白。\n\n在非我状态下，这层迷雾容易让人掉进浪漫幻想、过度理想化或自我欺骗里，把人与事想得过于简单；可幻觉与灵性原本只隔着一层纸。当你愿意放下控制、停止强求一个立刻见底的答案，学着接纳未知与随缘观察，迷雾会按自己的节奏慢慢散开，沉淀出最深沉的慈悲与洞见。\n\n海王星约 165 年走完一圈黄道，属于影响整个世代的慢行星。向内修行与自我探索时，看看你的海王星，常常能照见这一生最值得放手与臣服的功课。",
    "Neptune is associated with veiling, mystery, idealization, imagination, and experiences that are difficult to see directly.\n\nNeptune's Gate is often not a position the mind can quickly explain. Vagueness, projection, confusion, or idealization can arise here, and it may also become an area rich in art, symbolism, spirituality, and non-rational experience.\n\nThe most important attitude toward Neptune is to avoid rushing to conclusions and instead:\n\n**Acknowledge that some things cannot yet be seen clearly, and let time slowly reveal what is real.**",
    "海王星象徵神秘面紗、幻覺、靈性與臣服。它落在哪個閘門，那個領域就往往帶著一層霧氣，很難單靠頭腦的分析把一切算得明明白白。\n\n在非我狀態下，這層迷霧容易讓人掉進浪漫幻想、過度理想化或自我欺騙裡，把人與事想得過於簡單；可幻覺與靈性原本只隔著一層紙。當你願意放下控制、停止強求一個立刻見底的答案，學著接納未知與隨緣觀察，迷霧會按自己的節奏慢慢散開，沉澱出最深沉的慈悲與洞見。\n\n海王星約 165 年走完一圈黃道，屬於影響整個世代的慢行星。向內修行與自我探索時，看看你的海王星，常常能照見這一生最值得放手與臣服的功課。"
  ],
  "pluto": [
    "冥王星指向深层真相、彻底瓦解与浴火重生。它落在哪个闸门，生命就会在那个主题上把你带往极深之处，浮于表面的解释和修补在这里都行不通。\n\n冥王星不满足于舒服的伪装，它会借由一次次人生境遇把埋在潜意识底层的真相翻到台面上，拆掉不再适用的旧模式，逼着你诚实面对并从头重建。这份蜕变的过程通常伴随阵痛，但走出来以后，你收获的会是极具穿透力的清醒与定力，甚至有能力陪伴身边的人走过相似的转折。\n\n冥王星移动最慢，约 248 年绕行黄道一周，在同一个闸门停留数年，承载着整代人的深层转化主题。落在你出生图的具体通道与爻线上，它就成了你一生不断去伪存真的个人入口。",
    "Pluto is associated with deep truth, transformation, the dissolution of old structures, and rebuilding.\n\nPluto's Gate often takes a theme to a very deep level. Surface explanations may not be enough; life repeatedly brings a person back to this theme until hidden content is seen, old patterns are broken, and genuine transformation takes place.\n\nPluto moves very slowly and therefore has a pronounced Generational Theme. People born in the same period may share identical or similar Pluto Gates.\n\nThis does not mean that everyone of the same age experiences it in the same way. Whether it connects into a complete Channel, which Line it occupies, and the structure of the whole birth chart all determine how this generational background becomes part of an individual's life.",
    "冥王星指向深層真相、徹底瓦解與浴火重生。它落在哪個閘門，生命就會在那個主題上把你帶往極深之處，浮於表面的解釋和修補在這裡都行不通。\n\n冥王星不滿足於舒服的偽裝，它會藉由一次次人生境遇把埋在潛意識底層的真相翻到檯面上，拆掉不再適用的舊模式，逼著你誠實面對並從頭重建。這份蛻變的過程通常伴隨陣痛，但走出來以後，你收穫的會是極具穿透力的清醒與定力，甚至有能力陪伴身邊的人走過相似的轉折。\n\n冥王星移動最慢，約 248 年繞行黃道一週，在同一個閘門停留數年，承載著整代人的深層轉化主題。落在你出生圖的具體通道與爻線上，它就成了你一生不斷去偽存真的個人入口。"
  ]
};

const sources = {
  design: ['设计：出生前设计时刻的身体层面激活。', 'Design: a body-side activation at the pre-birth design moment.', '設計：出生前設計時刻的身體層面啟動。'],
  personality: ['人格：出生时刻的意识层面激活。', 'Personality: a conscious-side activation at birth.', '人格：出生時刻的意識層面啟動。'],
  transit: ['行运：所选时刻的临时激活，会随天体位置变化。', 'Transit: a temporary activation at the selected time.', '行運：所選時刻的臨時啟動，會隨天體位置變化。'],
};

const concepts = {
  "design": {
    "name": [
      "设计",
      "Design",
      "設計"
    ],
    "reading": [
      "设计列按出生前太阳在黄道上回退约 88° 的时刻计算，图上用红色标示。由于太阳视运行速度随季节略有变化，这个时刻大致落在出生前 87 至 92 天，并非固定提前 88 天。\n\n在人类图里，红色设计对应潜意识与身体层面的运作。如果把人生比作行车，红色就是承载你的这辆车：它有自己的物理结构、本能反应与行进轨迹，平时自动运转，往往身边的人比你自己更早看见。\n\n红色设计与黑色人格由磁单极连在同一辆车上，交由策略与内在权威掌舵。读图时既要接纳身体的自然节奏，也要把红黑两列放在一起，才看得清整张出生图的全貌。",
      "The Design column uses planetary positions when the Sun was about 88° behind its birth position. Usually shown in red, it describes the body and traits that may be less consciously recognized. This moment is calculated from solar position, not a fixed 88 calendar days before birth.",
      "設計列按出生前太陽在黃道上回退約 88° 的時刻計算，圖上用紅色標示。由於太陽視運行速度隨季節略有變化，這個時刻大致落在出生前 87 至 92 天，並非固定提前 88 天。\n\n在人類圖裡，紅色設計對應潛意識與身體層面的運作。如果把人生比作行車，紅色就是承載你的這輛車：它有自己的物理結構、本能反應與行進軌跡，平時自動運轉，往往身邊的人比你自己更早看見。\n\n紅色設計與黑色人格由磁單極連在同一輛車上，交由策略與內在權威掌舵。讀圖時既要接納身體的自然節奏，也要把紅黑兩列放在一起，才看得清整張出生圖的全貌。"
    ]
  },
  "personality": {
    "name": [
      "人格",
      "Personality",
      "人格"
    ],
    "reading": [
      "人格列按你出生那一刻的天体位置计算，图上用黑色标示。它对应意识层面的自己：你怎么看待自己、头脑里反复思索什么、平时愿意认同并主动向外界表达哪些特质，都落在这一列里。\n\n如果把人生比作行车，黑色人格就像坐在车里的乘客，擅长看风景、理解经历与做解说，却并不负责抢方向盘开车。乘客心里盘算的路线，和红色身体实际走出来的反应常常错开一截，这正是日常内耗与拉扯的常见来源。\n\n当方向盘交回策略与内在权威，乘客退回清醒观察的位置，黑色人格的理解与表达能力才能和红色身体默契配合。",
      "The Personality column uses planetary positions at birth. Usually shown in black, it describes traits a person may more readily recognize and identify with. Together with the Design column, it forms the birth chart.",
      "人格列按你出生那一刻的天體位置計算，圖上用黑色標示。它對應意識層面的自己：你怎麼看待自己、頭腦裡反覆思索什麼、平時願意認同並主動向外界表達哪些特質，都落在這一列裡。\n\n如果把人生比作行車，黑色人格就像坐在車裡的乘客，擅長看風景、理解經歷與做解說，卻並不負責搶方向盤開車。乘客心裡盤算的路線，和紅色身體實際走出來的反應常常錯開一截，這正是日常內耗與拉扯的常見來源。\n\n當方向盤交回策略與內在權威，乘客退回清醒觀察的位置，黑色人格的理解與表達能力才能和紅色身體默契配合。"
    ]
  },
  "transit": {
    "name": [
      "行运",
      "Transit",
      "行運"
    ],
    "reading": [
      "行运按所选时刻太阳、月亮、南北交点与其他行星的实际位置计算，映射在人体图上形成临时激活。天体每天都在移动，点亮的闸门随之更换，因此行运就像一份不断变化的“能量天气”。\n\n把行运叠加到出生图上，你能清楚观察到几件事：\n\n- 这段时间集体环境里更容易浮现什么主题；\n- 为什么突然冒出平时不太熟悉的情绪、念头、冲劲或紧迫感；\n- 哪些空白中心因为行运补齐了另一端闸门，在一段时间内获得了临时定义；\n- 哪些波动属于外在流日制约，哪些才是自己本命图里稳定的结构。\n\n观察行运能帮你在波动里保持觉察，体验原本没有固定定义的能量。天气天天在变，出生图本身不会改写；遇上重大决定，依然回到自己的策略与内在权威。",
      "Transits are temporary activations formed at a specific moment by the continual movement of the Sun, Moon, nodes, and planets.\n\nMapping these celestial positions onto the BodyGraph shows which Gates are temporarily activated at that moment. When overlaid with a birth chart, transits may also temporarily complete Channels and give an Undefined / Open Center temporary definition for a period of time.\n\nTransit is therefore like a continually changing form of energy weather.\n\nIt can help you observe:\n\n- Which themes are more likely to appear in the current collective environment;\n- Why unfamiliar emotions, thoughts, drives, or pressures suddenly arise during a certain period;\n- Which experiences come from temporary activation rather than the consistently stable structure of the birth chart;\n- When particular Gates / Channels / Centers are temporarily lit up.\n\nTransits can help you become aware of Conditioning and experience energy in which you have no fixed definition.\n\nBut transits do not rewrite the birth chart and cannot replace Strategy and Inner Authority.\n\nYou can observe the weather, but whether to make a major decision still comes back to your own Strategy and Authority.",
      "流日（行運）按所選時刻太陽、月亮、南北交點與其他行星的實際位置計算，映射在人體圖上形成臨時啟動。天體每天都在移動，點亮的閘門隨之更換，因此它就像一份不斷變化的「能量天氣」。\n\n把流日疊加到出生圖上，你能清楚觀察到幾件事：\n\n- 這段時間集體環境裡更容易浮現什麼主題；\n- 為什麼突然冒出平時不太熟悉的情緒、念頭、衝勁或緊迫感；\n- 哪些空白中心因為流日補齊了另一端閘門，在一段時間內獲得了臨時定義；\n- 哪些波動屬於外在流日制約，哪些才是自己本命圖裡穩定的結構。\n\n觀察流日能幫你在波動裡保持覺察，體驗原本沒有固定定義的能量。天氣天天在變，出生圖本身不會改寫；遇上重大決定，依然回到自己的策略與內在權威。"
    ]
  }
};

const localeIndex = locale => locale?.startsWith('zh-Hant') ? 2 : locale?.startsWith('zh') ? 0 : 1;

export function planetReference(planet, locale = 'en') {
  return summaries[planet]?.[localeIndex(locale)] || '';
}

export function planetDetailReference(planet, locale = 'en') {
  return details[planet]?.[localeIndex(locale)] || '';
}

// Planet knowledge only; each surface owns its activation/context controls.
export function renderPlanetReading(planet, locale = 'en') {
  return `<p class="planet-reading-lead">${esc(planetReference(planet, locale))}</p><div class="planet-reading-body">${renderActivationReference(planetDetailReference(planet, locale))}</div>`;
}

// Shared escaped paragraph/list rendering for planet and activation concept Detail.
export function renderActivationReference(text) {
  const inline = value => esc(value).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  return text.split(/\n\n+/).filter(Boolean).map(part =>
    part.split('\n').every(line => line.startsWith('- '))
      ? `<ul>${part.split('\n').map(line => `<li>${inline(line.slice(2))}</li>`).join('')}</ul>`
      : `<p>${inline(part).replaceAll('\n', '<br>')}</p>`).join('');
}

export function activationSourceReference(source, locale = 'en') {
  return sources[source]?.[localeIndex(locale)] || '';
}

export const ACTIVATION_CONCEPT_IDS = Object.freeze(Object.keys(concepts));
export function activationConceptName(id, locale = 'en') {
  return concepts[id]?.name[localeIndex(locale)] || '';
}
export function activationConceptReference(id, locale = 'en') {
  return concepts[id]?.reading[localeIndex(locale)] || '';
}
export function activationConceptAliases(id) {
  return concepts[id]?.name || [];
}

export const PLANET_REFERENCE_IDS = Object.freeze(Object.keys(summaries));

// Canonical chart-column order and symbols, shared by the graph and library.
export const PLANET_ORDER = Object.freeze([
  'sun', 'earth', 'northNode', 'southNode', 'moon', 'mercury',
  'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'
]);
export const PLANET_GLYPHS = Object.freeze({
  sun: '☉', earth: '⊕', moon: '☽', northNode: '☊', southNode: '☋',
  mercury: '☿', venus: '♀', mars: '♂', jupiter: '♃', saturn: '♄',
  uranus: '♅', neptune: '♆', pluto: '♇'
});
export const PLANET_NAMES = Object.freeze({
  sun: 'Sun', earth: 'Earth', moon: 'Moon', northNode: 'North Node',
  southNode: 'South Node', mercury: 'Mercury', venus: 'Venus', mars: 'Mars',
  jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune',
  pluto: 'Pluto'
});
