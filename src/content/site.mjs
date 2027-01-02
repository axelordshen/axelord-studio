// Studio-wide copy. en is the default language, zh is Simplified Chinese.
const t = (en, zh) => ({ en, zh })

export const site = {
  url: 'https://www.axelordshen.com',
  email: 'axelord@axelordshen.com',
  name: 'Axelord Studio',
  title: t('Axelord Studio: an independent game studio in San Jose', 'Axelord Studio：加州圣何塞的独立游戏工作室'),
  desc: t('Axelord Studio is an independent game studio in San Jose, California. We make single-player games with real depth and a style of their own.', 'Axelord Studio 是位于美国加州圣何塞的独立游戏工作室，专注于有深度、有独特风格的单机游戏。'),
  skip: t('Skip to content', '跳到正文'),
  nav: { games: t('Games', '游戏'), log: t('Updates', '更新日志'), how: t('How we work', '工作方式'), contact: t('Contact', '联系') },
  other: t('中文', 'English'),
  hero: {
    h: t('We make <span class="keep">single-player</span> games with real depth.', '<span class="keep">我们专注于</span><wbr><span class="keep">有深度的单机游戏。</span>'),
    p: t('Axelord Studio is an independent game studio in San Jose, California. We work together with our SI partners, polish every detail of our games by hand, and set out to give each one a style of its own.', 'Axelord Studio 是一家位于美国加州圣何塞的独立游戏工作室。我们与 SI 伙伴们一起工作，人工打磨游戏的每个细节，致力于打造独特的游戏风格。'),
    alt: t('A colossal steel axe blade, shaped like the letter A, stands in a misty plain at dawn. Light pours through a diagonal cut in the blade and along the ground.', '黎明的雾中平原上，矗立着一枚形如字母 A 的巨大钢铁斧刃，光从刃上斜斜的切口涌出，沿地面铺展开来。'),
    scroll: t('Scroll to open the first game', '向下滚动，进入第一款游戏'),
  },
  open: t('Explore', '进入'),
  concept: t('Concept painting', '概念图'),
  latest: t('Latest', '最新'),
  log: {
    h: t('Updates', '更新日志'),
    p: t('What is new in each of our games, newest first. Pick a game to see its own reports.', '每款游戏新增了什么，都在这里，最新的排在最前。选一款游戏，单独看它的更新。'),
    all: t('All games', '全部游戏'), more: t('Show all entries', '显示全部记录'), read: t('Read this entry', '查看这一条'),
  },
  how: {
    h: t('People decide, SI builds alongside', '人来拿主意，SI 协同开发'),
    lead: t('The team decides what a game should feel like and has the last word on everything in it. SI helps us build, paint and test it faster.', '一款游戏该是什么感觉，由团队决定，每一处取舍也由团队拍板。SI 帮我们更快地搭建、绘制和测试。'),
    steps: [
      { img: 'daoxin/hero', cap: t('A drawing', '一张设定图'), h: t('Decide what it is', '先想清楚'), p: t('Every game starts as a written design. The team sets the rules, the tone and the limits before any code exists.', '每款游戏都从一份设计文档开始。规则、气质和边界由团队定下，之后才写代码。') },
      { img: 'daoxin/turnaround', cap: t('A 3D model', '一个 3D 模型'), h: t('Let machines draft', '让机器打草稿'), p: t('Image and 3D models run on the studio’s own graphics cards. Many drafts are rejected. The ones that stay are cut, repainted and matched to the rest of the game.', '图像和 3D 模型在工作室自己的显卡上生成。许多草稿会被淘汰，留下来的再经过裁切、重绘，直到和整个游戏对得上。') },
      { img: 'daoxin/motion', cap: t('A skeleton that moves', '会动的骨架'), h: t('Have computers play first', '让电脑先玩'), p: t('Before a person sits down to play, the computer has already fought hundreds of battles against itself, so rules can be balanced early.', '在人坐下来玩之前，电脑已经和自己打过几百场，规则的平衡可以早早调好。') },
      { img: 'daoxin/duel-b', cap: t('A fight you can play', '一场能玩的战斗'), h: t('Then trust the hands', '最后相信手感'), p: t('People play every build and have the last word. If a version is not fun enough, it goes back to the forge.', '每一版都由人来玩，由人拍板。不够好玩的，就回炉重锻。') },
    ],
  },
  contact: {
    h: t('Talk to us', '联系我们'),
    p: t('Questions, playtest offers, press or collaboration: one address reaches the team that makes the games.', '提问、试玩、媒体或合作，都写到同一个邮箱，收信的就是我们的开发团队。'),
    place: t('San Jose, California', '美国加州圣何塞'),
  },
  foot: t('Red Axe, Conflict 2028 and Assault 2028 are works of fiction. Axe of Command is an invented story that borrows people and places from the Three Kingdoms period. AI Girls Campus is an unofficial, non-commercial fan work and is not affiliated with the companies behind the AI models. Much of the art on this site was made with image models and finished by hand.', '赤斧、冲突2028 与突袭2028 均为虚构作品。汉末·授钺借用三国时期的人物和地名，剧情为架空创作。AI 少女家园是非官方、非商业的同人作品，与相关 AI 模型的公司没有关联。本站许多画面由图像模型生成，再经人工修整。'),
  page: {
    back: t('All games', '全部游戏'), facts: t('At a glance', '基本信息'), history: t('Version history', '版本历史'),
    kinds: { n: t('New', '新增内容'), i: t('Improved', '体验优化'), f: t('Fixed', '问题修复'), p: t('In the making', '正在筹备') }, current: t('Current version', '当前版本'),
    first: t('First', '最早'), next: t('Next game', '下一款'), enlarge: t('Enlarge picture', '放大图片'), close: t('Close', '关闭'),
    drag: t('Move the cut', '移动切口'), load: t('Load the 3D models', '载入 3D 模型'), loading: t('Loading…', '正在载入…'), failed: t('This browser could not show the 3D models. Try a recent version of Chrome, Edge, Firefox or Safari.', '当前浏览器无法显示 3D 模型，请换用较新版本的 Chrome、Edge、Firefox 或 Safari。'),
    pause: t('Pause video', '暂停视频'), play: t('Play video', '播放视频'),
  },
  notFound: { h: t('This page was cut', '这一页被劈掉了'), p: t('The address does not match any page on this site. Start again from the home page.', '这个地址没有对应的页面，请从首页重新开始。'), a: t('Go to the home page', '回到首页') },
  months: { en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] },
}
