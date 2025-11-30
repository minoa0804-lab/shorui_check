// チェックルール定義ファイル

// 正しい罪名のリスト（刑法犯の正式な罪名）
const validCrimeNames = [
    '窃盗罪',
    '強盗罪',
    '詐欺罪',
    '恐喝罪',
    '横領罪',
    '業務上横領罪',
    '背任罪',
    '傷害罪',
    '暴行罪',
    '脅迫罪',
    '殺人罪',
    '現住建造物等放火罪',
    '非現住建造物等放火罪',
    '器物損壊罪',
    '建造物侵入罪',
    '住居侵入罪',
    '公務執行妨害罪',
    '賭博罪',
    '私文書偽造罪',
    '公文書偽造罪',
    '通貨偽造罪',
    '公然わいせつ罪',
    '名誉毀損罪',
    '侮辱罪',
    '偽計業務妨害罪',
    '威力業務妨害罪'
];

// 間違った罪名（通称名や誤り）
const invalidCrimeNames = [
    '万引き',
    '喧嘩',
    '交通事故',
    'スピード違反',
    '駐車違反',
    'いじめ',
    'ストーカー',
    '迷惑行為',
    '不法侵入',
    'ケンカ',
    '無免許運転',
    '飲酒運転',
    '器物破損'
];

// 警察署のリスト（高松管内）
const policeStations = [
    '高松北',
    '高松南',
    '高松東',
    '高松西'
];

// 検察庁のリスト
const validProsecutor = '高松'; // 正しい検察庁

// 間違った検察庁のリスト
const invalidProsecutors = [
    '東京',
    '大阪',
    '名古屋',
    '福岡',
    '札幌',
    '仙台',
    '広島',
    '神戸',
    '京都',
    '岡山'
];

// 苗字のリスト
const surnames = [
    '田中', '鈴木', '佐藤', '高橋', '渡辺', '伊藤', '山本', '中村', '小林', '加藤',
    '吉田', '山田', '佐々木', '山口', '松本', '井上', '木村', '林', '斎藤', '清水',
    '森', '池田', '橋本', '山崎', '阿部', '石川', '中島', '前田', '藤田', '後藤'
];

// 名前のリスト
const givenNames = [
    '太郎', '次郎', '三郎', '一郎', '健一', '誠', '勇', '明', '裕', '剛',
    '花子', '美咲', '愛', 'さくら', '陽子', '恵', '優子', '真由美', '京子', '千代'
];

// 住所のリスト（市町村まで）
const addresses = [
    '香川県高松市',
    '香川県丸亀市',
    '香川県坂出市',
    '香川県善通寺市',
    '香川県観音寺市',
    '香川県さぬき市',
    '香川県東かがわ市',
    '香川県三豊市',
    '不定'
];

// 年号のリスト
const eraNames = [
    { name: '昭和', startYear: 1926, endYear: 1989 },
    { name: '平成', startYear: 1989, endYear: 2019 },
    { name: '令和', startYear: 2019, endYear: 9999 }
];

// 現在の年号を取得
function getCurrentEra() {
    const currentYear = new Date().getFullYear();
    return eraNames.find(era => currentYear >= era.startYear && currentYear < era.endYear);
}

// 現在の和暦年を取得
function getCurrentJapaneseYear() {
    const currentYear = new Date().getFullYear();
    const currentEra = getCurrentEra();
    return currentYear - currentEra.startYear + 1;
}

// 年齢範囲の定義
const ageRanges = {
    invalid1: { min: 1, max: 10 },      // 間違い：幼児
    valid: { min: 20, max: 100 },       // 正解：成人
    invalid2: { min: 200, max: 300 }    // 間違い：異常値
};

// チェック関数
const checkRules = {
    // 日付チェック（年号と年が現在と一致するか）
    checkDate: function(dateString) {
        const currentEra = getCurrentEra();
        const currentJapaneseYear = getCurrentJapaneseYear();
        const expectedDate = `${currentEra.name}${currentJapaneseYear}年`;
        
        return dateString.includes(expectedDate);
    },

    // 検察庁チェック（高松であるか）
    checkProsecutor: function(prosecutor) {
        return prosecutor === validProsecutor;
    },

    // 罪名チェック（正式な罪名であるか）
    checkCrime: function(crime) {
        return validCrimeNames.includes(crime);
    },

    // 年齢チェック（20～100歳の範囲内か）
    checkAge: function(age) {
        const ageNum = parseInt(age);
        return ageNum >= ageRanges.valid.min && ageNum <= ageRanges.valid.max;
    },

    // 書類全体の正誤判定
    isDocumentValid: function(document) {
        return this.checkDate(document.date) &&
               this.checkProsecutor(document.prosecutor) &&
               this.checkCrime(document.crime) &&
               this.checkAge(document.age);
    }
};
