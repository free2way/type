import extended from './ielts.txt?raw'
export type Word = { en: string; ipa: string; pos: string; cn: string; example: string }
function parse(data: string): Word[] {
  return data
    .trim()
    .split('\n')
    .map((line) => {
      const [en, ipa, pos, cn, example] = line.split('|')
      return { en, ipa, pos, cn, example }
    })
}
const ielts = parse(`
explore|ɪkˈsplɔːr|v.|探索，探究|Let's explore the world together.
abundant|əˈbʌndənt|adj.|丰富的，充足的|The region has abundant natural resources.
achieve|əˈtʃiːv|v.|实现，达到|Small steps help us achieve our goals.
benefit|ˈbenɪfɪt|n.|益处，好处|The main benefit is cleaner air.
challenge|ˈtʃælɪndʒ|n.|挑战|Water scarcity is a global challenge.
diverse|daɪˈvɜːrs|adj.|多样的，不同的|The city is home to diverse cultures.
efficient|ɪˈfɪʃənt|adj.|高效的|Trains are an efficient way to travel.
factor|ˈfæktər|n.|因素，要素|Cost is a key factor in the decision.
global|ˈɡloʊbəl|adj.|全球的|The report examines global trends.
habitat|ˈhæbɪtæt|n.|栖息地|This forest is a natural habitat for owls.
impact|ˈɪmpækt|n.|影响，冲击|Tourism has a lasting impact on the coast.
justify|ˈdʒʌstɪfaɪ|v.|证明合理|Can the results justify the cost?
knowledge|ˈnɑːlɪdʒ|n.|知识，学识|Travel expands our knowledge of the world.
limit|ˈlɪmɪt|v.|限制|We should limit our use of plastic.
maintain|meɪnˈteɪn|v.|维持，保养|Trees help maintain a stable climate.
natural|ˈnætʃərəl|adj.|自然的，天然的|Sunlight is a natural source of energy.
obtain|əbˈteɪn|v.|获得，取得|Students can obtain a pass online.
predict|prɪˈdɪkt|v.|预测|Models help us predict the weather.
quality|ˈkwɑːləti|n.|质量，品质|Air quality has improved this year.
reliable|rɪˈlaɪəbəl|adj.|可靠的|We need a reliable source of data.
academic|ˌækəˈdemɪk|adj.|学术的|She won an award for academic writing.
analyze|ˈænəlaɪz|v.|分析|We analyze samples in the lab.
assess|əˈses|v.|评估|Teachers assess progress every month.
assume|əˈsuːm|v.|假设，认为|We cannot assume that all birds fly.
concept|ˈkɑːnsept|n.|概念，观念|The diagram explains a complex concept.
conclude|kənˈkluːd|v.|得出结论|What can we conclude from this study?
conduct|kənˈdʌkt|v.|开展，进行|We plan to conduct a survey.
consistent|kənˈsɪstənt|adj.|一致的，稳定的|The two tests gave consistent results.
data|ˈdeɪtə|n.|数据，资料|The team collected data for a year.
define|dɪˈfaɪn|v.|定义，界定|First we must define the problem.
demonstrate|ˈdemənstreɪt|v.|展示，证明|The findings demonstrate a clear link.
evidence|ˈevɪdəns|n.|证据，依据|There is little evidence for this claim.
experiment|ɪkˈsperəmənt|n.|实验|The class repeated the experiment.
hypothesis|haɪˈpɑːθəsɪs|n.|假设，假说|The results support our hypothesis.
indicate|ˈɪndɪkeɪt|v.|表明，指示|Dark clouds may indicate rain.
interpret|ɪnˈtɜːrprət|v.|解释，理解|How do you interpret these figures?
method|ˈmeθəd|n.|方法|This method saves time and energy.
precise|prɪˈsaɪs|adj.|精确的|The task requires precise measurements.
research|ˈriːsɜːrtʃ|n.|研究|Her research focuses on sleep.
theory|ˈθiːəri|n.|理论|New evidence supports the theory.
agriculture|ˈæɡrɪkʌltʃər|n.|农业|Water is vital for agriculture.
atmosphere|ˈætməsfɪr|n.|大气，气氛|The atmosphere protects life on Earth.
biodiversity|ˌbaɪoʊdaɪˈvɜːrsəti|n.|生物多样性|Forests are rich in biodiversity.
carbon|ˈkɑːrbən|n.|碳|Trees store carbon in their trunks.
climate|ˈklaɪmət|n.|气候|The island has a mild climate.
conserve|kənˈsɜːrv|v.|保护，节约|These measures help conserve water.
consume|kənˈsuːm|v.|消耗，消费|Modern lamps consume less energy.
decline|dɪˈklaɪn|n.|下降，衰退|We observed a decline in fish numbers.
drought|draʊt|n.|干旱|The drought lasted three months.
ecology|iˈkɑːlədʒi|n.|生态学|She studies the ecology of coral reefs.
emission|ɪˈmɪʃən|n.|排放，排放物|The filter reduces the emission of dust.
energy|ˈenərdʒi|n.|能源，能量|Waves can provide clean energy.
environment|ɪnˈvaɪrənmənt|n.|环境|We all share the same environment.
erosion|ɪˈroʊʒən|n.|侵蚀，流失|Roots help prevent soil erosion.
extinct|ɪkˈstɪŋkt|adj.|灭绝的|Many species have become extinct.
pollution|pəˈluːʃən|n.|污染|Cycling helps reduce air pollution.
recycle|ˌriːˈsaɪkəl|v.|回收利用|We recycle glass and paper.
renewable|rɪˈnuːəbəl|adj.|可再生的|Wind is a renewable resource.
species|ˈspiːʃiːz|n.|物种|The lake supports many species of fish.
sustainable|səˈsteɪnəbəl|adj.|可持续的|The city promotes sustainable transport.
access|ˈækses|n.|使用机会，通道|All children need access to education.
adapt|əˈdæpt|v.|适应，改编|People adapt quickly to new routines.
afford|əˈfɔːrd|v.|负担得起|Many families cannot afford a car.
approach|əˈproʊtʃ|n.|方法，途径|We need a fresh approach to learning.
attitude|ˈætɪtuːd|n.|态度，看法|His positive attitude inspired the team.
community|kəˈmjuːnəti|n.|社区，群体|The garden brings the community together.
compete|kəmˈpiːt|v.|竞争|Small firms compete for customers.
complex|kəmˈpleks|adj.|复杂的|Traffic is a complex problem.
contribute|kənˈtrɪbjuːt|v.|贡献，促成|Volunteers contribute time and skills.
culture|ˈkʌltʃər|n.|文化|Food is part of our culture.
demand|dɪˈmænd|n.|需求|The demand for housing is rising.
economy|ɪˈkɑːnəmi|n.|经济|Tourism supports the local economy.
education|ˌedʒəˈkeɪʃən|n.|教育|Music plays a role in early education.
employment|ɪmˈplɔɪmənt|n.|就业，工作|The new port created employment.
equality|iˈkwɑːləti|n.|平等|The policy aims to promote equality.
finance|ˈfaɪnæns|n.|金融，财政|He works in international finance.
income|ˈɪnkʌm|n.|收入|Farming is their main source of income.
population|ˌpɑːpjəˈleɪʃən|n.|人口|The urban population continues to grow.
society|səˈsaɪəti|n.|社会|Trust is essential in any society.
urban|ˈɜːrbən|adj.|城市的|Parks improve urban life.
accurate|ˈækjərət|adj.|准确的|The map is remarkably accurate.
alternative|ɔːlˈtɜːrnətɪv|n.|替代选择|Rail is an alternative to flying.
available|əˈveɪləbəl|adj.|可获得的，可用的|Free classes are available online.
capacity|kəˈpæsəti|n.|容量，能力|The hall has a capacity of 500.
crucial|ˈkruːʃəl|adj.|至关重要的|Sleep is crucial for memory.
device|dɪˈvaɪs|n.|装置，设备|The device measures wind speed.
digital|ˈdɪdʒɪtəl|adj.|数字的|The library offers digital books.
enhance|ɪnˈhæns|v.|增强，提高|Practice can enhance performance.
expand|ɪkˈspænd|v.|扩大，扩展|The school plans to expand its library.
function|ˈfʌŋkʃən|n.|功能，作用|Each part has a different function.
generate|ˈdʒenəreɪt|v.|产生，生成|Solar panels generate electricity.
innovation|ˌɪnəˈveɪʃən|n.|创新|Competition encourages innovation.
invest|ɪnˈvest|v.|投资，投入|We invest in cleaner technology.
major|ˈmeɪdʒər|adj.|主要的，重大的|The plan has one major advantage.
potential|pəˈtenʃəl|n.|潜力，可能性|The idea has great potential.
process|ˈprɑːses|n.|过程，流程|Learning is a gradual process.
require|rɪˈkwaɪər|v.|需要，要求|Some jobs require special training.
significant|sɪɡˈnɪfɪkənt|adj.|显著的，重要的|There was a significant improvement.
technology|tekˈnɑːlədʒi|n.|技术，科技|New technology changes how we work.
trend|trend|n.|趋势，倾向|The chart shows an upward trend.
`)
const travel = parse(`
journey|ˈdʒɜːrni|n.|旅行，行程|The journey begins at sunrise.
adventure|ədˈventʃər|n.|冒险，奇遇|Every flight is a new adventure.
airport|ˈerpɔːrt|n.|机场|We arrived at the airport early.
baggage|ˈbæɡɪdʒ|n.|行李|Where can I collect my baggage?
board|bɔːrd|v.|登机，上船|We board the plane at noon.
cabin|ˈkæbɪn|n.|客舱，小屋|The cabin lights went out.
coast|koʊst|n.|海岸|We flew along the coast.
departure|dɪˈpɑːrtʃər|n.|出发，离开|Check the departure time online.
destination|ˌdestɪˈneɪʃən|n.|目的地|Our final destination is Rome.
flight|flaɪt|n.|航班，飞行|The flight takes two hours.
guide|ɡaɪd|n.|导游，指南|Our guide speaks three languages.
island|ˈaɪlənd|n.|岛屿|We sailed to a small island.
luggage|ˈlʌɡɪdʒ|n.|行李|I left my luggage at the hotel.
mountain|ˈmaʊntən|n.|山，高山|Snow covered the mountain.
passport|ˈpæspɔːrt|n.|护照|Please show your passport.
pilot|ˈpaɪlət|n.|飞行员|The pilot landed safely.
reservation|ˌrezərˈveɪʃən|n.|预订|I have a reservation for two.
route|ruːt|n.|路线，航线|We took a scenic route.
ticket|ˈtɪkɪt|n.|票，机票|Keep your ticket with you.
voyage|ˈvɔɪɪdʒ|n.|航行，航海|The voyage lasted six weeks.
`)
const daily = parse(`
morning|ˈmɔːrnɪŋ|n.|早晨，上午|I read every morning.
alarm|əˈlɑːrm|n.|闹钟，警报|My alarm rings at seven.
breakfast|ˈbrekfəst|n.|早餐|Let's have breakfast outside.
coffee|ˈkɔːfi|n.|咖啡|Would you like some coffee?
commute|kəˈmjuːt|v.|通勤|I commute by train.
dinner|ˈdɪnər|n.|晚餐|We cook dinner together.
exercise|ˈeksərsaɪz|n.|锻炼，练习|I get plenty of exercise.
friend|frend|n.|朋友|My friend lives nearby.
garden|ˈɡɑːrdən|n.|花园|We grow beans in the garden.
habit|ˈhæbɪt|n.|习惯|Reading is a good habit.
invite|ɪnˈvaɪt|v.|邀请|Let's invite Tom to dinner.
kitchen|ˈkɪtʃən|n.|厨房|The kitchen smells wonderful.
lunch|lʌntʃ|n.|午餐|We meet for lunch on Fridays.
market|ˈmɑːrkɪt|n.|市场|The market opens at eight.
neighbor|ˈneɪbər|n.|邻居|Our neighbor has a cat.
office|ˈɔːfɪs|n.|办公室|I walk to the office.
practice|ˈpræktɪs|n.|练习|It takes practice to type well.
relax|rɪˈlæks|v.|放松|Music helps me relax.
schedule|ˈskedʒuːl|n.|日程|Check your schedule first.
weekend|ˈwiːkend|n.|周末|We often hike on the weekend.
`)
export const books = [
  { name: '雅思词汇', words: ielts.concat(parse(extended)) },
  { name: '旅行英语', words: travel },
  { name: '日常英语', words: daily },
]
export const allWords = books.flatMap((b) => b.words)
