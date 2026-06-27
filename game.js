"use strict";

const CITY_IMAGES = {
  gray_harbor: "assets/cities/gray_harbor.jpg",
  crow_station: "assets/cities/crow_station.jpg",
  old_clock: "assets/cities/old_clock.jpg",
  red_bridge: "assets/cities/red_bridge.jpg",
  white_salt: "assets/cities/white_salt.jpg",
  fog_station: "assets/cities/fog_station.jpg"
};

const EVENT_IMAGES = {
  opening: "assets/events/opening_previous_postman.jpg",
  gray_false_recipient: "assets/events/gray_harbor_false_recipient.jpg",
  clock_keeper: "assets/events/old_clock_keeper.jpg",
  white_true_recipient: "assets/events/white_salt_true_recipient.jpg"
};

const BOX_IMAGES = {
  copper: "assets/boxes/copper_box.png",
  iron: "assets/boxes/iron_box.png",
  wax: "assets/boxes/wax_box.png"
};

const ENDING_IMAGES = {
  "正确送达": "assets/endings/correct_delivery.jpg",
  "真送达": "assets/endings/true_delivery.jpg",
  "错误送达，灰港": "assets/endings/wrong_delivery_gray_harbor.jpg",
  "错误送达，旧钟城": "assets/endings/wrong_delivery_old_clock.jpg",
  "开启信件": "assets/endings/opened_letter.jpg",
  "迟信": "assets/endings/late_letter.jpg",
  "倒在邮路上": "assets/endings/late_letter.jpg"
};

const BOX_NAMES = {
  copper: "铜盒",
  iron: "铁盒",
  wax: "蜡封盒"
};

const cities = {
  gray_harbor: {
    name: "灰港",
    pos: [20, 78],
    tags: ["海边", "黑市", "蓝色邮戳传闻", "谣言多"],
    desc: "灰港是一座海边城市。港口早已封冻，但黑市仍在地下运转。所有人都知道一点消息，很少有人免费说真话。",
    actions: ["ask_postmark", "black_market", "search_gray", "rest_gray"]
  },
  crow_station: {
    name: "鸦栖驿",
    pos: [42, 66],
    tags: ["中转", "低风险", "路线情报", "邮差旧站"],
    desc: "旧邮路上的中转站。这里没有真正的居民，只有临时过夜的人、冻僵的马和会偷纽扣的乌鸦。",
    actions: ["old_sign", "feed_crows", "rest_crow"]
  },
  old_clock: {
    name: "旧钟城",
    pos: [32, 28],
    tags: ["钟楼", "旧邮政署", "档案丰富", "精神压力"],
    desc: "钟楼仍在运转。每到整点，全城都会震动，像有什么巨大的东西在地底翻身。",
    actions: ["archive_post", "query_attia", "search_clock", "ring_bell"]
  },
  red_bridge: {
    name: "红桥市",
    pos: [15, 53],
    tags: ["危险", "武器", "战斗", "铁盒成长"],
    desc: "红桥市横跨一条干涸河床。桥上每天都有人决斗，因为这里的人相信道路只属于还能站着的人。",
    actions: ["duel", "ask_north", "search_red", "forge_iron"]
  },
  white_salt: {
    name: "白盐镇",
    pos: [67, 30],
    tags: ["北方", "疗养所", "蓝色邮戳", "真正目标城市"],
    desc: "白盐镇并不产盐。这里的白色来自常年不化的雪，和疗养所墙上剥落的石灰。",
    actions: ["registry", "search_white", "sanatorium", "repair_letter"]
  },
  fog_station: {
    name: "雾边荒站",
    pos: [86, 32],
    tags: ["迷雾", "旧轨道", "回路", "危险传闻"],
    desc: "荒站的站牌被雾磨得只剩一半。这里不像终点，更像地图忘记擦掉的一处回声。",
    actions: ["read_fog", "wait_fog"]
  }
};

const roads = [
  ["gray_harbor", "crow_station", 1, "安全"],
  ["gray_harbor", "red_bridge", 2, "危险"],
  ["crow_station", "old_clock", 2, "普通"],
  ["crow_station", "white_salt", 4, "寒冷"],
  ["old_clock", "white_salt", 3, "寒冷"],
  ["old_clock", "red_bridge", 2, "危险"],
  ["red_bridge", "white_salt", 3, "危险"],
  ["white_salt", "fog_station", 1, "普通"],
  ["fog_station", "gray_harbor", 4, "迷雾"]
];

