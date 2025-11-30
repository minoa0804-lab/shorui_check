// ゲームメインロジック

class DocumentCheckGame {
    constructor() {
        this.gameTime = 60; // ゲーム時間（秒）
        this.timeRemaining = this.gameTime;
        this.processedCount = 0;
        this.correctCount = 0;
        this.wrongCount = 0;
        this.currentDocument = null;
        this.isGameRunning = false;
        this.timerInterval = null;
        this.isProcessing = false;
        this.isFirstDocument = false;
        this.wrongDetails = [];
        
        this.initializeElements();
        this.attachEventListeners();
    }

    initializeElements() {
        // UI要素の取得
        this.timeDisplay = document.getElementById('time');
        this.countDisplay = document.getElementById('count');
        this.startScreen = document.getElementById('start-screen');
        this.gameOverScreen = document.getElementById('game-over');
        this.startBtn = document.getElementById('start-btn');
        this.restartBtn = document.getElementById('restart-btn');
        this.acceptBtn = document.getElementById('accept-btn');
        this.rejectBtn = document.getElementById('reject-btn');

        // 書類要素（存在確認を厳密に）
        this.dateElement = document.getElementById('date');
        this.prosecutorElement = document.getElementById('prosecutor');
        this.policeElement = document.getElementById('police');
        this.crimeElement = document.getElementById('crime');
        this.nameElement = document.getElementById('name');
        this.ageElement = document.getElementById('age');
        this.addressElement = document.getElementById('address');

        const required = [
            this.timeDisplay, this.countDisplay, this.startScreen, this.gameOverScreen,
            this.startBtn, this.restartBtn, this.acceptBtn, this.rejectBtn,
            this.dateElement, this.prosecutorElement, this.policeElement,
            this.crimeElement, this.nameElement, this.ageElement, this.addressElement
        ];
        const missing = required.some(el => !el);
        if (missing) {
            this.logError(new Error('必要なDOMが見つかりません。index.htmlを開いてください。'), 'initializeElements');
        }
    }

    attachEventListeners() {
        this.startBtn.addEventListener('click', () => this.startGame());
        this.restartBtn.addEventListener('click', () => this.restartGame());
        this.acceptBtn.addEventListener('click', () => this.handleAccept());
        this.rejectBtn.addEventListener('click', () => this.handleReject());
    }

    startGame() {
        this.startScreen.classList.add('hidden');
        this.isGameRunning = true;
        this.timeRemaining = this.gameTime;
        this.processedCount = 0;
        this.correctCount = 0;
        this.wrongCount = 0;
        this.isFirstDocument = true;
        this.isProcessing = false;
        
        this.updateDisplay();
        this.generateNewDocument();
        this.startTimer();
    }

    startTimer() {
        this.timerInterval = setInterval(() => {
            this.timeRemaining--;
            this.updateDisplay();
            
            if (this.timeRemaining <= 0) {
                this.endGame();
            }
        }, 1000);
    }

    endGame() {
        this.isGameRunning = false;
        clearInterval(this.timerInterval);
        
        // 結果を表示
        document.getElementById('final-count').textContent = this.processedCount;
        document.getElementById('correct-count').textContent = this.correctCount;
        document.getElementById('wrong-count').textContent = this.wrongCount;
        // 誤判定解説の表示
        const list = document.getElementById('wrong-list');
        if (list) {
            list.innerHTML = '';
            this.wrongDetails.forEach((d, i) => {
                const li = document.createElement('li');
                li.textContent = `${i + 1}. ${d}`;
                list.appendChild(li);
            });
        }
        
        this.gameOverScreen.classList.remove('hidden');
    }

    restartGame() {
        this.gameOverScreen.classList.add('hidden');
        this.startGame();
    }

    updateDisplay() {
        // 60秒を8:30～17:25（535分 = 8時間55分）にマッピング
        const totalMinutes = 535; // 8:30から17:25まで
        const elapsedSeconds = this.gameTime - this.timeRemaining;
        const elapsedMinutes = Math.floor((elapsedSeconds / this.gameTime) * totalMinutes);
        
        const startHour = 8;
        const startMinute = 30;
        const totalStartMinutes = startHour * 60 + startMinute;
        const currentTotalMinutes = totalStartMinutes + elapsedMinutes;
        
        const currentHour = Math.floor(currentTotalMinutes / 60);
        const currentMinute = currentTotalMinutes % 60;
        
        this.timeDisplay.textContent = `${currentHour}:${currentMinute.toString().padStart(2, '0')}`;
        this.countDisplay.textContent = this.processedCount;
    }

