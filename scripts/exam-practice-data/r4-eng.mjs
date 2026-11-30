// 第四輪（2026-11）：英語文統測頂標與全版本（康軒、南一、翰林、何嘉仁、朗文／敦煌）教材對照擴充。
import { group } from './_h.mjs';

export default {
  'eng-u1': {
    topStandard: {
      curriculumCode: '英-E-A1、英-E-B1（108 課綱國小高年級第三學習階段英語文領綱：日常作息、時間表達與頻率副詞）',
      examScopeTag: '六年級上學期第一次段考／各縣市國小六年級英語學力檢測頂標核心',
      versions: [
        {
          pub: '康軒版 Wonder World',
          unitTopic: 'What Time Do You Get Up? 結合校園早晨作息表、社團練習時段與家庭分工情境對話',
          focus: '主詞為第三人稱單數（he、she、my brother、Amy）時，一般動詞字尾加 -s、-es、去 y 加 -ies 的拼字變化，以及 does 助動詞問答句動詞還原',
          checkTip: '遮住課本例句，測試自己能否把 I brush my teeth at 6:45 立即改寫成 My sister brushes her teeth at 6:45 且不漏掉 es'
        },
        {
          pub: '南一版 Follow Me',
          unitTopic: 'Daily Routines & Free Time Activities 聚焦放學後才藝課、週末休閒活動與一日時間軸規劃',
          focus: '時間的兩種英文讀法（順讀法 six forty-five 與逆讀法 a quarter to seven）以及時間介系詞 at、on、in 的精準搭配',
          checkTip: '看到鐘面超過 30 分（如 7:50）時，確認 to 後面是否接「下一個整點 eight」而非現在的小時 seven'
        },
        {
          pub: '翰林版 Dino / Here We Go',
          unitTopic: 'How Often Do You Exercise? 透過健康生活調查表與運動習慣訪問，串聯頻率副詞與次數表達',
          focus: '頻率副詞 always（100%）、usually（80%）、often（60%）、sometimes（40%）、never（0%）在句中的「be 後動前」鐵律位置',
          checkTip: '把 He is never late 與 He never goes to bed late 並列比較，確認 be 動詞與一般動詞前後順序完全正確'
        },
        {
          pub: '何嘉仁版 Super Fun / e-Star',
          unitTopic: 'A Day in Different Time Zones 融入跨國筆友時差與週間課表（schedule）掃讀任務',
          focus: '複合疑問句 What time does...、When does...、How often does... 的疑問詞辨析，以及肯定簡答句中頻率副詞移到助動詞／be 動詞前的進階考法',
          checkTip: '遇到 Yes, I always do. 或 Yes, she usually is. 時，切記簡答句結尾的 be 動詞或助動詞前才放頻率副詞，不可寫成 Yes, she is usually.'
        },
        {
          pub: '朗文 Longman ／ 敦煌 Caves 雙語版',
          unitTopic: 'Time Management & Healthy Habits 以雙語小學完整週記、長篇家庭作息短文與圖表推論為主軸',
          focus: '跨句時態一致性、have 轉為第三人稱單數 has 的不規則變化（have breakfast → has breakfast），以及負向詞 never 不與 don’t／doesn’t 雙重否定並用',
          checkTip: '檢查長篇閱讀題答句：問句出現 does 時，肯定詳答的動詞必須加回 -s／-es，否定句 doesn’t 後面則維持原形動詞'
        }
      ],
      comparisonTitle: '現在簡單式第三人稱單數變化與「be 後動前」頻率副詞核心對照表',
      comparisonHeaders: ['文法核心向度', '結構公式與拼字規則', '高頻標準例句（正確示範）', '段考與學力測驗最常設下的誘答陷阱'],
      comparisonRows: [
        [
          '一般動詞第三人稱單數（+s／+es／+ies）',
          '一般字尾直接 +s；字尾為 o、s、sh、ch、x 加 -es；「子音 + y」去 y 加 -ies；「母音 + y」直接 +s；have 不規則變 has',
          'Leo goes to school at 7:20, watches TV at 7:00 p.m., studies math at 8:00, and plays chess on Sundays.',
          '把 play（母音 a + y）誤改為 plaies，或把 have dinner 誤寫成 haves dinner；看到主詞是 My dad and I（複數）卻誤加 -s'
        ],
        [
          '助動詞 Do／Does 疑問句與否定句還原',
          'What time + do／does + 主詞 + 原形動詞（V）？否定句：主詞 + don’t／doesn’t + 原形動詞（V）',
          'What time does your mom get up? She doesn’t get up at six; she gets up at five thirty.',
          '助動詞 does 已經承擔第三人稱單數標記，後面動詞若再寫 gets、has、goes 就是「雙重標記」必扣分錯誤'
        ],
        [
          '頻率副詞位置口訣「be 後動前」',
          '主詞 + am／is／are + 頻率副詞；主詞 + 頻率副詞 + 一般動詞（三單仍須加 -s／-es）',
          'Mia is always on time for class. She usually walks to school and never eats fast food at night.',
          '誤受頻率副詞阻隔而忘記幫後面的三單動詞加 -s（誤寫 She usually walk），或把 never 與 doesn’t 同時放進同一句造成雙重否定'
        ],
        [
          'How often 頻率問句與次數片語',
          'How often + do／does + 主詞 + 原形動詞？答句可用頻率副詞，或 once／twice／three times + a day／week／month',
          'How often does Kevin clean his room? He cleans his room twice a week, on Wednesdays and Saturdays.',
          '把「兩次」誤寫成 two times a week（標準考題優先選 twice a week），或把 How often（問頻率）與 What time（問時刻）答非所問'
        ]
      ],
      infographicFlow: [
        '┌────────────────────────────────────────────────────────────────────────┐',
        '│ 【第一關：抓主詞與時間】圈出 every day / on Sundays 等習慣線索 ➔ 鎖定現在簡單式 │',
        '└───────────────────────────────────┬────────────────────────────────────┘',
        '                                    ▼',
        '┌────────────────────────────────────────────────────────────────────────┐',
        '│ 【第二關：判單複數與助動詞】主詞為 he/she/it/單數人名？                           │',
        '│  ├─ 肯定直述句 ➔ 動詞加 -s / -es / -ies（have 變 has）                    │',
        '│  └─ 疑問或否定句（有 does / doesn\'t）➔ 後方動詞一律強制還原成原形 V！          │',
        '└───────────────────────────────────┬────────────────────────────────────┘',
        '                                    ▼',
        '┌────────────────────────────────────────────────────────────────────────┐',
        '│ 【第三關：套「be 後動前」放頻率副詞】is/am/are 之後、一般動詞之前；簡答句放助動詞前 │',
        '└────────────────────────────────────────────────────────────────────────┘'
      ].join('\n'),
      topStandardStrategy: [
        '**第一招：主詞單複數「去修飾語」秒判法**：遇到長主詞如 One of my classmates、The boy next to Amy 或 Everyone in my family 時，先括號刪去介系詞片語，找出真正核心主詞（One、The boy、Everyone 皆視為第三人稱單數），動詞立刻對應加 -s／-es；反之若主詞為 Both Mia and Ben 或 My parents，實質為兩人以上複數，動詞維持原形、助動詞用 do。',
        '**第二招：助動詞「吸鐵石效應」防呆檢核**：把 does 與 doesn’t 想像成會把動詞字尾 -s 吸走的強力磁鐵——只要句子裡已經出現 does 或 doesn’t，後面的主要動詞（get、go、have、brush、study）百分之百退回原形；作答完重組題與改錯題時，用手指同時指著 does 與主要動詞做配對檢查，一秒揪出 does gets 這類失分陷阱。',
        '**第三招：頻率副詞「百分比數線 × be 後動前 × 簡答前移」三合一**：在試卷空白處畫出 always（100%）＞ usually（80%–90%）＞ often（60%–70%）＞ sometimes（30%–50%）＞ seldom／rarely（10%）＞ never（0%）數線；閱讀作息統計表時先數「一週七天做了幾天」再換算對應副詞（例如 7 天全做選 always、0 天選 never），若考簡答句則記住「簡答句尾留助動／be 動，頻率副詞退到它前面」（如 Yes, he always does. / Yes, she always is.）。',
        '**第四招：鐘面時間「30 分鐘分水嶺」雙向驗算**：英文逆讀時間以 30 分為界——1 到 30 分用「分鐘 + past + 當前小時」（如 8:15 = a quarter past eight，8:30 = half past eight）；31 到 59 分用「（60 − 分鐘）+ to + 下一個小時」（如 8:45 = a quarter to nine，8:50 = ten to nine）。選完答案後務必把「下一個小時減去差幾分」反算回數字鐘面，確保沒有少算一小時。'
      ]
    },
    gaps: [
      {
        title: '現在簡單式三單動詞拼字規則與「助動詞還原」完整防錯指南',
        body: '描述每天重複發生的日常作息（daily routines，如 get up 起床、brush one’s teeth 刷牙、wash one’s face 洗臉、have breakfast 吃早餐、go to school 上學、take a shower 洗澡、do homework 寫作業、go to bed 上床睡覺）時，英文一律使用**現在簡單式**。當主詞是 I、you、we、they 或複數名詞（如 my sisters）時，動詞維持原形；但當主詞是**第三人稱單數**（he、she、it、單數人名 Ethan、稱謂 my brother、不可數或單數概念 everyone）時，肯定句的一般動詞必須依四大規則變化：\n1. **一般規則直接加 -s**：get → gets、walk → walks、eat → eats、take → takes、read → reads。\n2. **字尾為 o、s、x、ch、sh 加 -es**：go → goes、do → does、watch → watches、wash → washes、brush → brushes、fix → fixes。\n3. **字尾為「子音字母 + y」去 y 加 -ies**：study → studies、fly → flies、cry → cries、carry → carries；但**「母音字母（a、e、i、o、u）+ y」直接加 -s**，如 play → plays、stay → stays、buy → buys，絕不可去 y！\n4. **完全不規則變化**：have → **has**（如 She has lunch at twelve o’clock.）。\n進入否定句與疑問句時，必須請出助動詞 **does** 或 **doesn’t**，此時原本動詞身上的 -s／-es 標記被助動詞吸收，後方動詞強制恢復原形：Does he have dinner at six? No, he doesn’t have dinner at six. 若在否定句使用頻率副詞 **never**（從不），因為 never 本身已含 0% 否定語意，後面直接接變化後的一般動詞（He never goes to bed late.），**不可**再寫 doesn’t never！'
      },
      {
        title: '頻率副詞「be 後動前」位置口訣、簡答變體與時間介系詞（at／on／in）精準搭配',
        body: '表達事情發生的頻繁程度，有兩套高頻系統：第一套是放在句中的**頻率副詞**（always 總是 100%、usually 通常約 80%、often 經常約 60%、sometimes 有時約 40%、never 從不 0%），位置嚴格遵守**「be 後動前」**口訣——放在 be 動詞（am、is、are）之後（如 Sam is always early for school.），但放在一般動詞之前（如 Sam usually rides a bike to school.）；若遇到否定助動詞 don’t／doesn’t，usually、often、always 放在 don’t／doesn’t 之後（He doesn’t usually stay up late.），唯獨在**肯定簡答句**裡，因為句尾省略了原形動詞或形容詞，頻率副詞必須移到 be 動詞或助動詞**前面**（A: Do you walk to school? B: Yes, I always do. ／ A: Is Amy on time? B: Yes, she usually is.）。\n第二套是放在句尾回答 **How often** 的**次數片語**：once a day（一天一次）、twice a week（一週兩次）、three times a month（一個月三次）、every morning（每天早上）。注意「一次、兩次」專用 once、twice，三次以上才用「數字 + times」。\n此外，作息時間介系詞依「時間點小到大」區分：**at** 接精確時刻與正午／午夜／夜晚（at 6:30、at noon、at night、at midnight）；**on** 接特定星期、日期或「特定某天的早午晚」（on Friday、on Sunday morning、on weekends）；**in** 接泛指的早上／下午／傍晚、月份與季節（in the morning、in the afternoon、in the evening）。'
      }
    ],
    qs: [
      ...group('頻率副詞與三單動詞綜合辨析', '「be 後動前」、母音+y 與雙重否定防呆', [
        {
          k: '選擇',
          stem: 'Ethan ______ late for morning reading, and he ______ English magazines before class every day.',
          opts: [
            'is never ; always reads',
            'never is ; reads always',
            'doesn’t never ; always read',
            'is always not ; usually read'
          ],
          a: 'A. is never ; always reads',
          hint: '第一格搭配形容詞 late 需要 be 動詞；第二格搭配一般動詞 read，且主詞 he 為第三人稱單數。',
          steps: [
            '分析前半句：late（遲到的）是形容詞，前面必須有 be 動詞 is，套用「be 後動前」口訣，頻率副詞 never 放在 is 後面，組成 is never late。',
            '刪去 B（never is 順序顛倒）與 C（doesn’t 後缺原形 be，且 doesn’t 與 never 不可雙重否定）。',
            '分析後半句：主詞 he 為第三人稱單數，一般動詞 read 必須加 -s 變成 reads；套用「be 後動前」，always 放在一般動詞 reads 前面，組成 always reads。',
            '檢核 D：usually read 漏掉第三人稱單數 -s，故唯一完全正確為 A。'
          ],
          why: '同一個複合句同時測驗 be 動詞與一般動詞搭配頻率副詞的「be 後動前」規則，並確認頻率副詞不會抵消第三人稱單數動詞加 -s 的義務。',
          verify: '把兩部分拆開朗讀：Ethan is never late.（be 後✔）He always reads English magazines.（動前 + 三單 s✔）。',
          trap: '看到 always 出現在動詞前面，就誤以為像助動詞一樣後面要用原形 read，因而漏掉關鍵的 -s。',
          more: '改寫練習：My sister is usually busy on Mondays.（若把 busy 換成動詞片語 study math，應改寫為？答：My sister usually studies math on Mondays.）',
          where: '本單元「頻率副詞 be 後動前位置口訣」與「現在簡單式三單動詞拼字規則」。',
          needs: ['be 後動前', '第三人稱單數'],
          check: 'true'
        },
        {
          k: '選擇',
          stem: 'A: ______ your brother brush his teeth and wash his face before 7:00?  B: Yes, he ______. He gets up at 6:30 every morning.',
          opts: [
            'Do ; always do',
            'Does ; does always',
            'Does ; always does',
            'Is ; is always'
          ],
          a: 'C. Does ; always does',
          hint: '問句已有原形動詞 brush 與 wash，需用助動詞；肯定簡答句尾只有助動詞時，頻率副詞要放在助動詞前面。',
          steps: [
            '看問句主詞 your brother（第三人稱單數）與原形動詞 brush，疑問句開頭必須用助動詞 Does（刪去 A、D）。',
            '看答句 B：為肯定簡答句，省略了後方的 brush his teeth...，只保留助動詞 does。',
            '依據簡答句變體規則，頻率副詞必須移到句尾助動詞或 be 動詞「前面」，因此寫成 Yes, he always does.，不能寫成 Yes, he does always.。',
            '因此第一格填 Does，第二格填 always does，正確答案為 C。'
          ],
          why: '直述句裡是 He always brushes his teeth.，簡答時用助動詞 does 代替整個動詞片語 brushes his teeth，所以 always 自然留在 does 前面。',
          verify: '還原完整句：Yes, he always（brushes his teeth）→ 用 does 取代括號內容 → Yes, he always does. 結構完全吻合。',
          trap: '死背「助動詞後面放副詞」而誤選 B（Yes, he does always.），忽略簡答句尾不能把頻率副詞懸空在最後。',
          more: '若問句改為 Is your sister usually early for school? 肯定簡答含 usually 怎麼說？（答：Yes, she usually is.）',
          where: '本單元「肯定簡答句」頻率副詞位置與助動詞 Does 問答。',
          needs: ['肯定簡答句', 'Yes, I always do.'],
          check: 'true'
        }
      ]),
      ...group('時間表達、週間作息掃讀與改錯實戰', '逆讀時間、How often 與三單拼字', [
        {
          k: '閱讀',
          stem: 'Read Nora’s weekly schedule: [Mon–Fri: get up at 6:45 a.m. / Mon & Thu: violin lesson at 4:50 p.m. / Sat & Sun: play badminton in the morning / Sun night: never watch TV]. Answer: (1) How else can we say 4:50? (2) How often does Nora have a violin lesson?',
          opts: [
            '(1) ten past four ; (2) Once a week.',
            '(1) ten to five ; (2) Twice a week.',
            '(1) ten to four ; (2) Two times a day.',
            '(1) fifty to five ; (2) Every day.'
          ],
          a: 'B. (1) ten to five ; (2) Twice a week.',
          hint: '4:50 距離下一個整點 5:00 還差 10 分鐘；小提琴課出現在星期一與星期四共兩天。',
          steps: [
            '換算第一小題時間 4:50：分鐘 50 超過 30 分，改用逆讀介系詞 to，計算 60 − 50 = 10（差 10 分），下一個整點是 5 點（five），故為 ten to five。',
            '掃讀（scan）關鍵字 violin lesson：出現在 Mon & Thu（星期一與星期四），一週共 2 次。',
            '將「一週兩次」轉換為標準英文頻率片語：Twice a week。',
            '核對四個選項，只有 B 同時符合 ten to five 與 Twice a week。'
          ],
          why: '統測與雙語版段考極常把「時間逆讀法」與「課表 How often 統計」結合在同一題組，考驗資訊擷取與時間數感轉換。',
          verify: '反算驗證：5:00 往回扣 10 分鐘 = 4:50 ✔；Mon（1）+ Thu（1）= 2 次／週 = twice a week ✔。',
          trap: 'C 選項把 4:50 寫成 ten to four（實為 3:50，少算一小時），是最經典的鐘面逆讀陷阱。',
          more: '根據同張課表，Nora 每天早上 6:45 起床，6:45 用逆讀法怎麼說？（答：a quarter to seven）',
          where: '本單元「鐘面時間 30 分鐘分水嶺」與「次數片語 twice a week」。',
          needs: ['twice a week', 'How often'],
          check: 'true'
        },
        {
          k: '改錯',
          stem: 'Find the TWO mistakes and rewrite the whole sentence correctly: "Does Leo has lunch at home on Sunday noon? No, he always play basketball with his friends at noon."',
          a: 'has → have，且 play → plays（正確全句：Does Leo have lunch at home at noon on Sundays? / Does Leo have lunch at home on Sunday? No, he always plays basketball with his friends at noon. 核心動詞改錯為 has → have；play → plays）',
          hint: '檢查助動詞 Does 後方的動詞是否還原，以及第二句單數主詞 he 搭配一般動詞 play 的字尾變化。',
          steps: [
            '第一處錯誤在問句：句首已有第三人稱單數助動詞 Does，後方的動詞必須還原為原形 have，不可寫成 has。',
            '第二處錯誤在答句：主詞 he 為第三人稱單數，頻率副詞 always 放在一般動詞前，後面的動詞 play（母音 a + y 結尾）必須直接加 -s 變成 plays。',
            '額外留意時間介系詞：正午固定說 at noon，星期日說 on Sunday（或習慣性每週日 on Sundays）。',
            '整合修正兩個核心動詞錯誤：has 改為 have，play 改為 plays。'
          ],
          why: '本題把第一單元最高頻的兩大失分點——「Does 後未還原 has」與「頻率副詞後忘加三單 -s（以及母音+y 直接加 s）」濃縮在同組對話中。',
          verify: '確認 play 前面是母音字母 a，所以是 plays 而非 plaies；確認 Does + Leo + have 助動詞與原形配對無誤。',
          trap: '只改出 Does Leo have，卻忽略答句的 he always play 少了一個 s，或誤把 play 改成 plaies。',
          more: '若把答句的 play basketball 換成 study English，三單形式應怎麼拼？（答：studies English，因為 d 是子音，去 y 加 -ies）',
          where: '本單元「一般動詞第三人稱單數變化」與「助動詞 Do／Does 疑問句與否定句還原」。',
          needs: ['have → **has**', 'play → plays'],
          check: 'true'
        }
      ])
    ]
  },

  'eng-u2': {
    topStandard: {
      curriculumCode: '英-E-A1、英-E-B1（108 課綱國小高年級第三學習階段英語文領綱：過去簡單式、旅遊經歷與故事敘述）',
      examScopeTag: '六年級上學期第二次段考（期末考）／各縣市英語學力檢測過去式核心必考',
      versions: [
        {
          pub: '康軒版 Wonder World',
          unitTopic: 'Where Were You Yesterday? & What Did You Do Last Weekend? 串聯昨日行蹤與週末戶外體驗',
          focus: '過去式 be 動詞 was／were 與一般動詞過去式（規則 -ed 與常見不規則 went、saw、ate、had）的分流判斷，嚴禁 was 與一般動詞原形混搭',
          checkTip: '遮住選項自測：Were you at home?（無一般動詞用 Were）對比 Did you stay home?（有原形動詞 stay 用 Did）能否一秒區分'
        },
        {
          pub: '南一版 Follow Me',
          unitTopic: 'My Family Trip & Past Adventures 以寒暑假環島旅遊日記、博物館校外教學為情境主軸',
          focus: '規則動詞過去式四大拼字規則（直接 +ed、字尾 e +d、子音 + y 去 y +ied、短母音 + 單子音重複字尾 +ed 如 stopped、shopped、planned）',
          checkTip: '默寫 study → studied、play → played、stop → stopped 三組對照，確認「子音 + y」與「短母音單子音」沒有漏掉字尾變化'
        },
        {
          pub: '翰林版 Dino / Here We Go',
          unitTopic: 'Fun at the Night Market / Amusement Park 結合臺灣夜市美食、遊樂園設施與昨日活動問答',
          focus: '高頻不規則動詞過去式配對（go→went、see→saw、eat→ate、drink→drank、buy→bought、take→took、ride→rode）及 Did 問答句動詞還原',
          checkTip: '將不規則動詞依韻腳分組背誦（buy-bought / bring-brought / catch-caught / teach-taught），避免考場拼成 buyed 或 taked'
        },
        {
          pub: '何嘉仁版 Super Fun / e-Star',
          unitTopic: 'Story Time & Historical Moments 融入繪本故事改寫、規則動詞字尾 -ed 三種發音辨析（/t/、/d/、/ɪd/）',
          focus: '-ed 讀音規則（無聲子音後讀 /t/、有聲子音與母音後讀 /d/、字尾音為 /t/ 或 /d/ 後讀 /ɪd/）以及過去時間副詞 ago、last、yesterday 精準定位',
          checkTip: '朗讀 watched（/t/）、cleaned（/d/）、visited／needed（/ɪd/），確認只有原形字尾發 /t/ 或 /d/ 音時才多唸一個 /ɪd/ 音節'
        },
        {
          pub: '朗文 Longman ／ 敦煌 Caves 雙語版',
          unitTopic: 'Journal Writing & Memorable Experiences 長篇旅遊明信片、跨時態（現在習慣 vs 昨天特例）對比閱讀',
          focus: '同一段落中「平時習慣（usually + 現在式）」與「昨日突發事件（yesterday / last night + 過去式）」的雙時態切換，以及拼字同形異音字 read（/rid/ → /rɛd/）與不變形字 put／cut／hurt',
          checkTip: '讀到 He usually walks to school, but yesterday he took a bus. 時，畫出時間轉折詞 but yesterday 檢核前後兩句動詞時態'
        }
      ],
      comparisonTitle: '過去簡單式「was／were 狀態系統」與「Did／V-ed 動作系統」雙軌全對照表',
      comparisonHeaders: ['句型與變化類別', '適用條件與結構公式', '標準高分例句（正確示範）', '段考最常失分的混淆陷阱'],
      comparisonRows: [
        [
          '過去式 Be 動詞系統（was／were）',
          '句中「沒有一般動作動詞」，只有地點、身分、形容詞狀態或 There was／were 時使用；I／he／she／it／單數用 was，you／we／they／複數用 were',
          'Were you tired after the camp last Friday? Yes, I was. My classmates were tired, too.',
          '看到過去時間就把 was 當萬用貼紙貼在一般動詞前，寫出 I was went home 或 Did you were happy? 等嚴重混搭句'
        ],
        [
          '規則動詞過去式拼字與發音（-ed）',
          '一般 +ed（walked）；e 結尾 +d（lived）；子音+y 去 y+ied（studied、cried）；短母音+單子音雙寫字尾+ed（stopped、dropped）',
          'Weplanned a picnic, carried some snacks, and stopped by the lake two days ago.',
          '把 enjoy／play（母音+y）誤改為 enjoied／plaied；或誤以為所有 -ed 結尾都發 /ɪd/（其實只有 wanted、needed、visited 等 t／d 結尾才唸 /ɪd/）'
        ],
        [
          '不規則動詞過去式核心家族',
          '不加 -ed，須熟記專屬過去式：go→went、see→saw、eat→ate、have→had、buy→bought、take→took、swim→swam、sing→sang、write→wrote',
          'Last Sunday, Mia went to Tainan, ate beef soup, bought postcards, and took many photos.',
          '受規則變化干擾而自創 goed、eated、buyed、teached；或忽略 read／put／cut 的過去式拼法與原形相同（He read a book last night. 正確無誤！）'
        ],
        [
          '助動詞 Did／didn’t 問答與還原鐵律',
          '疑問句：(Wh-) + did + 主詞 + 原形動詞（V）？否定句：主詞 + didn’t + 原形動詞（V）',
          'What did Ben do yesterday morning? He didn’t go jogging; he stayed home and cleaned his room.',
          '在 Did 或 didn’t 後面仍寫過去式動詞（如 What did Ben did? 或 He didn’t went.），忘記助動詞出現後主要動詞必須退回原形'
        ]
      ],
      infographicFlow: [
        '┌────────────────────────────────────────────────────────────────────────┐',
        '│ 【第一關：鎖定過去時間信號】yesterday / last night / ... ago / this morning  │',
        '└───────────────────────────────────┬────────────────────────────────────┘',
        '                                    ▼',
        '┌────────────────────────────────────────────────────────────────────────┐',
        '│ 【第二關：判斷句中有無「一般動作動詞」（go, eat, play, stay...）？】           │',
        '│  ├─ 無動作（只有形容詞/地點/名詞）➔ 走 Be 動詞軌：單數 was / 複數與 you 用 were │',
        '│  └─ 有動作動詞 ➔ 走一般動詞軌：肯定句變過去式（規則 -ed 或不規則 went/saw/ate） │',
        '└───────────────────────────────────┬────────────────────────────────────┘',
        '                                    ▼',
        '┌────────────────────────────────────────────────────────────────────────┐',
        '│ 【第三關：疑問與否定請出 Did / didn\'t】只要 Did 現身 ➔ 後方動詞 100% 還原原形！ │',
        '└────────────────────────────────────────────────────────────────────────┘'
      ].join('\n'),
      topStandardStrategy: [
        '**第一招：「Be 動詞 vs 一般動詞」楚河漢界二分法**：下筆前先找空格後面是什麼詞——如果後面是形容詞（happy、sick、busy）、介系詞地點（at the zoo、in Taipei）或名詞身分，整句沒有動作，必定選 was／were（否定 wasn’t／weren’t）；如果後面是原形動作動詞（go、visit、eat、watch），疑問與否定必定選 Did／didn’t，兩套系統絕不跨界混用。',
        '**第二招：高頻不規則動詞「四大變身記憶群組」**：把零散單字歸類成四組秒記：① **A-A-A 同形群**（put→put、cut→cut、hurt→hurt，以及同形異音 read /rid/ → read /rɛd/，當三單主詞 He read a book 沒加 -s 時，必為過去式！）；② **母音 i 變 a 群**（swim→swam、sing→sang、drink→drank、begin→began、run→ran、sit→sat）；③ **-ought／-aught 群**（buy→bought、bring→brought、think→thought、catch→caught、teach→taught）；④ **日常高頻旅遊群**（go→went、see→saw、eat→ate、have→had、take→took、make→made、ride→rode、come→came）。',
        '**第三招：規則動詞 -ed 發音「摸喉嚨 + t/d 尾音」秒殺法**：聽力與字音選擇題考 -ed 發音時，先看原形動詞最後一個發音是不是 /t/ 或 /d/（如 want、need、visit、wait、paint）——若是，必讀 **/ɪd/**；若不是，再看字尾子音是否震動聲帶：無聲子音（p、k、f、s、sh、ch，如 helped、cooked、washed、watched）配無聲 **/t/**；有聲子音與母音（b、g、l、m、n、v、y，如 cleaned、played、lived、called）配同為有聲的 **/d/**。',
        '**第四招：雙時態對比題「時間路標切割術」**：進階克漏字與閱讀題常把兩個時間點寫在同一句（例如 Jenny usually ______ milk for breakfast, but she ______ juice this morning.），作答時用斜線從連接詞 but 切開，前半對準 usually 用現在三單 drinks，後半對準已過去的 this morning 用過去式 drank，不被前半句時態誤導。'
      ]
    },
    gaps: [
      {
        title: '過去簡單式規則動詞拼字四定律、不規則動詞核心表與 -ed 發音規則',
        body: '當句中出現明確表示「過去已結束時間」的時間副詞——如 **yesterday**（昨天）、yesterday morning／afternoon、**last night**（昨晚）、last weekend／week／month／year、**two days ago**（兩天前，注意 ago 放時間量後面）、just now（剛才）或已過去的 this morning——全句動詞必須改用**過去簡單式**。\n1. **規則動詞加 -ed 四大拼字定律**：① 一般動詞直接加 -ed（walk → walked、clean → cleaned、watch → watched）；② 字尾已有不發音 e 只加 -d（live → lived、dance → danced、bake → baked）；③ **「子音字母 + y」去 y 加 -ied**（study → studied、cry → cried、carry → carried、try → tried；但母音 + y 如 play → played、stay → stayed、enjoy → enjoyed 直接加 -ed）；④ **單音節「短母音 + 單一子音」重複字尾子音再加 -ed**（stop → **stopped**、shop → **shopped**、drop → dropped、plan → **planned**、jog → jogged）。\n2. **段考必背不規則動詞表**：go → **went**、see → **saw**、eat → **ate**、have／has → **had**、buy → **bought**、take → **took**、do／does → **did**、make → **made**、ride → **rode**、write → **wrote**、swim → **swam**、drink → **drank**、sing → **sang**、run → **ran**、get → **got**、come → **came**、give → **gave**、teach → **taught**、catch → **caught**、fly → **flew**、know → **knew**；另有拼字不變的 **read → read**（讀音由 /rid/ 變 /rɛd/）、put → put、cut → cut、hurt → hurt。\n3. **字尾 -ed 三種發音**：原形字尾音為 /t/、/d/ 時讀 **/ɪd/**（wanted、needed、visited）；無聲子音後讀 **/t/**（watched、washed、helped、cooked）；有聲子音與母音後讀 **/d/**（played、cleaned、lived）。'
      },
      {
        title: '過去式 Be 動詞（was／were）與助動詞（Did + 主詞 + 原形動詞）的分流與問答句型',
        body: '過去簡單式最關鍵的文法分水嶺，是區分**「狀態／位置（was／were）」**與**「動作事件（Did／過去式動詞）」**：\n- **was／were 的用法**：當句中描述過去的身分、心情狀態或所在位置（沒有一般動作動詞）時使用。第一人稱單數 I 與第三人稱單數（he、she、it、my mom、the weather）搭配 **was**（否定 wasn’t）；第二人稱 you 與所有複數主詞（we、they、the children、people）搭配 **were**（否定 weren’t）。例如：Where were you yesterday? I was at the science museum, and my cousins were at the beach. 存在句 **There was** 後接單數或不可數名詞（There was heavy rain last night.），**There were** 後接複數名詞（There were many butterflies in the garden.）。\n- **Did + 主詞 + 原形動詞的用法**：只要句中有一般動作動詞，造疑問句時一律在主詞前放過去式助動詞 **Did**（不論主詞單複數都是 Did！），造否定句則用 **didn’t**，且後方的主要動詞**必須完全還原成原形動詞**！例如：Did your sister go camping last weekend? Yes, she did. She went camping and saw bright stars. / No, she didn’t. She didn’t go camping; she stayed home. 切記：問句用 Did 提問，詳答的「肯定敘述句」因為沒有助動詞 did，動詞一定要變回過去式（went、saw、stayed）！'
      }
    ],
    qs: [
      ...group('過去式雙軌系統與雙時態整合判斷', 'was/were vs Did、拼字不變動詞與雙時態對比', [
        {
          k: '選擇',
          stem: 'A: ______ your cousins at the amusement park yesterday afternoon?  B: No, they ______. It rained heavily, so they ______ board games at home.',
          opts: [
            'Did ; didn’t ; played',
            'Were ; weren’t ; played',
            'Were ; didn’t ; plaied',
            'Was ; wasn’t ; play'
          ],
          a: 'B. Were ; weren’t ; played',
          hint: '第一句只有介系詞地點 at the amusement park 而沒有一般動詞；第三格 play 為「母音 a + y」結尾。',
          steps: [
            '檢查問句 A：空格後直接接主詞 your cousins 與地點片語 at the amusement park，全句沒有一般動作動詞，故須用過去式 be 動詞；主詞 cousins 為複數，選 Were（刪去 A、D）。',
            '檢查簡答句 B：以 Were 提問，否定簡答必須對稱使用 weren’t（刪去混用 didn’t 的 C）。',
            '檢查第三格動作句：因為昨天下大雨，他們在家「玩」桌遊，play 的 y 前面是母音字母 a，過去式直接加 -ed 拼成 played（不可寫成 plaied）。',
            '三格依序為 Were ; weren’t ; played，正確答案為 B。'
          ],
          why: '本題精準檢驗學生能否在同一組對話裡先用過去式 be 動詞（Were／weren’t）表達「人在哪裡」，再切換到一般動詞過去式（played）表達「做了什麼事」。',
          verify: '代回檢查：Were your cousins at the amusement park?（狀態位置✔）No, they weren’t.（前後一致✔）They played board games.（動作過去式✔）。',
          trap: '看到 yesterday 就反射選 A（Did ; didn’t），沒注意到問句裡根本沒有 go 或 stay 這類原形動詞。',
          more: '若把問句加上動詞 go，應怎麼改寫？（答：Did your cousins go to the amusement park yesterday afternoon?）',
          where: '本單元「過去式 Be 動詞（was／were）與助動詞的分流」。',
          needs: ['was／were', 'played'],
          check: 'true'
        },
        {
          k: '選擇',
          stem: 'Uncle Sam usually ______ the newspaper in the morning, but he ______ a detective novel on the train two hours ago, and he ______ off at Hsinchu Station.',
          opts: [
            'reads ; read ; got',
            'read ; reads ; gets',
            'reads ; readed ; getted',
            'is reading ; read ; got'
          ],
          a: 'A. reads ; read ; got',
          hint: '前半句有習慣副詞 usually（現在簡單式三單），後半句有過去時間 two hours ago（不規則過去式）。',
          steps: [
            '切割時間線索：前半句有 usually（通常），描述日常習慣，主詞 Uncle Sam 為第三人稱單數，動詞 read 必須加 -s 變成 reads（刪去 B、D）。',
            '後半句出現明確過去時間 two hours ago（兩小時前），動詞必須用過去簡單式。',
            '檢驗不規則變化：read 的過去式拼法不變仍為 read（讀作 /rɛd/，絕無 readed）；get 的過去式為 got（絕無 getted），刪去 C。',
            '核對三格皆正確為 A（reads ; read ; got）。'
          ],
          why: '雙語版與學力檢測常利用「習慣現在式 vs 特定過去式」加「同形異音字 read」出題，測試學生是否真正理解時態結構而非死看字尾 -ed。',
          verify: '觀察第二格：主詞 he 是單數，若為現在式必寫 reads，此處寫無 s 的 read，正證明它是過去式 /rɛd/！',
          trap: '誤以為 read 是規則動詞而選 readed，或忽略前半句的 usually 把整句全寫成過去式。',
          more: '請判斷時態："Mia put her umbrella by the door." 是現在式還是過去式？為什麼？（答：過去式！若是現在式，單數主詞 Mia 後面會寫 puts。）',
          where: '本單元「段考必背不規則動詞表」與「雙時態對比題」。',
          needs: ['two days ago', 'read → read'],
          check: 'true'
        }
      ]),
      ...group('旅遊日記閱讀推論與規則拼字／助動詞改錯', 'Did 問句詳答切換與短母音雙寫字尾', [
        {
          k: '閱讀',
          stem: 'Read Lucas’s diary: "Last Saturday, my family went to Hualien by train. On the way, the train stopped at a small station for five minutes. At noon, we ate yummy dumplings and bought mochi at a famous shop. I didn’t swim at the beach because it was too windy, so I took pictures of the waves!" Which statement is TRUE?',
          opts: [
            'Lucas’s family drove a car to Hualien last Saturday.',
            'Lucas swam in the sea and caught some fish in the afternoon.',
            'They bought mochi, and Lucas took photos of the waves.',
            'The weather at the beach was warm and windless.'
          ],
          a: 'C. They bought mochi, and Lucas took photos of the waves.',
          hint: '逐一比對日記中的不規則過去式動詞 went by train、bought、didn’t swim、took pictures。',
          steps: [
            '檢驗 A：日記首句寫 went to Hualien by train（搭火車），並非 drove a car（開車），A 錯。',
            '檢驗 B：日記寫 I didn’t swim at the beach（沒有游泳），B 與內文相反，B 錯。',
            '檢驗 C：日記明確寫道 bought mochi（買了麻糬）以及 took pictures of the waves（拍了海浪照片，pictures = photos），C 完全正確。',
            '檢驗 D：日記寫 because it was too windy（風太大），並非 windless（無風），D 錯。'
          ],
          why: '過去式長篇日記閱讀測驗的解題核心，是能把文中的不規則過去式（went、ate、bought、took）與否定結構（didn’t swim）準確對應回同義改寫選項。',
          verify: '核對文中五個過去式動詞原形：went(go)、stopped(stop)、ate(eat)、bought(buy)、took(take)，語意與 C 完全相符。',
          trap: '只掃讀到關鍵字 swim 與 beach 就誤選 B，漏看前面的否定助動詞 didn’t。',
          more: '若題目問：Why didn’t Lucas swim at the beach? 應如何完整作答？（答：Because it was too windy.）',
          where: '本單元「段考必背不規則動詞表」與「Did + 主詞 + 原形動詞的用法」。',
          needs: ['bought', 'took'],
          check: 'true'
        },
        {
          k: '改錯',
          stem: 'Correct the TWO verb mistakes in the dialogue: "A: What did Amber bought at the gift shop yesterday?  B: She stoped in front of the window and bought a cute key ring."',
          a: '問句 bought → buy；答句 stoped → stopped（正確對話：A: What did Amber buy at the gift shop yesterday? B: She stopped in front of the window and bought a cute key ring.）',
          hint: '問句有過去式助動詞 did；答句的 stop 為「短母音 o + 單一子音 p」結尾的規則動詞。',
          steps: [
            '檢查問句 A：疑問詞 What 後已有過去式助動詞 did，後方的主要動詞必須還原為原形 buy，不能寫成過去式 bought。',
            '檢查答句 B：描述昨天的動作，肯定直述句沒有助動詞，兩個連接的動詞都要用過去式。',
            '檢驗 stop 的過去式拼字：stop 屬於單音節「短母音 + 單一子音（o + p）」結尾，必須重複字尾 p 再加 -ed，拼成 stopped，寫成 stoped 少了一個 p。',
            '確認後半 and bought a cute key ring 為正確不規則過去式，故修正兩處為 bought → buy 與 stoped → stopped。'
          ],
          why: '同時涵蓋「Did 疑問句未還原動詞」與「短母音單子音漏雙寫字尾（stopped／shopped／planned）」兩大拼寫扣分王。',
          verify: '順讀修正後問答：What did Amber buy?（did + 原形✔）She stopped and bought...（對等連接詞 and 前後皆為過去式✔）。',
          trap: '只發現問句的 did... bought 錯誤，卻沒看出答句的 stoped 拼字少寫一個 p。',
          more: '同類雙寫規則練習：shop 與 study 的過去式分別怎麼拼？（答：shopped；studied）',
          where: '本單元「規則動詞加 -ed 四大拼字定律」與「助動詞 Did／didn’t 問答與還原鐵律」。',
          needs: ['stopped', 'Did'],
          check: 'true'
        }
      ])
    ]
  },

  'eng-u3': {
    topStandard: {
      curriculumCode: '英-E-A2、英-E-B1（108 課綱國小高年級第三學習階段英語文領綱：社區場所、問路指路與交通方式）',
      examScopeTag: '六年級上學期期末考或下學期第一次段考／空間地圖判讀與生活溝通頂標核心',
      versions: [
        {
          pub: '康軒版 Wonder World',
          unitTopic: 'How Can I Get to the Train Station? 結合城市棋盤式街道圖與禮貌問路情境（Excuse me）',
          focus: '祈使句指路三部曲（Go straight for two blocks → Turn left／right on Park Road → It’s on your right）與常見公共場所單字拼寫',
          checkTip: '在街道圖上用鉛筆實際畫出「從起點面向哪個方位出發」，確認左轉後目的地在你的左手邊還是右手邊'
        },
        {
          pub: '南一版 Follow Me',
          unitTopic: 'Where Is the Post Office? 聚焦社區建築相對位置關係與空間介系詞精準描述',
          focus: '六大方位介系詞片語：on the corner of A and B（在兩路轉角）、across from（在正對面）、between A and B（在兩者之間）、next to（緊鄰在旁）、in front of、behind',
          checkTip: '檢查 between 後面是否一定搭配 and 連接兩個地點，且 across from 不可漏掉 from（或可替換為 opposite）'
        },
        {
          pub: '翰林版 Dino / Here We Go',
          unitTopic: 'How Do You Go to the Library? 串聯臺灣大眾運輸系統（MRT、HSR、bus、ferry）與通勤方式',
          focus: '句尾「by + 單數無冠詞交通工具」（by MRT、by bus、by bike、by plane）與「走路 on foot」特例，以及動詞句型 take a bus／ride a bike／walk 的同義轉換',
          checkTip: '確認 by 與交通工具中間「絕不加 a 或 the」（不能寫 by a bus），但換成動詞 take／ride 時「一定要加冠詞或所有格」（take the MRT、ride a bike）'
        },
        {
          pub: '何嘉仁版 Super Fun / e-Star',
          unitTopic: 'Getting Around Town 整合距離（How far）與車程時間（How long does it take）雙疑問句',
          focus: 'How can I get to...、How do you go to...、How long does it take...、How far is it from A to B 四大 How 問句的功能區分',
          checkTip: '看到答句是 It takes fifteen minutes. 反推問句必為 How long；看到答句是 It’s three blocks away. 反推問句必為 How far'
        },
        {
          pub: '朗文 Longman ／ 敦煌 Caves 雙語版',
          unitTopic: 'City Tour & Transit Map Reading 雙語捷運轉乘路線圖、公車時刻與多步驟導航閱讀題組',
          focus: '轉乘指令（Take the Blue Line and transfer to the Red Line at... / Get off at the third stop）與「人物面向北／南／東／西」轉彎後的左右相對方位推論',
          checkTip: '當主角從地圖上方「由北往南走」時，他的左手邊其實是地圖的右方（東邊）！務必轉動試卷跟主角同向再判讀 turn left／right'
        }
      ],
      comparisonTitle: '問路指路方位介系詞與「交通方式雙句型（介系詞片語 vs 動詞片語）」全對照表',
      comparisonHeaders: ['核心考點類別', '標準句構與介系詞搭配', '段考滿分標準例句', '高頻扣分陷阱與防呆重點'],
      comparisonRows: [
        [
          '禮貌問路三大標準句型',
          'Excuse me, how can I get to + 地點？／Where is + 地點？／Could you tell me the way to + 地點？',
          'Excuse me, how can I get to the hospital? Go straight along Main Street and turn left.',
          'get 後面若接一般名詞地點必須加 to（get to the bank）；但若接副詞 **here、there、home** 則**絕對不加 to**（get there、go home）'
        ],
        [
          '街道轉彎與街區指路祈使句',
          'Go straight (for) + 數字 + block(s). ／ Turn left／right on（或 onto）+ 路名. ／ Cross the street. ／ It’s on your left／right.',
          'Go straight for two blocks and turn right on Zhongshan Road. The bakery is on your left.',
          '祈使句開頭用原形動詞 Go、Turn、Cross（不可加 -s 或 -ing）；混淆「某條街上 on First Street」與「門牌地址 at 25 First Street」'
        ],
        [
          '建築物空間相對位置介系詞',
          'on the corner of A St. and B Rd.（轉角）／across from（隔街對面）／next to（緊鄰）／between A and B（A 與 B 中間）',
          'The post office is on the corner of Park Street and Sun Road, across from the bookstore.',
          '把 on the corner of 誤寫成 in the corner（in 指房間內部角落，街道轉角一律用 on）；between A with B（誤用 with 取代 and）'
        ],
        [
          '交通方式「句尾 by vs 句中動詞」轉換',
          '主詞 + go to + 地點 + **by + 單數交通工具**（特例：**on foot**）＝ 主詞 + **take／ride + a／the + 交通工具** + to + 地點',
          'Mia goes to school by MRT.（= Mia takes the MRT to school.）Ben goes there on foot.（= Ben walks there.）',
          '誤寫成 by the MRT、by a bike、by foot；或把腳踏車、機車誤用 take（雙輪跨騎 bike／scooter／motorcycle 動詞多用 ride，大型封閉載具 bus／train／MRT／plane／boat／taxi 用 take）'
        ]
      ],
      infographicFlow: [
        '┌────────────────────────────────────────────────────────────────────────┐',
        '│ 【第一關：看清地圖起點與朝向】找到 You are here 箭頭方向（切勿直接用卷面左右硬套！） │',
        '└───────────────────────────────────┬────────────────────────────────────┘',
        '                                    ▼',
        '┌────────────────────────────────────────────────────────────────────────┐',
        '│ 【第二關：拆解指路動作鏈】                                                  │',
        '│  Go straight (for X blocks) ➔ Turn left / right on Y Rd. ➔ Cross St.   │',
        '│  到達目標路段後 ➔ 依「行進方向」確認目的地在 on your left 還是 on your right │',
        '└───────────────────────────────────┬────────────────────────────────────┘',
        '                                    ▼',
        '┌────────────────────────────────────────────────────────────────────────┐',
        '│ 【第三關：核對定位介系詞與交通句型】                                        │',
        '│  on the corner of / across from / between A and B ； by MRT vs on foot │',
        '└────────────────────────────────────────────────────────────────────────┘'
      ].join('\n'),
      topStandardStrategy: [
        '**第一招：「轉卷同向法」破解地圖方向反轉題**：遇到人物由北往南走或由東往西走的進階地圖題時，直接把考卷旋轉，讓圖中人物的行進箭頭朝向正前方——這樣你的左手就是主角的 left，你的右手就是主角的 right，每遇到一次 Turn left／Turn right 就跟著再轉一次考卷，最後看目的地在主角的左側還是右側，答對率瞬間達 100%。',
        '**第二招：交通工具「三層同義句轉換公式」**：段考選擇題與改寫題最愛考同一種交通方式的換句話說：① 介系詞放句尾用 **by + 零冠詞單數名詞**（I go to the library by bike. / I go there on foot.）；② 介系詞 in／on 配冠詞（in a taxi / in my dad’s car；on a bus / on a train / on a bike）；③ 直接當主要動詞（I ride a bike to the library. / I walk there.），三單主詞記得變 goes、takes、rides、walks！',
        '**第三招：地方副詞「here／there／home 吃掉 to」防雷口訣**：背熟口訣「這裡、那裡、家裡，前面不加 to」——go to school、get to the museum 都有 to，一旦換成 go home、get there、come here，中間的 to 必須立刻刪掉；若寫成 How can I get to there? 在改錯題中就是標準扣分點。',
        '**第四招：How 家族四大疑問詞「看答句單位一秒配對」**：答句是 **By MRT / On foot**（方式）➔ 問句選 **How** do you go...；答句是 **Go straight and turn left**（路線指引）➔ 問句選 **How** can I get to...；答句是 **About ten minutes**（時間長度）➔ 問句選 **How long** does it take...；答句是 **Two kilometers / Three blocks**（空間距離）➔ 問句選 **How far** is it...。'
      ]
    },
    gaps: [
      {
        title: '社區場所詞彙、六大空間方位介系詞與街道指路祈使句完整解析',
        body: '六年級問路指路單元首先要熟記常見社區場所（places in town）：**post office**（郵局）、**hospital**（醫院）、**library**（圖書館）、**bookstore**（書店）、**bakery**（麵包店）、**supermarket**（超市）、**bank**（銀行）、**police station**（警察局）、**fire station**（消防局）、**train station**（火車站）、**MRT station**（捷運站）、**museum**（博物館）、**department store**（百貨公司）、**convenience store**（便利商店）與 **night market**（夜市）。\n描述建築物彼此位置時，必考六組方位介系詞：\n1. **on the corner of A Street and B Road**：位於 A 街與 B 路的轉角處（注意戶外街角一律用介系詞 **on**）。\n2. **across from**：在……的正對面（隔著一條馬路相望，如 The bank is across from the park.）。\n3. **between A and B**：夾在 A 與 B 兩者中間（後接 and 連接兩個地點）。\n4. **next to**：緊鄰在……旁邊（比 near 更貼近，中間沒有隔其他建築）。\n5. **in front of**（在……正前方）與 **behind**（在……正後方）。\n禮貌問路常用 **Excuse me, how can I get to the museum?**（請問我要怎麼去博物館？）；回答時使用原形動詞開頭的祈使句：**Go straight** (for) two **blocks**（直走兩個街區）、**go along** Park Road（沿著公園路走）、**turn left**（左轉）、**turn right**（右轉）、**cross the street**（過馬路），最後補上 **It’s on your left / right.**（就在你的左手／右手邊）。注意「在某條路上」用 **on**（on Green Street），但有「門牌號碼」時改用 **at**（at 18 Green Street）。'
      },
      {
        title: '交通方式雙軌表達（by MRT／on foot vs take／ride／walk）與 How long／How far 辨析',
        body: '表達「搭乘什麼交通工具去某地」有兩種在段考中經常互換的句型：\n- **句型一：動詞 go／get + 句尾介系詞片語**——結構為「主詞 + go to + 地點 + **by + 交通工具單數原形**」，例如 by bus（搭公車）、**by MRT**（搭捷運）、by train（搭火車）、by HSR / by high-speed rail（搭高鐵）、by plane（搭飛機）、by boat / ferry（搭船）、by taxi（搭計程車）、by car（搭汽車）、by bike（騎單車）、by scooter（騎機車）。**兩大鐵律**：① by 後面直接接交通工具，中間**絕不可加 a、an、the 或 my**，也不能加複數 -s；② 唯一不用 by 的特例是「走路步行」，固定說 **on foot**（絕不可說 by foot 或 on feet）！\n- **句型二：交通動詞直接當主要動詞**——搭大型大眾運輸或汽車用 **take + a／the + 交通工具**（She takes the MRT to work.）；騎乘雙輪交通工具或馬匹用 **ride + a／one’s + bike／scooter**（He rides his bike to the park.）；開車用 drive a car；走路直接用動詞 **walk**（We walk to school. = We go to school on foot.）。\n此外，若地點換成地方副詞 **here、there、home**，前面的介系詞 to 必須省略（如 How can I get there? / Let’s walk home.）。延伸疑問句方面，**How long does it take to get to the zoo?** 詢問「花費多少車程時間」，答句用 **It takes + 時間**（It takes twenty minutes by bus.）；**How far is it from here to the zoo?** 詢問「距離多遠」，答句用 **It’s three blocks / two kilometers away.**。'
      }
    ],
    qs: [
      ...group('棋盤地圖導航與空間方位介系詞推理', '面向方位判讀、on the corner of 與 between/across from', [
        {
          k: '閱讀',
          stem: 'Read the map clues: You are at the MRT station, facing NORTH on Sun Road. Walk straight north for one block to Moon Street, and turn right onto Moon Street. Walk past the bank on your left. Right next to the bank is the bakery, and the post office is across from the bakery on Moon Street. Question: Where is the bank?',
          opts: [
            'It is between the hospital and the MRT station.',
            'It is on the corner of Sun Road and Moon Street.',
            'It is across from the MRT station on Sun Road.',
            'It is behind the bakery on Sun Road.'
          ],
          a: 'B. It is on the corner of Sun Road and Moon Street.',
          hint: '沿著 Sun Road 往北走到與 Moon Street 的交叉路口右轉，第一個經過（左手邊）的建築就是轉角處的銀行！',
          steps: [
            '定位起點與路線：從捷運站沿 Sun Road 往北走一個街區到達與 Moon Street 的十字路口，接著右轉（面向東邊）進入 Moon Street。',
            '追蹤建築順序：剛右轉進 Moon Street，左手邊第一棟經過的是 bank（銀行），因此銀行正好位在 Sun Road 與 Moon Street 交會的轉角處！',
            '繼續往東：緊鄰銀行旁邊（next to the bank）是 bakery（麵包店），麵包店的馬路對面（across from the bakery）是 post office（郵局）。',
            '對照四個選項，B「It is on the corner of Sun Road and Moon Street.」完全吻合轉角位置。'
          ],
          why: '高年級空間素養題不再只考單句翻譯，而是要求學生根據「直走 + 轉彎 + 經過順序」在腦中建立十字路口座標，推導出轉角與相鄰關係。',
          verify: '畫簡圖確認：Sun Rd（南北向）與 Moon St（東西向）交會北側第一格為 bank，往東緊接 bakery，南側對面為 post office，邏輯無懈可擊。',
          trap: '沒有畫圖就憑感覺選 D（behind），忽略 next to 是在同一排緊鄰而非前後關係。',
          more: '根據同一張地圖，若有人問 Where is the bakery? 除了 across from the post office，還可以用什麼介系詞描述它與銀行的關係？（答：It is next to the bank.）',
          where: '本單元「六大空間方位介系詞」與「轉卷同向法破解地圖方向反轉題」。',
          needs: ['on the corner of', 'across from'],
          check: 'true'
        },
        {
          k: '選擇',
          stem: 'A: Excuse me, how can I ______ the city library? Is it far?  B: No, it’s close. Just ______ straight for two blocks, and it’s ______ the police station and the supermarket.',
          opts: [
            'get to ; go ; between',
            'get ; going ; next to',
            'get to ; goes ; on the corner',
            'go ; walk ; across'
          ],
          a: 'A. get to ; go ; between',
          hint: 'the city library 是一般名詞地點（非副詞 there），祈使句用原形動詞開頭，後面有 A and B 兩個地點。',
          steps: [
            '第一格：get 後面接一般名詞地點 the city library，必須加上介系詞 to，寫成 get to（刪去 B、D）。',
            '第二格：Just 後面引導指路祈使句（省略主詞 You），動詞必須用原形 go，不可加 -es 變 goes（刪去 C）。',
            '第三格：後方出現 the police station and the supermarket（A and B 兩個地點），搭配介系詞必為 between（在兩者之間）。',
            '三格依序為 get to ; go ; between，正確答案為 A。'
          ],
          why: '一題串起問路動詞片語 get to、指路祈使句原形動詞 go 與方位介系詞 between A and B 三大段考必考點。',
          verify: '檢查 D 選項為何全錯：go 後接地點漏了 to，且 across 後面漏了 from，更不能搭配 A and B。',
          trap: '誤記「get 後面不加 to」（那是專指 get home / get there），導致第一格漏選 to。',
          more: '把問句中的 the city library 換成地方副詞 there，問句應改為？（答：Excuse me, how can I get there?）',
          where: '本單元「禮貌問路三大標準句型」與「建築物空間相對位置介系詞」。',
          needs: ['how can I get to', 'between A and B'],
          check: 'true'
        }
      ]),
      ...group('交通方式雙句型轉換與車程／距離問答', 'by MRT / on foot vs take/walk 與 How long / How far', [
        {
          k: '選擇',
          stem: 'Chloe’s dad usually goes to work ______, but today his bike is broken, so he ______ to the office, and Chloe goes to school ______.',
          opts: [
            'by a bike ; takes MRT ; by foot',
            'by bike ; takes the MRT ; on foot',
            'on bike ; rides the MRT ; on feet',
            'rides a bike ; by MRT ; walks'
          ],
          a: 'B. by bike ; takes the MRT ; on foot',
          hint: '句尾介系詞 by 後面不加冠詞；句中缺主要動詞時要用 takes the MRT；走路固定說 on foot。',
          steps: [
            '第一格：前面已有主要動詞 goes to work，句尾接介系詞片語「騎單車」，by 後面直接接單數無冠詞 bike，即 by bike（刪去 A 的 by a bike、D 的雙動詞 goes... rides）。',
            '第二格：連接詞 so 後面主詞為 he（三單），句中還沒有動詞，不能單獨放介系詞片語 by MRT（無動詞），必須用動詞片語 takes the MRT（注意 take 後要加冠詞 the，刪去 A）。',
            '第三格：前面已有動詞 goes to school，句尾表達「走路步行」固定使用特例片語 on foot（不可寫 by foot 或 on feet，刪去 C）。',
            '核對三格皆合乎文法的唯一選項為 B。'
          ],
          why: '這是全國各版本六年級段考辨別度最高的題型：測驗學生是否分得清「介系詞片語（by bike / on foot，修飾前面的 go）」與「動詞片語（takes the MRT，自己當全句動詞）」的結構差異。',
          verify: '檢查第二子句結構：so + 主詞 he + 動詞 takes + 受詞 the MRT + 地方片語 to the office，主詞動詞完整且三單一致。',
          trap: '沒注意 so he ______ to the office 缺動詞，誤把介系詞片語 by MRT 當動詞填入（D 選項陷阱）。',
          more: '請將 Chloe goes to school on foot. 改寫成以 walk 為主要動詞的同義句。（答：Chloe walks to school.）',
          where: '本單元「交通方式雙軌表達（by MRT／on foot vs take／ride／walk）」。',
          needs: ['by MRT', 'on foot'],
          check: 'true'
        },
        {
          k: '配對',
          stem: 'Match each question with the ONLY logical response: (1) How can I get to the night market?  (2) How does Mr. Lin go to Penghu?  (3) How long does it take to walk there?  (4) How far is the bakery from here?  [A. About fifteen minutes. / B. By plane. / C. Go straight and turn right on First Street. / D. Only two blocks away.]',
          a: '(1) C；(2) B；(3) A；(4) D',
          hint: '區分四種 How 問句：問「路線怎麼走」、問「搭什麼交通工具」、問「花多久時間」、問「距離多遠」。',
          steps: [
            '(1) How can I get to... 是在街上問「前往夜市的路線指引」，對應祈使句指路 C（Go straight and turn right on First Street.）。',
            '(2) How does Mr. Lin go to Penghu? 詢問去離島澎湖的「交通工具方式」，對應 B（By plane. 搭飛機）。',
            '(3) How long does it take... 詢問步行所需的「時間長度」，對應時間單位 A（About fifteen minutes.）。',
            '(4) How far is... 詢問兩地之間的「空間距離」，對應街區距離 D（Only two blocks away.）。'
          ],
          why: '四個問句全部以 How 開頭，初學者若只看第一個字極易混淆；透過「後接詞（can I get to / does...go / long / far）↔ 答句單位」配對訓練，能徹底打通疑問詞邏輯。',
          verify: '確認 A、B、C、D 各使用一次無重複，且每組問答在真實生活對話中皆自然合理。',
          trap: '把 (1) How can I get to the night market? 與 (2) How does... go to...? 搞混，或在 (3) How long 誤選距離單位 two blocks。',
          more: '若把第 (3) 題的答句改成完整句，應該怎麼寫？（答：It takes about fifteen minutes to walk there.）',
          where: '本單元「How 家族四大疑問詞」與「How long／How far 辨析」。',
          needs: ['How long does it take', 'How far is it'],
          check: 'true'
        }
      ])
    ]
  },

  'eng-u4': {
    topStandard: {
      curriculumCode: '英-E-A1、英-E-B1（108 課綱國小高年級第三學習階段英語文領綱：飲食營養、身體症狀與就醫建議）',
      examScopeTag: '六年級下學期第一次段考／健康照護對話與可數不可數名詞頂標核心',
      versions: [
        {
          pub: '康軒版 Wonder World',
          unitTopic: 'What’s Wrong? & At the Clinic 以保健室與診所看診對話切入常見身體不適症狀',
          focus: '詢問病情雙句型 What’s wrong (with you)? ＝ What’s the matter (with you)? 與 have + a + 單數症狀名詞（have a fever／cold／headache／toothache／stomachache／runny nose／sore throat）',
          checkTip: '遮住中文默寫 -ache 家族拼字，特別注意 stomachache（stomach + ache）與 toothache，且單數主詞 He／She 記得把 have 改為 has！'
        },
        {
          pub: '南一版 Follow Me',
          unitTopic: 'You Should Take Some Medicine 聚焦生病照護建議與日常生活健康守則',
          focus: '情態助動詞 should（應該）與 shouldn’t（不應該）後接「原形動詞」的鐵律（should see a doctor／take a rest／drink warm water；shouldn’t stay up late／eat ice cream）',
          checkTip: '檢查主詞為第三人稱單數時，should 本身不加 -s，後面的動詞也絕不加 -s（He should take a rest，絕非 takes）'
        },
        {
          pub: '翰林版 Dino / Here We Go',
          unitTopic: 'What Would You Like to Eat? 結合餐廳點餐、超市採買清單與可數／不可數食物分類',
          focus: '可數名詞複數（sandwiches、tomatoes、strawberries）與不可數飲食名詞（bread、rice、soup、beef、pork、juice、milk、tea、water）的單複數動詞與冠詞限制',
          checkTip: '記住不可數食物「三不原則」：前面不加 a／an、字尾不加 -s、單獨作主詞時視為單數搭配 is／much'
        },
        {
          pub: '何嘉仁版 Super Fun / e-Star',
          unitTopic: 'Containers & Healthy Diet 透過食譜份量表與超商購物收據，練習容器計量詞與 How much／How many',
          focus: '容器量詞結構「數字 + 容器單複數 + of + 食物」（two bowls of rice、three glasses of milk、a bottle of water、two slices of bread／pizza）與 a few／a little 辨析',
          checkTip: '當超過一份時，複數 -s 是加在「容器」上而非不可數食物上（three bottles of water，絕不可寫 three bottle of waters）！'
        },
        {
          pub: '朗文 Longman ／ 敦煌 Caves 雙語版',
          unitTopic: 'Nutrition Labels & Balanced Meals 雙語營養餐盤分析、速食菜單熱量比較與處方籤閱讀',
          focus: 'too much + 不可數名詞（too much sugar／fried food）對比 too many + 可數複數名詞（too many candies／cookies），結合 should 撰寫完整健康改善建議',
          checkTip: '閱讀用藥指示（Take one pill after meals three times a day）或飲食紀錄時，先圈出可數／不可數再決定用 less／fewer 或 much／many'
        }
      ],
      comparisonTitle: '身體症狀照護建議（should）與「可數 vs 不可數飲食量詞系統」核心對照表',
      comparisonHeaders: ['語法與情境向度', '關鍵結構與單複數規則', '段考標準示範例句', '最常失分的語法誤區'],
      comparisonRows: [
        [
          '詢問病情與表達症狀（have／has a...）',
          'What’s wrong (with + 受格)？＝ What’s the matter (with + 受格)？答句：主詞 + have／has + a + 症狀（fever, cold, headache, toothache, sore throat）',
          'What’s the matter with Ryan? He has a high fever and a sore throat.',
          '忘記加不定冠詞 a（誤寫 I have headache 或 have cold）；或 with 後面誤放主格（應寫 What’s wrong with him / her? 而非 with he）'
        ],
        [
          '醫療與保健建議（should／shouldn’t + V）',
          '肯定：主詞 + should + 原形動詞；否定：主詞 + shouldn’t + 原形動詞；疑問：Should + 主詞 + 原形動詞？',
          'You have a toothache. You should see a dentist, and you shouldn’t eat too much candy.',
          '把牙痛誤配 see a doctor 而漏看更精準的 see a dentist；或在 should 後誤加 to（should to rest ✗）或三單 -s（should rests ✗）'
        ],
        [
          '可數複數 vs 不可數飲食與數量詞',
          '可數複數配 many／a few／some／too many；不可數名詞配 much／a little／some／too much（some 與 a lot of 兩者皆可接）',
          'Don’t drink too much cola! Eat a few apples and drink a little warm milk before bed.',
          '把英文不可數的 **bread（麵包）、rice（米飯）、soup（湯）、meat／beef／pork（肉類）** 用中文習慣當成可數，誤寫 two breads 或 many soups'
        ],
        [
          '容器計量單位（a ... of ...）與單複數動詞',
          'a cup of tea／coffee、a glass of milk／juice、a bowl of soup／noodles、a bottle of water、a piece／slice of cake／bread、a plate of dumplings',
          'There are two bowls of beef noodles and a glass of apple juice on the table.',
          '計量片語當主詞時，動詞單複數看「容器」而非內容物：Two glasses of milk **are**（不是 is！）sixty dollars.'
        ]
      ],
      infographicFlow: [
        '┌────────────────────────────────────────────────────────────────────────┐',
        '│ 【病情與飲食雙線審題】                                                    │',
        '│  詢問狀況：What\'s wrong / What\'s the matter (with him/her)?            │',
        '└──────────────────┬──────────────────────────────────┬──────────────────┘',
        '                   ▼                                  ▼',
        '┌───────────────────────────────────┐ ┌──────────────────────────────────┐',
        '│ 【症狀與建議線】                   │ │ 【飲食與量詞線】                  │',
        '│ have/has + a + fever/headache/cold│ │ 可數複數：many / a few / -s      │',
        '│ 建議：should / shouldn\'t + 原形 V │ │ 不可數：much / a little / 無 -s  │',
        '│ 牙痛找 dentist；發燒多休息喝溫水   │ │ 計量：two bowls/glasses of + 食物│',
        '└───────────────────────────────────┘ └──────────────────────────────────┘'
      ].join('\n'),
      topStandardStrategy: [
        '**第一招：症狀「a 冠詞不離身」與受格代名詞檢核**：國小階段必考的七大常見病症——have **a** cold（感冒）、have **a** fever（發燒）、have **a** headache（頭痛）、have **a** toothache（牙痛）、have **a** stomachache（胃痛／肚子痛）、have **a** sore throat（喉嚨痛）、have **a** runny nose（流鼻水）——全部都要加冠詞 **a**！同時注意問句 What’s wrong with **him / her / them**? 介系詞 with 後面一律接「受格」，答句再轉回主格 He / She / They。',
        '**第二招：不可數飲食「四大類記憶法」破除中文直譯盲點**：把常考不可數食物分成四類一次鎖死：① **液體飲品**（water、milk、juice、tea、coffee、cola、soup）；② **主食烘焙與米麵原料**（rice、bread、toast、flour；注意 noodles 與 dumplings 常以複數出現，為可數！）；③ **肉類總稱**（meat、beef、pork、chicken 當雞肉講時、fish 當魚肉講時）；④ **調味粉末與甜品**（sugar、salt、butter、cheese、ice cream、chocolate）。凡屬這四類，一律用 How much / too much / a little！',
        '**第三招：容器量詞「複數跟著容器走、動詞也看容器數」**：遇到需要計數不可數食物時，請出容器當橋樑——一片吐司 a slice of toast → 三片吐司 **three slices of toast**（toast 永遠不加 es！）；一碗湯 a bowl of soup → 兩碗湯 **two bowls of soup**。若考 There is / There are，直接看緊接在後的第一個容器是單數還是複數（There **are** three bottles of water. / There **is** a bowl of noodles.）。',
        '**第四招：看診處方籤與餐廳點餐閱讀「加減法與條件過濾」**：段考素養題常給出藥袋標示（如 Take two pills after breakfast and dinner for 3 days → 每天 2 餐 × 每次 2 顆 × 3 天 = 共 12 顆）或餐廳套餐優惠（如點主餐加點飲料折 10 元），作答時務必把英文數詞（one、two、twice、half price）轉成阿拉伯數字列式驗算，避免心算漏乘。'
      ]
    },
    gaps: [
      {
        title: '詢問身體狀況（What’s wrong／What’s the matter）、常見病症與 should／shouldn’t 照護建議',
        body: '關心他人身體不適時，最道地的兩個等義問句是 **What’s wrong?**（怎麼了？）與 **What’s the matter?**；若要指定詢問某人，在句尾加上 **with + 人名或受格代名詞**（me、you、him、her、us、them），例如：What’s wrong with Leo? ＝ What’s the matter with him?\n回答病情時使用「**主詞 + have／has + a + 身體症狀**」：\n- **-ache 疼痛家族**：**have a headache**（頭痛）、**have a toothache**（牙痛）、**have a stomachache**（肚子痛／胃痛）、have a backache（背痛）、have an earache（耳朵痛，注意 ear 母音開頭用 an！）。\n- **感冒發炎家族**：**have a cold**（感冒）、**have a fever**（發燒）、**have a sore throat**（喉嚨痛）、**have a runny nose**（流鼻水）、have a cough（咳嗽）。\n給予健康建議時，使用情態助動詞 **should**（應該）與否定 **shouldn’t**（= should not，不應該），後面不論主詞是誰，**一律接原形動詞（V原形）**：\n- 發燒感冒：You **should see a doctor**（看醫生）、**take some medicine**（吃藥）、**drink warm water**（喝溫開水）、**get some rest** / **stay in bed**（多休息）；You **shouldn’t stay up late**（熬夜）。\n- 牙痛與腸胃痛：He **should see a dentist**（看牙醫）and brush his teeth after meals; he **shouldn’t eat too much candy** or drink iced drinks.'
      },
      {
        title: '可數與不可數飲食名詞、數量形容詞（many／much／a few／a little）與容器量詞精解',
        body: '英語飲食單字依能否直接以個體計數分為兩大系統：\n1. **可數食物（Countable Nouns）**：有單複數變化，複數常見 apple → apples、egg → eggs、cookie → cookies、hamburger → hamburgers、**sandwich → sandwiches**（ch 加 es）、**tomato → tomatoes**（加 es）、**strawberry → strawberries**（去 y 加 ies），以及習慣用複數的 **noodles**（麵條）、**dumplings**（水餃）、French fries（薯條）。詢問數量用 **How many**，修飾「少許幾個」用 **a few**，修飾「太多」用 **too many**。\n2. **不可數食物（Uncountable Nouns）**：沒有複數型（字尾絕不加 -s），前面不可直接加 a／an 或數字，單獨作主詞時搭配單數動詞 **is**。必背字彙包含：**bread**（麵包）、**rice**（米飯）、**soup**（湯）、**pork**（豬肉）、**beef**（牛肉）、**juice**（果汁）、**milk**（牛奶）、**water**（水）、**tea**（茶）、**sugar**（糖）、**fried food**（油炸食物）。詢問份量或價錢用 **How much**，修飾「一點點」用 **a little**，修飾「太多」用 **too much**。（註：some 與 a lot of 可同時接可數複數與不可數名詞！）\n3. **容器計量片語（Containers）**：計算不可數或整份食物時，使用「**數字 + 容器（單／複數）+ of + 食物**」，例如：a **bowl** of soup / noodles（一碗湯／麵）、two **glasses** of milk / juice（兩玻璃杯牛奶／果汁）、three **bottles** of water（三瓶水）、a **cup** of hot tea（一杯熱茶）、two **slices** of bread / pizza（兩片麵包／披薩）、a **piece** of cake（一塊蛋糕）、a **plate** of dumplings（一盤水餃）。'
      }
    ],
    qs: [
      ...group('看診對話與情態助動詞 should 精準應用', 'What’s the matter + 受格、症狀冠詞與 should + 原形動詞', [
        {
          k: '選擇',
          stem: 'A: What’s the matter with ______? She looks pale.  B: She ______ a terrible toothache, so she ______ see a dentist right away and shouldn’t ______ sweet snacks.',
          opts: [
            'she ; have ; should ; eats',
            'her ; has ; should ; eat',
            'her ; has a ; shoulds ; eating',
            'she ; has ; shouldn’t ; to eat'
          ],
          a: 'B. her ; has ; should ; eat',
          hint: '介系詞 with 後接代名詞受格；主詞 She 配 has；should 與 shouldn’t 後面都必須接原形動詞。',
          steps: [
            '第一格：介系詞 with 後方必須使用受格代名詞 her（代表後面提到的 She），刪去使用主格 she 的 A 與 D。',
            '第二格：主詞 She 為第三人稱單數，題幹後面已有冠詞 a（a terrible toothache），故動詞直接填 has（C 的 has a 會造成 a a 重複）。',
            '第三格與第四格：情態助動詞 should 本身絕不加 -s（刪去 C 的 shoulds），且 should 與 shouldn’t 後方都必須接原形動詞 see 與 eat。',
            '四格依序為 her ; has ; should ; eat，完全正確為 B。'
          ],
          why: '一次整合「with + 受格」、「三單 has + a + 症狀」與「should／shouldn’t + 原形動詞」三大句構，是段考文法選擇最具代表性的高鑑別題。',
          verify: '朗讀全句：What’s the matter with her? She has a terrible toothache, so she should see a dentist right away and shouldn’t eat sweet snacks. 流暢無誤。',
          trap: '看後面寫 She looks pale 就順手在第一格填主格 she，忽略前面有介系詞 with。',
          more: '若症狀換成「耳朵痛 earache」，冠詞要用 a 還是 an？（答：an，He has an earache.）',
          where: '本單元「詢問身體狀況、常見病症與 should／shouldn’t 照護建議」。',
          needs: ['What’s the matter', 'should see a dentist'],
          check: 'true'
        },
        {
          k: '改錯',
          stem: 'Find the TWO mistakes and correct them: "Kevin has fever today, so he shouldn’t goes to the swimming pool."',
          a: 'has fever → has a fever；goes → go（正確全句：Kevin has a fever today, so he shouldn’t go to the swimming pool.）',
          hint: '檢查「發燒」片語是否漏掉不定冠詞，以及助動詞 shouldn’t 後方的動詞型態。',
          steps: [
            '第一處錯誤：英文表達「發燒」固定為 have / has a fever，單數症狀名詞 fever 前面不可漏掉不定冠詞 a，故 has fever 應改為 has a fever。',
            '第二處錯誤：shouldn’t（= should not）是情態助動詞，後方不論主詞是否為第三人稱單數 Kevin（he），動詞一律維持原形 go，不可寫成 goes。',
            '檢查連接詞 so 表因果關係（「因為今天發燒，所以不應該去游泳池」），語意完全合理。',
            '整合兩處修正：補上冠詞 a，並把 goes 還原為 go。'
          ],
          why: '臺灣學生受中文「他發燒了」無量詞習慣影響，寫作與改錯時最常漏掉 have a fever / have a cold 中間的 a。',
          verify: '核對同家族片語：has a cold、has a headache、has a sore throat 全部都有 a ✔；shouldn’t + go 原形 ✔。',
          trap: '只改出 shouldn’t go，卻沒發現前半句 has fever 少了關鍵的 a。',
          more: '若改為給肯定建議「他應該吃藥並待在床上休息」，英文怎麼寫？（答：He should take some medicine and stay in bed.）',
          where: '本單元「症狀 a 冠詞不離身」與「should／shouldn’t + 原形動詞」。',
          needs: ['have a fever', 'shouldn’t'],
          check: 'true'
        }
      ]),
      ...group('可數不可數飲食容器與營養菜單素養題組', 'too much/too many、容器複數與菜單金額處方計算', [
        {
          k: '選擇',
          stem: 'Doctor Wang says, "Don’t eat ______ fried food or drink ______ sugary drinks. You can eat ______ tomatoes and drink two ______ of warm water every morning."',
          opts: [
            'too many ; too much ; a little ; bottle',
            'too much ; too many ; a few ; bottles',
            'too much ; too much ; a few ; waters',
            'a few ; a little ; too many ; glass'
          ],
          a: 'B. too much ; too many ; a few ; bottles',
          hint: '逐一判斷四個名詞的可數性：fried food（不可數）、sugary drinks（字尾有 s 可數複數）、tomatoes（可數複數）、two + 容器複數。',
          steps: [
            '第一格：fried food（油炸食物）為不可數名詞，表達「太多」必須用 too much（刪去 A、D）。',
            '第二格：sugary drinks（含糖飲料，這裡指一杯杯／一罐罐飲料且字尾有 -s）為可數複數名詞，「太多」必須用 too many（刪去 C）。',
            '第三格：tomatoes（番茄，複數加 -es）為可數複數，「幾個、一些」搭配 a few。',
            '第四格：前面有數字 two（兩……），不可數的 water 不能加 s，複數必須加在容器 bottle 上變成 two bottles of warm water，故選 B。'
          ],
          why: '把 too much / too many、a few / a little 與容器量詞單複數合在一句醫囑裡，能徹底檢驗學生對名詞可數性的實戰判別力。',
          verify: '配對檢查：too much + fried food（不可數✔）、too many + drinks（複數✔）、a few + tomatoes（複數✔）、two bottles of water（容器複數✔）。',
          trap: '看到 drink 就以為一定是液體不可數而誤選 C（too much），沒看清楚題目寫的是複數名詞 sugary drinks！',
          more: '如果要說「在紅茶裡只加一點點糖」，「一點點糖」英文怎麼說？（答：a little sugar）',
          where: '本單元「可數與不可數飲食名詞、數量形容詞與容器量詞精解」。',
          needs: ['fried food', 'too much', 'a few'],
          check: 'true'
        },
        {
          k: '閱讀',
          stem: 'Read the Healthy Cafe Menu & Note: [1 bowl of beef noodles: NTD 110 / 1 turkey sandwich: NTD 65 / 1 slice of lemon pie: NTD 55 / 1 glass of fresh milk: NTD 40. Combo Deal: Order any main dish (noodles or sandwich) + milk, save NTD 15!] Mia has a mild sore throat, so the doctor told her not to eat dry toast or pies. She orders one bowl of beef noodles and two glasses of fresh milk for her mom and herself. How much does Mia pay?',
          opts: [
            'NTD 190',
            'NTD 175',
            'NTD 160',
            'NTD 135'
          ],
          a: 'B. NTD 175',
          hint: 'Mia 點了 1 碗牛肉麵（主餐）和 2 杯鮮奶；注意 1 份主餐配 1 杯鮮奶可折抵 15 元，第 2 杯鮮奶維持原價！',
          steps: [
            '計算原價總額：1 碗牛肉麵（NTD 110）+ 2 杯鮮奶（NTD 40 × 2 = NTD 80）= NTD 190。',
            '檢視套餐優惠條件（Combo Deal）：點任一主餐（beef noodles）加鮮奶（milk）可省 NTD 15；因為 Mia 只點了 1 份主餐，只能組成 1 組套餐折抵 1 次 NTD 15。',
            '扣除折扣：NTD 190 − NTD 15 = NTD 175。',
            '核對選項，NTD 175 對應 B。'
          ],
          why: '結合容器量詞（one bowl of、two glasses of）、醫囑條件過濾與真實餐廳套餐折扣計算，完全對齊國中會考與國小頂標素養閱讀題型。',
          verify: '拆組驗算：（牛肉麵 110 + 第一杯鮮奶 40 − 套餐折 15）= 135 元；加上第二杯單點鮮奶 40 元 → 135 + 40 = 175 元 ✔。',
          trap: 'A（190 元）忘記扣掉套餐優惠 15 元；C（160 元）誤把兩杯鮮奶都扣了 15 元（忘記只有一碗主餐）。',
          more: '為什麼 Mia 沒有點 a slice of lemon pie？（答：Because she has a mild sore throat, and the doctor told her not to eat pies.）',
          where: '本單元「容器計量片語」與「餐廳點餐閱讀加減法與條件過濾」。',
          needs: ['sore throat', 'glasses'],
          check: '110+40*2-15===175'
        }
      ])
    ]
  },
};