const actionLabels = {
  ask_postmark: "打听蓝色邮戳",
  black_market: "黑市交易",
  search_gray: "搜索收件者",
  rest_gray: "休整",
  old_sign: "查看旧路线牌",
  feed_crows: "喂乌鸦",
  rest_crow: "休整",
  archive_post: "搜索旧邮政署",
  query_attia: "查询“艾缇娅”",
  search_clock: "搜索收件者",
  ring_bell: "敲响小钟",
  duel: "决斗换路费",
  ask_north: "打听北方路线",
  search_red: "搜索收件者",
  forge_iron: "强化铁盒",
  registry: "搜索疗养所登记册",
  search_white: "寻找收件者",
  sanatorium: "疗养",
  repair_letter: "修复信封",
  read_fog: "阅读荒站牌",
  wait_fog: "等雾散"
};

let state;
const $ = (id) => document.getElementById(id);

function newState() {
  return {
    currentCity: "gray_harbor",
    currentImage: EVENT_IMAGES.opening,
    visited: ["gray_harbor"],
    clues: [],
    log: [],
    elapsedDays: 0,
    deadline: 18,
    health: 32,
    maxHealth: 40,
    mind: 24,
    maxMind: 30,
    hunger: 2,
    attack: 4,
    reputation: 1,
    food: 2,
    silver: 2,
    letterIntegrity: 100,
    gameOver: false,
    foundRealRecipient: false,
    whiteSaltFailedSearch: false,
    stayedDays: {},
    boxes: {
      copper: { level: 1, xp: 0, opened: false, mark: "" },
      iron: { level: 1, xp: 0, opened: false, mark: "" },
      wax: { level: 1, xp: 0, opened: false, mark: "" }
    }
  };
}

function startRun() {
  state = newState();
  addClue("信封上有蓝色邮戳。", "信封", "高", "你还不知道蓝色邮戳的含义。");
  addClue("信封上的收件名像是“艾缇娅”。", "雨水浸泡的字迹", "中", "可能是姓名，也可能是称号。");
  addClue("冬天结束前必须送达。", "信封文字", "高", "对应 18 天期限。");
  log("<strong>冻雨下了三天。</strong><br>你从前任邮差的邮袋里取出一封未送达的信、一只没有开启的铁盒，和一张被雨水泡烂的旧地图。信封很冷，像握着一小块正在死去的冰。");
  $("endingOverlay").classList.add("hidden");
  render();
}

function render() {
  renderMap();
  renderCity();
  renderClues();
  renderActions();
  renderRoutes();
  renderBoxes();
  renderStats();
}

function renderMap() {
  const svg = $("roadsSvg");
  const layer = $("cityLayer");
  svg.innerHTML = "";
  layer.innerHTML = "";

  roads.forEach(([from, to, days, risk]) => {
    const a = cities[from].pos;
    const b = cities[to].pos;
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", a[0]);
    line.setAttribute("y1", a[1]);
    line.setAttribute("x2", b[0]);
    line.setAttribute("y2", b[1]);
    line.classList.add("road");
    if (risk === "危险") line.classList.add("danger");
    if (risk === "寒冷") line.classList.add("cold");
    if (risk === "迷雾") line.classList.add("fog");
    svg.appendChild(line);

    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("x", (a[0] + b[0]) / 2 + 1);
    text.setAttribute("y", (a[1] + b[1]) / 2 - 1);
    text.classList.add("road-label");
    text.textContent = `${days}d`;
    svg.appendChild(text);
  });

  Object.entries(cities).forEach(([id, city]) => {
    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.setAttribute("cx", city.pos[0]);
    circle.setAttribute("cy", city.pos[1]);
    circle.setAttribute("r", "1.75");
    circle.classList.add("city-node");
    if (id === state.currentCity) circle.classList.add("current");
    else if (state.visited.includes(id)) circle.classList.add("visited");
    else circle.classList.add("unknown");
    svg.appendChild(circle);
  });

  Object.entries(cities).forEach(([id, city]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "city-button";
    button.style.left = `${city.pos[0]}%`;
    button.style.top = `${city.pos[1]}%`;
    button.textContent = city.name;
    button.setAttribute("aria-label", city.name);
    if (city.pos[0] > 74) button.classList.add("label-left");
    if (id === state.currentCity) button.classList.add("current");
    else if (state.visited.includes(id)) button.classList.add("visited");
    else button.classList.add("unknown");
    button.disabled = state.gameOver || !canMoveTo(id);
    button.addEventListener("click", () => travel(id));
    layer.appendChild(button);
  });
}

