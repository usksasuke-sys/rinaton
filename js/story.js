window.STORY = {
  title: "リナトンと霧の橋",
  saveKey: "rinaton-mist-bridge-v1",
  letter: [
    "シズク村の橋のたもとに、鉄の箱がある。",
    "開けた者に、村の灯を託す。",
    "四人の預かりを、手紙の順に重ねよ。",
    "——前の村長"
  ],
  intro: [
    { face: "rinaton", name: "リナトン", text: "ミオ、机の封を見てくれ。消印は、シズク村だ。" },
    { face: "mio", name: "ミオ", text: "霧の深い村ですね。開けます。" },
    { face: "letter", name: "届いた手紙", text: "シズク村の橋のたもとに、鉄の箱がある。開けた者に、村の灯を託す。四人の預かりを、手紙の順に重ねよ。——前の村長" },
    { face: "mio", name: "ミオ", text: "灯、ですか。宝のありかを示す地図ではなさそうです。" },
    { face: "rinaton", name: "リナトン", text: "人の足元を照らす話なら、出かける値打ちはある。行こう。" }
  ],
  ending: [
    { face: "rinaton", name: "リナトン", text: "札の順で、箱が開いた。" },
    { face: "mio", name: "ミオ", text: "中にあるのは、小さな灯と、もう一通の手紙です。" },
    { face: "letter", name: "箱の中の手紙", text: "この灯を、嵐の夜の橋に掲げよ。金はない。渡る人の足元が、村の宝だ。" },
    { face: "mio", name: "ミオ", text: "金ではなかった。それでも、渡る人には十分です。" },
    { face: "rinaton", name: "リナトン", text: "嵐の夜は、橋のたもとでこの灯を掲げればいい。ナゾは、ここで一段落だ。" }
  ],
  places: [
    {
      id: "gate",
      name: "村の門",
      person: "門番のゲン",
      face: "villager",
      accent: "#6e4a32",
      lead: "日を読む門",
      before: [
        { face: "villager", name: "門番のゲン", text: "旅の人か。この門は、看板の日を読めた者にしか開かない。" },
        { face: "rinaton", name: "リナトン", text: "言葉の指す日を、そのまま答えればよさそうだ。" }
      ],
      puzzle: {
        kind: "choice",
        prompt: "看板が指している日は、いつですか。",
        visual: "sign",
        board: "この門が指す日は、きのうのあした。同時に、あしたのきのうでもある。",
        choices: [
          { id: "yesterday", label: "きのう" },
          { id: "today", label: "きょう" },
          { id: "tomorrow", label: "あした" }
        ],
        answer: "today",
        hints: [
          "「きのうのあした」は、きのうの次の日です。",
          "「あしたのきのう」も、同じ日に戻ります。",
          "どちらも、きょうを指します。"
        ]
      },
      after: [
        { face: "villager", name: "門番のゲン", text: "きょう、か。そのとおりだ。預かりの数は 2。箱のどの位に置くかは、まだ言うまい。" },
        { face: "mio", name: "ミオ", text: "門の数、2。メモに残しました。" }
      ],
      memo: { label: "門の数", value: "2" }
    },
    {
      id: "well",
      name: "井戸端",
      person: "井戸端のハル",
      face: "villager",
      accent: "#3d6a78",
      lead: "頭と足",
      before: [
        { face: "villager", name: "井戸端のハル", text: "井戸のまわりに、にわとりとうさぎがいる。頭は合わせて 10。足は合わせて 32 本だ。" },
        { face: "mio", name: "ミオ", text: "うさぎの数が、ここの預かりになるんでしょうか。" },
        { face: "villager", name: "井戸端のハル", text: "そうだ。うさぎが何匹か、当ててみな。" }
      ],
      puzzle: {
        kind: "number",
        prompt: "うさぎは何匹いますか。",
        detail: "にわとりとうさぎがいる。頭は合わせて 10、足は合わせて 32 本。にわとりの足は 2 本、うさぎの足は 4 本。",
        answer: "6",
        unit: "匹",
        hints: [
          "うさぎの足は 4 本、にわとりの足は 2 本です。",
          "10 羽全部がにわとりなら、足は 20 本です。実際は 32 本で、12 本多いです。",
          "多い 2 本が、うさぎ 1 匹ぶんです。12÷2 で、うさぎは 6 匹。"
        ]
      },
      after: [
        { face: "villager", name: "井戸端のハル", text: "うさぎは 6 匹。その 6 が、井戸の預かりだ。" },
        { face: "mio", name: "ミオ", text: "井戸の数、6。メモに足しました。" }
      ],
      memo: { label: "井戸の数", value: "6" }
    },
    {
      id: "bakery",
      name: "パン屋",
      person: "パン屋のサク",
      face: "villager",
      accent: "#a56832",
      lead: "割れないパン",
      before: [
        { face: "villager", name: "パン屋のサク", text: "三軒にパンを届ける。割らずに渡したいんだ。" },
        { face: "rinaton", name: "リナトン", text: "半分と半個、という渡し方は、割れない個数でしか成り立たない。" }
      ],
      puzzle: {
        kind: "number",
        prompt: "最初にパンは何個ありましたか。",
        detail: "持っている個数の半分に、さらに半個を足した数を、客に渡す。パンは一度も割らない。これを 3 回くり返すと、手元は 0 個になる。",
        answer: "7",
        unit: "個",
        hints: [
          "最後に渡したあと、手元は 0 個です。終わりから逆に数えてください。",
          "0 個になる直前の手元は 1 個です。その前は 3 個です。",
          "3 個の前は 7 個。最初は 7 個です。"
        ]
      },
      after: [
        { face: "villager", name: "パン屋のサク", text: "7 個だ。パン屋の預かりも、7 にしてある。" },
        { face: "mio", name: "ミオ", text: "パンの数、7。メモしました。" }
      ],
      memo: { label: "パンの数", value: "7" }
    },
    {
      id: "bridge",
      name: "霧の橋",
      person: "橋番のトキ",
      face: "villager",
      accent: "#3e5160",
      lead: "松明一本",
      before: [
        { face: "villager", name: "橋番のトキ", text: "霧で足元が見えない。松明は一本きりだ。これを持たない者は、橋を渡れない。" },
        { face: "mio", name: "ミオ", text: "鉄の箱は、橋の向こうに見えます。先に、渡り方を解くんですね。" }
      ],
      puzzle: {
        kind: "number",
        prompt: "全員が向こう岸へ着く最短は、何分ですか。",
        detail: "渡る時間は、トキが 1 分、娘が 2 分、兄が 6 分、祖父が 8 分。橋を渡れるのは一度に二人まで。一緒のときは、遅いほうの時間だけかかる。松明は一本なので、戻るときも誰かが持って引き返す。",
        answer: "15",
        unit: "分",
        hints: [
          "松明は一本です。渡るときも、戻るときも、誰かが持っていきます。",
          "遅い二人は一緒に渡り、松明を戻すのは速い人が向いています。",
          "1 分と 2 分が渡り、1 分が戻る。6 分と 8 分が渡り、2 分が戻る。最後に 1 分と 2 分が渡る。2+1+8+2+2 で 15 分です。"
        ]
      },
      after: [
        { face: "villager", name: "橋番のトキ", text: "15 分。この時間は、預かりの数ではない。箱はまだ開かない。広場の看板を見てくれ。" },
        { face: "rinaton", name: "リナトン", text: "分はメモの数に入れない。次は広場だ。" }
      ]
    },
    {
      id: "square",
      name: "広場",
      person: "広場のリン",
      face: "villager",
      accent: "#6a4a78",
      lead: "二枚の看板",
      before: [
        { face: "villager", name: "広場のリン", text: "時計台へ続く扉は、ひとつだけだ。看板を読んで、正しいほうを選んで。" },
        { face: "mio", name: "ミオ", text: "二枚が同時に本当、ということはなさそうです。" }
      ],
      puzzle: {
        kind: "choice",
        prompt: "時計台へ続く扉は、どちらですか。",
        visual: "doors",
        doors: [
          { side: "左の看板", text: "左の扉が、時計台へ続く。" },
          { side: "右の看板", text: "ふたつの看板は、どちらも嘘だ。" }
        ],
        choices: [
          { id: "left", label: "左の扉" },
          { id: "right", label: "右の扉" }
        ],
        answer: "left",
        hints: [
          "右の看板が本当だとしたら、その看板自身の言葉とぶつかります。",
          "「どちらも嘘」が本当なら、右の看板は嘘ではあり得ません。",
          "右は嘘、左は本当。時計台へは左の扉です。"
        ]
      },
      after: [
        { face: "rinaton", name: "リナトン", text: "右が本当なら、『どちらも嘘』ではなくなる。だから右は嘘で、左が本当だ。" },
        { face: "villager", name: "広場のリン", text: "左の扉を進みなさい。夜、橋を照らすものを絶やさないように、と村長は言っていた。" }
      ]
    },
    {
      id: "clock",
      name: "時計台",
      person: "時計台のセイ",
      face: "villager",
      accent: "#2f4a6e",
      lead: "針のあいだ",
      before: [
        { face: "villager", name: "時計台のセイ", text: "塔の時計を見てくれ。時刻が分かったら、預かりの数を渡す。" },
        { face: "mio", name: "ミオ", text: "長針と短針、どちらが何を指しているかですね。" }
      ],
      puzzle: {
        kind: "choice",
        prompt: "この時計が示している時刻は、どれですか。",
        visual: "clock",
        choices: [
          { id: "630", label: "6時30分" },
          { id: "330", label: "3時30分" },
          { id: "300", label: "3時ちょうど" },
          { id: "600", label: "6時ちょうど" }
        ],
        answer: "330",
        hints: [
          "長針が 6 を指すとき、分は 30 分です。",
          "30 分のとき、短針は数字のちょうど真ん中あたりまで進みます。",
          "短針は 3 と 4 のあいだです。3時30分です。"
        ]
      },
      after: [
        { face: "villager", name: "時計台のセイ", text: "3時30分。預かりの数は、時刻そのものではない。短針が過ぎた数字、3 だ。" },
        { face: "mio", name: "ミオ", text: "塔の数、3。メモに書きました。四人の数が揃いました。" }
      ],
      memo: { label: "塔の数", value: "3" }
    },
    {
      id: "note",
      name: "宿の机",
      person: "ミオ",
      face: "mio",
      accent: "#c47b2b",
      lead: "抜けた一語",
      before: [
        { face: "mio", name: "ミオ", text: "先生、メモを清書したのですが、一語だけ空欄のままです。" },
        { face: "rinaton", name: "リナトン", text: "村に着く前の話に、その言葉は出ている。手紙を読み返せば足りる。" }
      ],
      puzzle: {
        kind: "word",
        prompt: "空欄に入る一語は何ですか。",
        detail: "託されるものだけが、抜けています。ここまでの手紙と会話に出た言葉です。",
        visual: "slip",
        slip: [
          "門の看板が指した日：きょう",
          "うさぎ：6匹",
          "パン：7個",
          "橋を渡る最短：15分",
          "時計台への扉：左",
          "時計：3時30分",
          "託されるもの：＿＿＿"
        ],
        answer: ["灯"],
        hints: [
          "村に着く前の手紙に、託すものの名前があります。",
          "金ではなく、夜の橋を照らすものです。メモの手紙を開いてください。",
          "一語で「灯」です。"
        ]
      },
      after: [
        { face: "mio", name: "ミオ", text: "灯。手紙の言葉でした。箱の札は、四人の数の並べ方だけを書いています。" },
        { face: "rinaton", name: "リナトン", text: "では、橋のたもとへ戻ろう。" }
      ]
    },
    {
      id: "box",
      name: "鉄の箱",
      person: "リナトン",
      face: "rinaton",
      accent: "#1d3e66",
      lead: "四人の位",
      before: [
        { face: "rinaton", name: "リナトン", text: "四人の数が揃った。箱の札に、位の決まりがある。" },
        { face: "mio", name: "ミオ", text: "メモの数を、札の順に並べれば開きます。" }
      ],
      puzzle: {
        kind: "number",
        prompt: "箱のダイヤルに入る四桁は何ですか。",
        detail: "メモに残した四つの数を、札の位どおりに並べてください。",
        visual: "plate",
        plate: [
          "千の位は、パン屋の数。",
          "百の位は、門の数。",
          "十の位は、塔の数。",
          "一の位は、井戸の数。"
        ],
        answer: "7236",
        hints: [
          "メモの四つの数を、札の位にそのまま置きます。",
          "千の位がパンの 7、百の位が門の 2、十の位が塔の 3、一の位が井戸の 6 です。",
          "並びは 7236 です。"
        ]
      },
      after: [
        { face: "mio", name: "ミオ", text: "7236。ダイヤルが、回りました。" }
      ]
    }
  ]
};
