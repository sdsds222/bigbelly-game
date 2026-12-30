import {names} from './foods'
import {levels,venues,beverages} from './rules'

export let english=false
try {english=localStorage.getItem('belly-language')==='en'} catch {}
export function tr(zh:string,en:string){return english?en:zh}
const words:Record<string,string>={
 '健康提示':'A healthy reminder','游戏中的进食挑战纯属虚构，请勿模仿。':'The eating challenges are fictional. Please do not imitate them.',
 '现实中请细嚼慢咽，适量进食。':'Eat slowly and in moderation in real life.',
 '点击任意位置跳过':'Tap anywhere to skip','挑战留在游戏里。':'Keep the challenge in the game.',
 '现实中请均衡饮食，适量进食，照顾好自己。':'Eat a balanced diet, enjoy sensible portions and take care.',
 '本游戏仅为Demo，尚未完工，感谢游玩':'This demo is still in development. Thanks for playing!',
 '★　万卡挑战　★':'★　10,000 kcal Challenge　★',
 '大胃袋模拟器':'Big Belly Simulator','闯关模式':'Campaign','无尽模式':'Endless','继续本局':'Resume','关于':'About','实验':'Lab',
 '关于游戏':'About the Game','作者 · sdsds222':'By sdsds222','清除浏览器存档':'Delete save','返回':'Back','取消':'Cancel','确认清除':'Delete save','清除游戏存档？':'Delete this save?',
 '选择关卡':'Select a stage','秒':'s','胃容量':'Stomach','食道负荷':'Load','开吃':'Eat','怎么吃？':'How to play',
 '知道了':'Got it','重新开始':'Restart','主菜单':'Menu','再来一局':'Play again','同一桌重玩':'Retry','本关摄入 +':'This stage +',
 '↔ 左右滑动旋转 · 轻点换动作':'↔ Drag to turn · Tap to pose','每口得分按显示的千卡数分色。':'Calories per bite   ','20 以上':'20+',
 '咬一口招牌汉堡':'Bite the burger','局内状态和操作':'Round controls','全局控制':'Game controls','返回主菜单':'Main menu','音效':'Sound','玩法说明':'Help','角色独白':'Thoughts','热量':'Calories','咀嚼':'Chewing',
 '左右拖动或按方向键旋转小人，点击或按回车换动作':'Drag or use arrows to turn. Tap or press Enter to pose.'
}
const paragraphs=[
  'Pick up a dish, then tap where you want to bite. Hold to keep eating. Right-drag or swipe to rotate. Tap empty space to put it down. Scroll or pinch to zoom in and out.',
 'Campaign · Reach the calorie goal before time or stomach space runs out. Look for hidden fillings. Only swallowed bites count. Drink when the load bar fills, then tap Finish once you reach the goal.',
 'Endless · Eat before plates leave the belt. Keep hunger above zero. Watermelon and pudding reduce load. Cola clears it.',
 'This will erase campaign progress, calories and the endless record for this game in this browser. Your current round will end. This cannot be undone.',
 'The clock starts when you start or pick a plate. Stomach capacity is 180. Only swallowed bites count. Help and Menu pause the game. Tap Finish after reaching the goal or keep eating until time or space runs out.',
 'Endless has no stomach or time limit. Eat before each plate exits. Hunger and belt speed increase over time. Each batch has one bonus. Melon and pudding reduce load. Cola clears it. At full load you can also wait two seconds.',
  'Tap a plate, then tap to bite. Hold to keep eating. Right-drag or swipe to rotate. Tap outside to put it down. Scroll or pinch to zoom in and out. Follow the filling, not just the sauce.',
 'The ring tracks chewing in orange and swallowing in blue. The fill shows load. Switching plates does not skip chewing.',
 'Calories per bite   ',
 'Steak takes longer to chew. Bread is dry. Melon goes down easily. Hard foods resist bites. Bones give no points.',
 'Slow down to reduce load. When full, drink water or the special. Unlimited water takes 24 space per sip. The number on the right shows sips left. '
]
const nodes:[Text,string,string][]=[]
const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT)
let node:Node|null
while((node=walker.nextNode())){
 const zh=node.textContent!
 const en=words[zh.trim()]
 if(en)nodes.push([node as Text,zh,zh.replace(zh.trim(),en)])
}
document.querySelectorAll('#about p,#confirmErase p,#guide p').forEach((el,i)=>{
 const text=el.firstChild as Text
 nodes.push([text,text.data,paragraphs[i]])
})
const attrs:[Element,string,string,string][]=[]
for(const attr of ['aria-label','title']) document.querySelectorAll('['+attr+']').forEach(el=>{
 const zh=el.getAttribute(attr)!
 if(words[zh])attrs.push([el,attr,zh,words[zh]])
})
export function applyLocale(en:boolean){
 english=en
 document.documentElement.lang=en?'en':'zh-CN'
 document.title=tr('大胃袋模拟器 · Big Belly Simulator','Big Belly Simulator')
 for(const [node,zh,eng] of nodes)node.data=tr(zh,eng)
 for(const [el,attr,zh,eng] of attrs)el.setAttribute(attr,tr(zh,eng))
 document.querySelectorAll<HTMLElement>('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===(en?'en':'zh'))))
}
const foods='Berry cake|Steak|Cheeseburger|Watermelon|Fried chicken|Water|Cola|Chocolate donut|Chicken cutlet|Brownie|Pork bun|Dongpo pork|Sesame ball|Sausage pizza|Lasagna|Tiramisu|Chorizo taco|Burrito|Grilled corn|Salmon nigiri|Maki|Onigiri|Pistachio cannoli|Churros|Matcha mochi|Pork cutlet|Flan|Berry waffle|Candied hawthorn|Bruschetta|Nachos|Dorayaki|Berry roll|Crispy pork|Peking duck|Char siu|Rice rolls|Egg tart|Duck wrap|Cucumber|Pork hock|Roujiamo|Shrimp taco|Beef quesadilla|Tamagoyaki|Shrimp tempura|Eel rice|Roast suckling pig|Cyclops pudding|Black donut burger|Butter chicken|Garlic naan|Samosa|Chicken biryani|Paneer tikka|Chicken kathi roll|Paneer paratha|Braised pork meatball|Lamb keema dosa'.split('|')
const stages='Endless|Classic combo|Thick cuts|Double burger|Braised feast|Crispy pork|Peking duck|Chicken kathi rolls|Layered paratha|Masala dosa|Taco corner|Choco night|Folded feast|Fried feast|Matcha time|Final feast'.split('|')
const restaurants=['Conveyor','Diner','Tea house','Indian kitchen','Taqueria','Sushi bar']
const drinks=['Cola','Cola','Milk tea','Mango lassi','Horchata','Matcha']
export const foodName=(i:number)=>tr(names[i],foods[i])
export const stageName=(i:number)=>tr(levels[i].name,stages[i])
export const venueName=(i:number)=>tr(venues[i],restaurants[i])
export const drinkName=(i:number)=>tr(beverages[i].name,drinks[i])
const ingredient:Record<string,string>={
 薄饼:'Flatbread',烤鸡肉:'Grilled chicken',千层饼皮:'Paratha',红烧汁:'Braising sauce',青菜:'Greens',荸荠:'Water chestnut',米豆饼:'Dosa',羊肉馅:'Minced lamb',羊脂:'Lamb fat',黄油咖喱:'Curry',腰果酱:'Cashew paste',香料土豆:'Potato',印度奶酪:'Paneer',香料长米:'Rice',烤馕:'Naan',蒜粒:'Garlic',青豆:'Peas',薄荷:'Mint',酥油:'Ghee',红椒:'Pepper',烤猪皮:'Crackling',黑豆:'Black bean',黑麦面包:'Rye bread',葡萄果冻:'Grape jelly',黑巧克力:'Dark chocolate',香菜:'Cilantro',虾仁:'Shrimp',鸡蛋:'Egg',鳗鱼:'Eel',炸衣:'Batter',软饼:'Tortilla',紫甘蓝:'Cabbage',番茄莎莎:'Salsa',烤饼:'Tortilla',炖牛肉:'Beef',虾尾:'Tail',蒲烧汁:'Glaze',蛋糕胚:'Cake',奶油:'Cream',巧克力:'Chocolate',草莓:'Berry',绿叶菜:'Greens',面包:'Bread',牛肉:'Beef',芝士:'Cheese',生菜:'Lettuce',番茄:'Tomato',瘦肉:'Lean meat',油脂:'Fat',焦边:'Crust',西瓜瓤:'Melon',白瓤:'Pith',瓜皮:'Rind',脆皮:'Crust',辣酱:'Hot sauce',芝麻:'Sesame',酥皮:'Pastry',米饭:'Rice',海苔:'Nori',三文鱼:'Salmon',面皮:'Dough',卤肉:'Pork',饼皮:'Crust',豆沙:'Red bean',熔岩芝士:'Cheddar',咸蛋黄:'Yolk',榛果酱:'Praline',马斯卡彭:'Mascarpone',三文鱼蛋黄酱:'Salmon mayo',牛油果酱:'Avocado',黄油:'Butter',酥面团:'Dough',糯米皮:'Mochi',布丁:'Flan',焦糖:'Caramel',巧克力酱:'Fudge',糖壳:'Candy',莎莎酱:'Salsa',山楂:'Hawthorn',黑芝麻酱:'Sesame paste',开心果酱:'Pistachio',烟熏辣肠:'Chorizo',明太子蛋黄酱:'Roe mayo',鸭皮:'Duck skin',蜜汁:'Glaze',肠粉皮:'Rice sheet',蛋挞馅:'Custard',鸭肉:'Duck',甜面酱:'Bean sauce',肘子皮:'Rind',牛脂:'Tallow',牛肉饼:'Patty',鸡肉:'Chicken',糖粒:'Sprinkles',甜甜圈:'Donut',布朗尼:'Brownie',肉馅:'Pork',肥肉:'Fat',肉皮:'Rind',饼底:'Crust',番茄酱:'Tomato sauce',香肠:'Sausage',可可粉:'Cocoa',玉米脆壳:'Corn shell',玉米粒:'Corn',玉米芯:'Cob',鱼脂:'Fish fat',黄瓜:'Cucumber',玉子烧:'Egg',抹茶粉:'Matcha',抹茶皮:'Mochi',猪肉:'Pork',华夫饼:'Waffle',玉米片:'Chip',鸭腿肉:'Duck leg',鸭油:'Duck fat',叉烧:'Char siu',豉油:'Soy sauce',葱花:'Scallion',荷叶饼:'Wrap',葱丝:'Scallion',葱白:'Leek',黄瓜皮:'Peel',白吉馍:'Flatbread',腊汁肉:'Pork',肉汁:'Gravy',青椒:'Pepper'
}
export const ingredientName=(name:string)=>english?ingredient[name]??name:name