function renderCity() {
  const city = cities[state.currentCity];
  const eventLog = $("eventLog");
  $("illustration").src = state.currentImage || CITY_IMAGES[state.currentCity];
  $("cityName").textContent = city.name;
  $("cityTags").textContent = `标签：${city.tags.join(" / ")}`;
  $("cityDesc").textContent = city.desc;
  eventLog.innerHTML = state.log.map((line) => `<p>${line}</p>`).join("");
  eventLog.scrollTop = eventLog.scrollHeight;
}

function renderClues() {
  $("clueList").innerHTML = state.clues.map((clue) => `
    <div class="clue">【${clue.reliability}】${clue.text}<small>${clue.source}${clue.note ? " - " + clue.note : ""}</small></div>
  `).join("");
}

function renderActions() {
  const target = $("actionList");
  target.innerHTML = "";
  cities[state.currentCity].actions.forEach((actionId) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = actionLabels[actionId] || actionId;
    button.disabled = state.gameOver || !canUseAction(actionId);
    button.addEventListener("click", () => doAction(actionId));
    target.appendChild(button);
  });
}

function renderRoutes() {
  const target = $("routeList");
  target.innerHTML = "";
  roadsFrom(state.currentCity).forEach((road) => {
    const to = road[0] === state.currentCity ? road[1] : road[0];
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = `去 ${cities[to].name}：${road[2]} 天 / ${road[3]}`;
    button.disabled = state.gameOver;
    button.addEventListener("click", () => travel(to));
    target.appendChild(button);
  });
}

function renderBoxes() {
  $("boxList").innerHTML = ["copper", "iron", "wax"].map((id) => {
    const box = state.boxes[id];
    const mark = box.mark ? ` / ${box.mark}` : "";
    return `
      <div class="box-row">
        <img src="${BOX_IMAGES[id]}" alt="${BOX_NAMES[id]}">
        <p>${BOX_NAMES[id]} Lv.${box.level} XP ${box.xp}<br><small>${box.opened ? "已开" : "封存"}${mark}</small></p>
        <button type="button" data-box="${id}" ${box.opened || state.gameOver ? "disabled" : ""}>开启</button>
      </div>
    `;
  }).join("");
  $("boxList").querySelectorAll("[data-box]").forEach((button) => {
    button.addEventListener("click", () => openBox(button.dataset.box));
  });
}

function renderStats() {
  const left = Math.max(0, state.deadline - state.elapsedDays);
  $("statsBar").textContent = `天 ${left}/${state.deadline} | HP ${state.health}/${state.maxHealth} | 精神 ${state.mind}/${state.maxMind} | 饥饿 ${state.hunger} | 攻击 ${state.attack} | 信誉 ${state.reputation} | 食物 ${state.food} | 银 ${state.silver} | 信 ${state.letterIntegrity}%`;
}