    generateNewDocument() {
        const doc = {};
        try {
        const shouldBeValid = Math.random() < 0.7; // 受理されるべき書類の比率 70%

        if (shouldBeValid) {
            // 正しい日付などを生成
            const currentEra = getCurrentEra();
            const currentJapaneseYear = getCurrentJapaneseYear();
            const month = Math.floor(Math.random() * 12) + 1;
            const day = Math.floor(Math.random() * 28) + 1;
            doc.date = `${currentEra.name}${currentJapaneseYear}年${month}月${day}日`;
            doc.prosecutor = validProsecutor;
            doc.crime = validCrimeNames[Math.floor(Math.random() * validCrimeNames.length)];
            doc.age = Math.floor(Math.random() * (ageRanges.valid.max - ageRanges.valid.min + 1)) + ageRanges.valid.min;
        } else {
            // 誤りを入れるフィールドを 1～2 個選択
            const errorFields = ['date', 'prosecutor', 'crime', 'age'];
            const errorsToInsert = Math.floor(Math.random() * 2) + 1;
            const chosenErrors = [];
            while (chosenErrors.length < errorsToInsert) {
                const f = errorFields[Math.floor(Math.random() * errorFields.length)];
                if (!chosenErrors.includes(f)) chosenErrors.push(f);
            }
            // 一旦正しい値
            const currentEra = getCurrentEra();
            const currentJapaneseYear = getCurrentJapaneseYear();
            const month = Math.floor(Math.random() * 12) + 1;
            const day = Math.floor(Math.random() * 28) + 1;
            doc.date = `${currentEra.name}${currentJapaneseYear}年${month}月${day}日`;
            doc.prosecutor = validProsecutor;
            doc.crime = validCrimeNames[Math.floor(Math.random() * validCrimeNames.length)];
            doc.age = Math.floor(Math.random() * (ageRanges.valid.max - ageRanges.valid.min + 1)) + ageRanges.valid.min;

            // 誤り上書き
            chosenErrors.forEach(field => {
                switch (field) {
                    case 'date': {
                        const errorType = Math.floor(Math.random() * 3);
                        if (errorType === 0) {
                            const y = Math.floor(Math.random() * 64) + 1;
                            doc.date = `昭和${y}年${month}月${day}日`;
                        } else if (errorType === 1) {
                            const y = Math.floor(Math.random() * 31) + 1;
                            doc.date = `平成${y}年${month}月${day}日`;
                        } else {
                            const futureYear = getCurrentJapaneseYear() + Math.floor(Math.random() * 10) + 1;
                            doc.date = `令和${futureYear}年${month}月${day}日`;
                        }
                        break;
                    }
                    case 'prosecutor':
                        doc.prosecutor = invalidProsecutors[Math.floor(Math.random() * invalidProsecutors.length)];
                        break;
                    case 'crime':
                        doc.crime = invalidCrimeNames[Math.floor(Math.random() * invalidCrimeNames.length)];
                        break;
                    case 'age': {
                        const rangeType = Math.random() < 0.5 ? 'invalid1' : 'invalid2';
                        const r = ageRanges[rangeType];
                        doc.age = Math.floor(Math.random() * (r.max - r.min + 1)) + r.min;
                        break;
                    }
                }
            });
        }

        // チェック対象外
        doc.police = policeStations[Math.floor(Math.random() * policeStations.length)];
        doc.name = this.generateName();
        doc.address = addresses[Math.floor(Math.random() * addresses.length)];

        this.currentDocument = doc;
        this.displayDocument(doc);
        } catch (e) {
            this.logError(e, 'generateNewDocument');
        }
    }

    generateName() {
        const surname = surnames[Math.floor(Math.random() * surnames.length)];
        const givenName = givenNames[Math.floor(Math.random() * givenNames.length)];
        return `${surname} ${givenName}`;
    }

    displayDocument(doc) {
        try {
            const dateEl = document.getElementById('date');
            const prosEl = document.getElementById('prosecutor');
            const policeEl = document.getElementById('police');
            const crimeEl = document.getElementById('crime');
            const nameEl = document.getElementById('name');
            const ageEl = document.getElementById('age');
            const addrEl = document.getElementById('address');

            if (!dateEl || !prosEl || !policeEl || !crimeEl || !nameEl || !ageEl || !addrEl) {
                throw new Error('書類DOMが見つかりません');
            }

            dateEl.textContent = doc.date;
            prosEl.textContent = doc.prosecutor;
            policeEl.textContent = doc.police;
            crimeEl.textContent = doc.crime;
            nameEl.textContent = doc.name;
            ageEl.textContent = doc.age;
            addrEl.textContent = doc.address;
        } catch (e) {
            this.logError(e, 'displayDocument');
        }
    }

    handleAccept() {
        if (!this.isGameRunning) return;
        if (this.isProcessing) return;
        this.isProcessing = true;
        try {
        const isValid = checkRules.isDocumentValid(this.currentDocument);
        
        if (isValid) {
            this.correctCount++;
            this.showFeedback(true);
        } else {
            this.wrongCount++;
            this.wrongDetails.push(this.buildExplanation(this.currentDocument, true));
            this.showFeedback(false);
        }
        
        this.processedCount++;
        this.updateDisplay();
        this.generateNewDocument();
        } catch (e) {
            this.logError(e, 'handleAccept');
        } finally {
            this.isProcessing = false;
        }
    }

