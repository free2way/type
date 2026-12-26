// Short, concrete words first. Each band uses a separate spelling and meaning list.
const bands = [
  `day 日子
eye 眼睛
job 工作
run 跑
book 书
moon 月亮
star 星星
sky 天空
sun 太阳
rain 雨
snow 雪
milk 牛奶
food 食物
fish 鱼
bird 鸟
dog 狗
cat 猫
bus 公共汽车
car 小汽车
bike 自行车
room 房间
door 门
park 公园
hand 手
head 头
ear 耳朵
red 红色
life 生活
new 新的
old 旧的
play 玩
read 阅读
help 帮助
home 家
tree 树
farm 农场
boat 小船
lake 湖
sea 海
wind 风`,
  `think 思考
people 人们
first 第一
child 儿童
world 世界
school 学校
three 三
never 从不
family 家庭
great 很棒的
group 小组
begin 开始
where 哪里
every 每个
start 开始
place 地方
again 再次
right 正确的
small 小的
number 数字
always 总是
night 夜晚
today 今天
bring 带来
before 以前
water 水
write 写
mother 母亲
money 钱
story 故事
young 年轻的
study 学习
black 黑色
house 房屋
friend 朋友
learn 学习
watch 观看
speak 说话
music 音乐
build 建造`,
  `system 系统
million 百万
power 力量
within 在…之内
process 过程
nation 国家
local 当地的
effect 影响
major 主要的
support 支持
event 事件
project 项目
figure 数字
product 产品
subject 主题
author 作者
focus 专注
reduce 减少
concern 关切
decade 十年
scene 场景
central 中心的
occur 发生
quality 质量
argue 争论
amount 数量
growth 增长
benefit 益处
design 设计
network 网络
expert 专家
theory 理论
apply 申请
measure 测量
reflect 反映
pattern 模式
budget 预算
access 使用权
concept 概念
observe 观察`,
  `evidence 证据
material 材料
security 安全
represent 代表
movement 运动
approach 方法
pressure 压力
determine 决定
indicate 表明
character 性格
physical 身体的
analysis 分析
professor 教授
authority 权威
statement 声明
specific 具体的
challenge 挑战
generation 一代人
collection 收藏
audience 观众
majority 大多数
customer 顾客
attitude 态度
therefore 因此
announce 宣布
distance 距离
tradition 传统
potential 潜力
strength 力量
contribute 贡献
protection 保护
technique 技巧
equipment 设备
function 功能
academic 学术的
exchange 交换
literature 文学
scientific 科学的
importance 重要性
conclusion 结论`,
].map((raw) => raw.split('\n').map((line) => line.toUpperCase().split(' ')))
export const meanings = new Map<string, string>(bands.flat().map(([en, cn]) => [en, cn]))
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
export const lessons = [
  {
    flight: '珊瑚海港',
    farm: '新芽草地',
    skill: '基准排字母',
    letters: 9,
    words: 0,
    seconds: 45,
    life: 5200,
  },
  {
    flight: '河谷铁路',
    farm: '苹果乐园',
    skill: '全部 26 个字母',
    letters: 26,
    words: 0,
    seconds: 65,
    life: 4500,
  },
  {
    flight: '赤岩峡谷',
    farm: '风车山丘',
    skill: '字母 + 初中词 · 3–4 字母',
    letters: 7,
    words: 7,
    seconds: 65,
    life: 4300,
  },
  {
    flight: '霓虹都市',
    farm: '星光农场',
    skill: '字母 + 初中词 · 5–6 字母',
    letters: 6,
    words: 9,
    seconds: 70,
    life: 4100,
  },
  {
    flight: '冰川哨站',
    farm: '雪松小镇',
    skill: '字母 + 高中词 · 5–7 字母',
    letters: 5,
    words: 10,
    seconds: 75,
    life: 3900,
  },
  {
    flight: '熔岩要塞',
    farm: '极光城堡',
    skill: '字母 + 高中词 · 8–10 字母',
    letters: 4,
    words: 12,
    seconds: 85,
    life: 3600,
  },
].map((v, i) => ({
  ...v,
  goal: v.letters + v.words,
  pool: bands[i - 2]?.map(([w]) => w) ?? [],
  count: i === 0 ? 1 : 2,
}))

export function shuffled<T>(source: T[]) {
  const out = [...source]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
export function deck(level: number) {
  const stage = lessons[level]
  const letters = level === 0 ? ['F', 'J', ...shuffled([...'DKSLAGH'])] : shuffled([...alphabet])
  const words = shuffled(stage.pool)
  // Spread single keys throughout the round. The final mixed target is always a word.
  return Array.from({ length: stage.goal }, (_, i) => {
    const step = stage.words / stage.goal
    return Math.floor((i + 1) * step) > Math.floor(i * step) ? words.shift()! : letters.shift()!
  })
}