function doAction(actionId) {
  if (state.gameOver) return;
  state.currentImage = "";
  switch (actionId) {
    case "ask_postmark":
      if (state.silver >= 2) state.silver -= 2;
      else state.reputation -= 1;
      spendDays(1);
      addClue("蓝色邮戳曾在北方出现。", "灰港黑市", "中", "方向有用，但消息来源不干净。");
      gainBoxXp("wax", 1);
      log("你在灰港黑市买到一句话：蓝色邮戳曾在北方出现。卖消息的人把“北方”念得像一个价码。");
      break;
    case "black_market":
      state.food += 2;
      state.reputation -= 1;
      log("你把邮差徽章压低，换来两份冻硬的食物。灰港记住了这次交易，信誉 -1。");
      break;
    case "search_gray":
      spendDays(2);
      state.currentImage = EVENT_IMAGES.gray_false_recipient;
      log("你找到“港边艾缇娅”。她准确说出了信封上模糊的名字，却一直盯着邮戳看，像盯着货物。");
      showChoice("灰港假收件人", "她伸出手，等你把信交出来。", [
        ["直接交信", "deliver_gray"],
        ["拒绝交信", "refuse_gray"]
      ]);
      return;
    case "rest_gray":
      spendDays(1);
      state.health = Math.min(state.maxHealth, state.health + 8);
      state.hunger = Math.max(0, state.hunger - 1);
      state.letterIntegrity = Math.max(0, state.letterIntegrity - 2);
      gainBoxXp("copper", 1);
      log("你在结冰的船舱里睡了一晚。铜盒在胸口微微发热。");
      break;
    case "old_sign":
      spendDays(1);
      addClue("旧钟城保存旧邮政档案，白盐镇有疗养所和蓝色邮戳传闻。", "鸦栖驿路线牌", "高", "路线牌很旧，但邮差标记可靠。");
      log("旧路线牌的木刺扎进手心。你抹掉霜，读出两个更像终点的名字：旧钟城，白盐镇。");
      break;
    case "feed_crows":
      state.food -= 1;
      addClue("白盐镇的人不喜欢钟声。", "鸦栖驿乌鸦", "低", "很像传闻，但和旧钟城形成微妙关联。");
      log("乌鸦叼走食物，也叼来一句怪话：白盐镇的人不喜欢钟声。");
      break;
    case "rest_crow":
      spendDays(1);
      state.health = Math.min(state.maxHealth, state.health + 5);
      state.mind = Math.min(state.maxMind, state.mind + 2);
      gainBoxXp("copper", 1);
      log("你在旧邮袋堆旁休息。风穿过驿站，却没有带走你的体温。");
      break;
    case "archive_post":
      spendDays(1);
      state.mind = Math.max(0, state.mind - 1);
      addClue("蓝色邮戳不是寄出邮戳，而是拒收转存邮戳。", "旧钟城邮政署", "高", "这是判断终点的关键线索。");
      gainBoxXp("wax", 1);
      log("死信柜里的档案冷得像铁。蓝色邮戳不是起点，是被拒收后的转存标记。");
      break;
    case "query_attia":
      spendDays(1);
      state.mind = Math.max(0, state.mind - 1);
      addClue("“艾缇娅”不是本名，而是旧邮政称呼。", "旧钟城档案", "高", "这说明灰港按名字找人很危险。");
      log("你在旧索引里找到“艾缇娅”：它不是一个人名，而是一种职务称呼。");
      break;
    case "search_clock":
      spendDays(2);
      state.currentImage = EVENT_IMAGES.clock_keeper;
      log("钟楼看守知道旧邮政署，也知道蓝色邮戳。他甚至知道该把死信放进哪里，但他不是收件者。");
      showChoice("旧钟城疑似收件者", "看守说：交给我吧，所有迟到的东西都该回到柜子里。", [
        ["交给钟楼看守", "deliver_clock"],
        ["继续寻找", "refuse_clock"]
      ]);
      return;
    case "ring_bell":
      state.boxes.wax.level += 1;
      state.mind = Math.max(0, state.mind - 3);
      log("小钟只响了一下，蜡封盒却像听见了很远的回声。蜡封盒等级 +1，精神 -3。");
      break;
    case "duel":
      spendDays(1);
      if (state.attack >= 5) {
        state.attack += 2;
        gainBoxXp("iron", 2);
        log("你赢下决斗，拿到一把短邮刀。攻击 +2，铁盒经验 +2。");
      } else {
        state.health = Math.max(1, state.health - 8);
        state.mind = Math.max(0, state.mind - 1);
        gainBoxXp("iron", 1);
        log("你输得很难看，但还站着。生命 -8，精神 -1，铁盒经验 +1。");
      }
      break;
    case "ask_north":
      spendDays(1);
      addClue("去白盐镇的路最近被雪封，但仍可通行。", "红桥市路贩", "中", "说明白盐镇可抵达，风险更高。");
      log("路贩说去白盐镇的路被雪封了，又补了一句：但邮差总能过去。");
      break;
    case "search_red":
      spendDays(2);
      addClue("收件者不是战斗者，她被送去疗养。", "红桥市败者", "中", "这是失败搜索给出的补偿线索。");
      log("红桥市没有真正收件者。一个败者告诉你：你要找的人不是拿刀的人，是被送去疗养的人。");
      break;
    case "forge_iron":
      spendDays(1);
      state.health = Math.max(1, state.health - 3);
      state.boxes.iron.level += 1;
      log("你用血和桥钉重新封住铁盒。生命 -3，铁盒等级 +1。");
      break;
    case "registry":
      spendDays(1);
      addClue("曾有一名旧邮政保管员被送到白盐镇，登记名不是艾缇娅，而是 17 号保管员。", "疗养所登记册", "高", "和旧邮政称呼、蓝色邮戳能互相印证。");
      log("疗养所登记册潮湿发皱。你找到 17 号保管员，旧邮政，拒收转存，三件事终于靠在一起。");
      break;
    case "search_white":
      spendDays(2);
      if (keyClueCount() >= 2 && !state.whiteSaltFailedSearch) {
        state.foundRealRecipient = true;
        state.currentImage = EVENT_IMAGES.white_true_recipient;
        log("你在疗养所最北边的房间里找到她。她没有看名字，只看那枚蓝色邮戳，然后用指尖在桌上敲了三下。");
        showRecipientChoice();
        return;
      }
      state.whiteSaltFailedSearch = true;
      state.mind = Math.max(0, state.mind - 2);
      addClue("真正收件者不会只承认名字，还会承认蓝色邮戳的来历。", "白盐镇护工", "中", "再找两条关键线索会更稳。");
      log("你问得太急，只换来沉默。白盐镇护工提醒你：名字在这里不可靠。精神 -2。");
      break;
    case "sanatorium":
      spendDays(1);
      state.health = Math.min(state.maxHealth, state.health + 10);
      state.mind = Math.min(state.maxMind, state.mind + 3);
      state.hunger = Math.max(0, state.hunger - 1);
      state.letterIntegrity = Math.max(0, state.letterIntegrity - 2);
      gainBoxXp("copper", 1);
      log("疗养所的床很硬，但至少干燥。生命 +10，精神 +3，信件完整度 -2。");
      break;
    case "repair_letter":
      spendDays(1);
      state.reputation -= 2;
      state.letterIntegrity = Math.min(100, state.letterIntegrity + 8);
      if (state.letterIntegrity < 50) addClue("信中似乎有第二层纸。", "修信匠", "中", "打开信会带来代价，也可能带来遗物。");
      log("修信匠没有问收件人是谁，只收走你两点信誉。信件完整度 +8。");
      break;
    case "read_fog":
      spendDays(1);
      addClue("雾边荒站不是终点，它只会把迟疑的人送回灰港。", "荒站牌", "中", "这条路更像惩罚回路。");
      log("你读完半块站牌，发现这里从来不负责抵达，只负责返回。");
      break;
    case "wait_fog":
      spendDays(1);
      state.mind = Math.min(state.maxMind, state.mind + 1);
      log("雾没有散，但你的呼吸慢了下来。精神 +1。");
      break;
  }
  render();
}