    handleReject() {
        if (!this.isGameRunning) return;
        if (this.isProcessing) return;
        this.isProcessing = true;
        try {
        const isValid = checkRules.isDocumentValid(this.currentDocument);
        
        if (!isValid) {
            this.correctCount++;
            this.showFeedback(true);
        } else {
            this.wrongCount++;
            this.wrongDetails.push(this.buildExplanation(this.currentDocument, false));
            this.showFeedback(false);
        }
        
        this.processedCount++;
        this.updateDisplay();
        this.generateNewDocument();
        } catch (e) {
            this.logError(e, 'handleReject');
        } finally {
            this.isProcessing = false;
        }
    }

    showFeedback(isCorrect) {
        const el = document.getElementById('document');
        if (!el) return;

        if (isCorrect) {
            el.style.boxShadow = '0 0 20px 5px rgba(76, 175, 80, 0.6)';
            this.playSound('correct_answer');
        } else {
            el.style.boxShadow = '0 0 20px 5px rgba(244, 67, 54, 0.6)';
            this.playSound('wrong_answer');
        }

        setTimeout(() => {
            el.style.boxShadow = '5px 5px 15px rgba(0,0,0,0.3)';
        }, 400);
    }

    playSound(filename) {
        try {
            const audio = new Audio(filename + '.mp3');
            audio.volume = 0.5;
            audio.play().catch(e => console.log('Audio play failed:', e));
        } catch (e) {
            console.log('Sound error:', e);
        }
    }

    buildExplanation(doc, accepted) {
        try {
            // accepted=true のときは本来は返戻（無効）なのに受理してしまったケース
            // accepted=false のときは本来は受理（有効）なのに返戻してしまったケース
            const reasons = [];
            const currentEra = getCurrentEra();
            const currentJapaneseYear = getCurrentJapaneseYear();
            const expectedPrefix = `${currentEra.name}${currentJapaneseYear}年`;

            // ルール別に現在書類の状態を評価（どこが違うかを列挙）
            if (!doc.date || !doc.date.includes(expectedPrefix)) {
                reasons.push(`日付: 「${doc.date}」は現在の和暦「${expectedPrefix}」と一致しません`);
            }
            if (doc.prosecutor !== validProsecutor) {
                reasons.push(`検察庁: 「${doc.prosecutor}地方検察庁」は正しくは「${validProsecutor}地方検察庁」です`);
            }
            if (!validCrimeNames.includes(doc.crime)) {
                reasons.push(`罪名: 「${doc.crime}」は正式な罪名ではありません`);
            }
            const ageNum = parseInt(doc.age);
            if (!(ageNum >= ageRanges.valid.min && ageNum <= ageRanges.valid.max)) {
                reasons.push(`年齢: 「${doc.age}」は許容範囲（${ageRanges.valid.min}～${ageRanges.valid.max}）外です`);
            }

            const summary = accepted
                ? '受理（正解は返戻）'
                : '返戻（正解は受理）';

            if (reasons.length === 0) {
                // 逆側の誤判定の説明（ルールはすべて満たしているのに返戻した等）
                if (accepted) {
                    return `誤判定: ${summary}。この書類は不備がありました。`;
                } else {
                    return `誤判定: ${summary}。この書類は全項目が基準を満たしていました。`;
                }
            }

            return `誤判定: ${summary}。不備: ${reasons.join(' / ')}`;
        } catch (e) {
            this.logError(e, 'buildExplanation');
            return '誤判定: 詳細の生成に失敗しました';
        }
    }

    logError(error, where) {
        try {
            console.error(`[${where}]`, error);
            let panel = document.getElementById('debug-panel');
            if (!panel) {
                panel = document.createElement('div');
                panel.id = 'debug-panel';
                panel.style.position = 'fixed';
                panel.style.bottom = '10px';
                panel.style.right = '10px';
                panel.style.maxWidth = '40vw';
                panel.style.maxHeight = '30vh';
                panel.style.overflow = 'auto';
                panel.style.background = 'rgba(0,0,0,0.75)';
                panel.style.color = '#fff';
                panel.style.fontSize = '12px';
                panel.style.padding = '8px 12px';
                panel.style.borderRadius = '8px';
                panel.style.zIndex = '2000';
                document.body.appendChild(panel);
            }
            const row = document.createElement('div');
            row.textContent = `[${where}] ${error?.message || error}`;
            panel.appendChild(row);
        } catch (_) {
            // no-op
        }
    }
}

// ゲーム開始
let game;
window.addEventListener('DOMContentLoaded', () => {
    game = new DocumentCheckGame();
});
