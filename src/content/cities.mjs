// The six city maps of Conflict 2028. x and y are metres on a map of 16384 by 12288, taken from the game's own site lists.
// A pin with a number opens the picture assets/img/conflict-2028/city-<id>-<n>.webp. `left` puts the label on the left.
const t = (en, zh) => ({ en, zh })
const city = (id, en, zh, text, pins) => ({ id, name: t(en, zh), text, pins: pins.map(([x, y, a, b, n, left]) => ({ x: x / 163.84, y: y / 122.88, name: t(a, b), shot: n && `${id}-${n}`, left })) })

export const cities = [
  city('london', 'London', '伦敦', t('The Thames cuts the city in two, and the streets bend the way real London streets do. Whoever holds the bridges sets the pace.', '泰晤士河把城市分成两半，街道像真正的伦敦那样弯弯曲曲。谁守住桥，谁就掌握节奏。'), [
    [8161, 5853, 'Tower Bridge', '塔桥', 1], [6757, 5106, 'St Paul’s Cathedral', '圣保罗大教堂', 2], [4589, 6689, 'Big Ben', '大本钟', 3],
    [12026, 5966, 'Canary Wharf', '金丝雀码头', 0, true], [13728, 5930, 'The O2', 'O2 体育馆'], [3347, 8595, 'Battersea Power Station', '巴特西发电站']]),
  city('ny', 'New York', '纽约', t('Manhattan is long, narrow and surrounded by water. The grid turns every avenue into a canyon, and tall roofs see far.', '曼哈顿又窄又长，四面是水。方格街像峡谷，站在高楼上才看得远。'), [
    [5153, 7858, 'Brooklyn Bridge', '布鲁克林大桥', 1], [9817, 6487, 'Empire State Building', '帝国大厦', 2], [1469, 5208, 'Statue of Liberty', '自由女神像', 3],
    [10454, 5752, 'Times Square', '时代广场'], [5081, 6251, 'One World Trade Center', '世贸中心一号楼'], [10674, 7321, 'United Nations', '联合国总部']]),
  city('la', 'Los Angeles', '洛杉矶', t('Freeways and wide boulevards suit fast vehicles, and the dry concrete riverbed is a road too.', '高速公路和宽阔的大道适合快车突进，干涸的混凝土河床也是一条路。'), [
    [12161, 10262, 'City Hall', '市政厅', 1], [12633, 8270, 'The ballpark', '棒球场', 2], [6780, 2994, 'Griffith Observatory', '格里菲斯天文台', 3],
    [3772, 4854, 'Hollywood Boulevard', '好莱坞大道'], [6811, 9291, 'Koreatown', '韩国城']]),
  city('berlin', 'Berlin', '柏林', t('One straight avenue crosses the great park in the middle. Courtyard blocks have to be cleared one by one.', '一条笔直的大道穿过市中心的大公园。围合的院子一层套一层，只能一块一块清。'), [
    [10418, 5887, 'Brandenburg Gate', '勃兰登堡门', 1], [11612, 5528, 'Berlin Cathedral', '柏林大教堂', 2], [11164, 9852, 'Tempelhof', '滕珀尔霍夫机场', 3],
    [8530, 6095, 'Victory Column', '胜利纪念柱', 0, true], [1005, 6153, 'Olympic Stadium', '奥林匹克体育场'], [14981, 7491, 'Oberbaum Bridge', '奥伯鲍姆桥', 0, true], [4865, 5449, 'Charlottenburg Palace', '夏洛滕堡宫']]),
  city('moscow', 'Moscow', '莫斯科', t('Rings within rings, with broad avenues running out from the centre. Snow lies on the roofs and the river is half frozen.', '环路套着环路，大道从市中心向外放射。屋顶积着雪，河面半冻。'), [
    [11125, 4900, 'Red Square', '红场', 1], [6788, 9029, 'Luzhniki Stadium', '卢日尼基体育场', 2], [5856, 5269, 'Moscow City', '莫斯科城', 3],
    [5393, 10474, 'Moscow State University', '莫斯科大学'], [9905, 5752, 'Cathedral of Christ the Saviour', '基督救世主大教堂']]),
  city('shanghai', 'Shanghai', '上海', t('The Huangpu, 500 metres wide, bends through the city. Towers stand on one bank, and a maze of lane houses on the other.', '五百米宽的黄浦江在城中拐了一个大弯，一岸高楼成林，一岸里弄密得像迷宫。'), [
    [10610, 4176, 'Oriental Pearl Tower', '东方明珠', 1], [9420, 4751, 'The Bund', '外滩', 2, true], [10118, 10495, 'China Art Museum', '中华艺术宫', 3],
    [8275, 5458, 'People’s Square', '人民广场', 0, true], [5399, 5878, 'Jing’an Temple', '静安寺', 0, true], [4778, 10623, 'Shanghai Stadium', '上海体育场'], [11149, 8020, 'Nanpu Bridge', '南浦大桥']]),
]