function showRecipientChoice() {
  showChoice("真正收件者", "她用指尖在桌上敲了三下。一下，两下，第三下很轻。", [
    ["直接交信", "deliver_real"],
    ["要求她回答暗语", "ask_password"],
    ["打开信件确认", "open_letter"],
    ["拒绝交信，继续寻找", "refuse_real"]
  ]);
}

function showChoice(title, body, choices) {
  renderCity();
  renderClues();
  renderStats();
  $("actionList").innerHTML = "";
  const prompt = document.createElement("div");
  prompt.className = "clue";
  prompt.innerHTML = `<strong>${title}</strong><small>${body}</small>`;
  $("actionList").appendChild(prompt);
  choices.forEach(([label, id]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", () => handleChoice(id));
    $("actionList").appendChild(button);
  });
}

function handleChoice(id) {
  switch (id) {
    case "deliver_gray":
      ending("错误送达，灰港", "第二天清晨，你在黑市看见那枚蓝色邮戳被单独拿出来售卖。\n\n继承惩罚：下一章初始信誉 -1。\n补偿：蜡封盒初始经验 +1。");
      break;
    case "refuse_gray":
      log("你把信收回邮袋。她笑了一下，说迟早会有人愿意卖掉这枚邮戳。");
      render();
      break;
    case "deliver_clock":
      ending("错误送达，旧钟城", "钟楼看守把信放进旧邮政署的死信柜。\n\n继承奖励【残缺登记册】：每章开局额外获得一条低可信传闻。");
      break;
    case "refuse_clock":
      log("你拒绝了他。钟声在背后响起，像替你做了一个不满意的记录。");
      render();
      break;
    case "deliver_real":
      ending("正确送达", "她收下信，没有立刻拆开。你完成了投递。\n\n解锁第二封信，继承奖励：铜盒初始等级 +1。");
      break;
    case "ask_password":
      if (hasClue("真正收件者会知道信的暗语")) {
        ending("真送达", "她写下：“冬天结束前，雪会替我们保管沉默。”\n\n她拆开信。里面只有一张空白纸，纸上压着一枚旧邮政钥匙。\n\n继承奖励【旧邮政钥匙】：每章第一次探索档案类地点不消耗时间。");
      } else {
        state.mind = Math.max(0, state.mind - 2);
        log("你问出暗语，她只是看着你。你意识到自己还没有真正找到这条验证方式。精神 -2。");
        render();
      }
      break;
    case "open_letter":
      state.maxHealth = Math.max(1, state.maxHealth - 5);
      state.health = Math.min(state.health, state.maxHealth);
      ending("开启信件", "信中没有信纸，只有另一层封蜡。\n\n生命上限 -5，获得【蓝蜡眼】：每章可以直接查看一条线索真假，但每次使用精神 -3。");
      break;
    case "refuse_real":
      state.mind = Math.max(0, state.mind - 3);
      state.letterIntegrity = Math.max(0, state.letterIntegrity - 5);
      state.whiteSaltFailedSearch = true;
      log("你把信收回。她没有挽留。精神 -3，信件完整度 -5，白盐镇后续寻找更困难。");
      render();
      break;
  }
}

function openBox(id) {
  const box = state.boxes[id];
  if (!box || box.opened || state.gameOver) return;
  box.opened = true;
  if (id === "copper") {
    let heal = 7 + box.level * 4;
    if (state.currentCity === "white_salt") heal += 6;
    state.health = Math.min(state.maxHealth, state.health + heal);
    state.food += box.level;
    log(`你打开铜盒。里面有干燥药布和压缩口粮。生命 +${heal}，食物 +${box.level}。`);
  } else if (id === "iron") {
    const gain = 1 + box.level;
    state.attack += gain;
    log(`你打开铁盒，里面是一截短刃和一枚护腕。攻击 +${gain}。`);
  } else if (id === "wax") {
    addClue("真正收件者会知道信的暗语。", "蜡封盒低语", "高", "这是进入真结局的验证线索。");
    state.mind = Math.max(0, state.mind - 2);
    log("你打开蜡封盒。蜡裂开的声音像一句暗语。获得关键线索，精神 -2。");
  }
  render();
}

function travel(to) {
  const road = roadBetween(state.currentCity, to);
  if (!road || state.gameOver) return;
  let days = road[2];
  if (road[3] === "迷雾" && state.currentCity === "fog_station") days += 1;
  log(`你离开${cities[state.currentCity].name}，前往${cities[to].name}。道路：${road[3]}，耗时 ${days} 天。`);
  spendDays(days, road[3]);
  if (state.gameOver) {
    render();
    return;
  }
  state.currentCity = to;
  state.currentImage = "";
  if (!state.visited.includes(to)) state.visited.push(to);
  applyArrivalEffect();
  render();
}

function spendDays(days, risk = "") {
  for (let i = 0; i < days; i += 1) {
    state.elapsedDays += 1;
    state.hunger += 1;
    state.stayedDays[state.currentCity] = (state.stayedDays[state.currentCity] || 0) + 1;

    if (!state.boxes.copper.opened && state.boxes.copper.level >= 1) {
      if (state.hunger >= 6) state.health = Math.max(0, state.health - 1);
    } else if (state.hunger >= 6) {
      state.health = Math.max(0, state.health - 2);
    }

    if (risk === "寒冷") {
      state.health = Math.max(0, state.health - 2);
      gainBoxXp("copper", 1, false);
    } else if (risk === "危险") {
      if (state.attack < 6) state.health = Math.max(0, state.health - 3);
      gainBoxXp("iron", 1, false);
    } else if (risk === "迷雾") {
      state.mind = Math.max(0, state.mind - 2);
      gainBoxXp("wax", 1, false);
    }

    if (state.currentCity === "old_clock") state.mind = Math.max(0, state.mind - 1);
    if (state.currentCity === "white_salt") {
      state.health = Math.min(state.maxHealth, state.health + 3);
      if ((state.stayedDays[state.currentCity] || 0) > 2) state.letterIntegrity = Math.max(0, state.letterIntegrity - 3);
    }
    if (state.currentCity === "gray_harbor" && state.stayedDays[state.currentCity] === 4) {
      state.boxes.wax.mark = "铃声印记";
      addClue("旧钟城的钟声曾经和蓝色邮戳一起出现。", "灰港冻船铃声", "低", "灰港停留过久触发的传闻。");
      log("冻船铃声穿过港口。蜡封盒获得铃声印记。");
    }
    if (state.currentCity === "crow_station" && !state.boxes.copper.opened && state.health < 20) {
      addClue("真正收件者会知道信的暗语，而不只是知道姓名。", "前任邮差刻痕", "高", "这是进入真结局的重要验证方式。");
    }
    if (state.health <= 0) {
      ending("倒在邮路上", "你的邮袋被后来者捡起。信还在，但这一次，迟到的人换成了你。");
      return;
    }
    if (state.elapsedDays >= state.deadline) {
      ending("迟信", "冬天结束的那天，信封不再寒冷。\n\n继承奖励【前任邮差笔记】：开局显示一条可靠线索。");
      return;
    }
  }
}

function applyArrivalEffect() {
  if (state.currentCity === "white_salt") {
    state.health = Math.min(state.maxHealth, state.health + 3);
    log("白盐镇的空气干冷，反而让伤口安静下来。生命 +3。");
  } else if (state.currentCity === "old_clock") {
    state.mind = Math.max(0, state.mind - 1);
    log("旧钟城的整点震动穿过骨头。精神 -1。");
  }
}

function gainBoxXp(id, amount, shouldLog = true) {
  const box = state.boxes[id];
  if (box.opened) return;
  box.xp += amount;
  while (box.xp >= 3) {
    box.xp -= 3;
    box.level += 1;
    if (shouldLog) log(`${BOX_NAMES[id]}封存更深，升至 Lv.${box.level}。`);
  }
}

function addClue(text, source, reliability, note = "") {
  if (hasClue(text)) return;
  state.clues.push({ text, source, reliability, note });
}

function hasClue(partial) {
  return state.clues.some((clue) => clue.text.includes(partial));
}

function keyClueCount() {
  return [
    "蓝色邮戳不是寄出邮戳",
    "“艾缇娅”不是本名",
    "17 号保管员",
    "真正收件者会知道信的暗语",
    "收件者不是战斗者"
  ].filter(hasClue).length;
}

function log(line) {
  state.log.push(line);
  if (state.log.length > 14) state.log.shift();
}

function canUseAction(id) {
  if (id === "ask_postmark") return state.silver >= 2 || state.reputation >= 1;
  if (id === "feed_crows") return state.food >= 1;
  if (id === "ring_bell") return state.boxes.wax.mark === "铃声印记" || state.mind < 12;
  if (id === "repair_letter") return state.reputation >= 2;
  return true;
}

function canMoveTo(id) {
  return id !== state.currentCity && Boolean(roadBetween(state.currentCity, id));
}

function roadBetween(a, b) {
  return roads.find((road) => (road[0] === a && road[1] === b) || (road[0] === b && road[1] === a));
}

function roadsFrom(id) {
  return roads.filter((road) => road[0] === id || road[1] === id);
}

function ending(title, body) {
  state.gameOver = true;
  $("endingTitle").textContent = title;
  $("endingBody").textContent = body;
  $("endingImage").src = ENDING_IMAGES[title] || ENDING_IMAGES["迟信"];
  $("endingOverlay").classList.remove("hidden");
  render();
}

function saveGame() {
  localStorage.setItem("latepostSave", JSON.stringify(state));
  log("存档已写入浏览器本地。");
  render();
}

function loadGame() {
  const raw = localStorage.getItem("latepostSave");
  if (!raw) {
    log("没有找到本地存档。");
    render();
    return;
  }
  state = JSON.parse(raw);
  $("endingOverlay").classList.add("hidden");
  render();
}

$("restartBtn").addEventListener("click", startRun);
$("endingRestartBtn").addEventListener("click", startRun);
$("saveBtn").addEventListener("click", saveGame);
$("loadBtn").addEventListener("click", loadGame);

startRun();
