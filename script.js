// グローバル変数
let quizData = [];
let currentCategory = '';
let currentQuestionIndex = 0;
let currentCategoryQuestions = [];
let userAnswers = [];
let allResults = [];

// 初期化
document.addEventListener('DOMContentLoaded', () => {
    loadQuizData();
    setupEventListeners();
});

// クイズデータの読み込み
async function loadQuizData() {
    try {
        // カテゴリと対応するJSONファイルのマッピング
        const categoryToFile = {
            '社会人マナー': 'adult_quiz_data.json',
            '職場マナー': 'usiness_quiz_data.json',
            '大人のマナー': 'dult_quiz_data.json',
            '中学生の常識': 'unior_quiz_data.json'
        };

        quizData = [];
        for (const [category, filename] of Object.entries(categoryToFile)) {
            const response = await fetch(`json/${filename}`);
            const data = await response.json();
            quizData.push(...data);
        }
    } catch (error) {
        console.error('クイズデータの読み込みに失敗しました:', error);
    }
}

// イベントリスナーの設定
function setupEventListeners() {
    // カテゴリボタン
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const category = e.currentTarget.dataset.category;
            startQuiz(category);
        });
    });

    // 次へボタン
    document.getElementById('nextBtn').addEventListener('click', nextQuestion);

    // リスタートボタン
    document.getElementById('restartBtn').addEventListener('click', restartGame);
}

// クイズ開始
function startQuiz(category) {
    currentCategory = category;
    currentQuestionIndex = 0;
    userAnswers = [];
    allResults = [];

    // 選択されたカテゴリのクイズを取得
    const categoryData = quizData.find(item => item.category === category);
    if (categoryData) {
        currentCategoryQuestions = categoryData.questions;
        showScreen('quizScreen');
        displayQuestion();
    }
}

// 画面表示の切り替え
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

// クイズ問題の表示
function displayQuestion() {
    if (currentQuestionIndex >= currentCategoryQuestions.length) {
        showFinalResult();
        return;
    }

    const question = currentCategoryQuestions[currentQuestionIndex];
    
    // ヘッダー更新
    document.getElementById('categoryTitle').textContent = currentCategory;
    document.getElementById('questionNumber').textContent = 
        `問題 ${currentQuestionIndex + 1}/${currentCategoryQuestions.length}`;

    // 問題文表示
    document.getElementById('questionText').textContent = question.question;

    // 選択肢表示
    const optionsContainer = document.getElementById('optionsContainer');
    optionsContainer.innerHTML = '';

    question.options.forEach((option, index) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.textContent = option;
        btn.dataset.index = index;
        btn.addEventListener('click', () => selectAnswer(index, question));
        optionsContainer.appendChild(btn);
    });
}

// 回答選択
function selectAnswer(selectedIndex, question) {
    // ボタンを無効化
    document.querySelectorAll('.option-btn').forEach(btn => {
        btn.disabled = true;
    });

    // 選択肢のボタンに色付け
    const buttons = document.querySelectorAll('.option-btn');
    const isCorrect = selectedIndex === question.answer;

    buttons.forEach((btn, index) => {
        if (index === question.answer) {
            btn.classList.add('correct');
        } else if (index === selectedIndex && !isCorrect) {
            btn.classList.add('incorrect');
        }
    });

    // 結果を保存
    userAnswers.push({
        questionIndex: currentQuestionIndex,
        selectedIndex: selectedIndex,
        isCorrect: isCorrect
    });

    allResults.push({
        question: question.question,
        selectedOption: question.options[selectedIndex],
        correctOption: question.options[question.answer],
        isCorrect: isCorrect,
        comment: isCorrect ? question.comment_correct : question.comment_incorrect
    });

    // 結果画面を表示
    setTimeout(() => {
        showResultScreen(question, selectedIndex, isCorrect);
    }, 800);
}

// 結果画面の表示
function showResultScreen(question, selectedIndex, isCorrect) {
    showScreen('resultScreen');

    // 次へボタンのテキストを更新
    const nextBtn = document.getElementById('nextBtn');
    nextBtn.textContent = currentQuestionIndex === currentCategoryQuestions.length - 1 ? '結果発表' : '次の問題へ';

    const resultDetail = document.getElementById('resultDetail');
    resultDetail.innerHTML = '';

    const resultDiv = document.createElement('div');
    resultDiv.className = 'result-question';

    const statusSpan = document.createElement('span');
    statusSpan.className = `result-status ${isCorrect ? 'correct' : 'incorrect'}`;
    statusSpan.textContent = isCorrect ? '正解' : '不正解';

    const questionH4 = document.createElement('h4');
    questionH4.textContent = question.question;

    const commentDiv = document.createElement('div');
    commentDiv.className = 'result-comment';
    commentDiv.textContent = isCorrect ? 
        question.comment_correct : 
        question.comment_incorrect;

    resultDiv.appendChild(statusSpan);
    resultDiv.appendChild(questionH4);
    resultDiv.appendChild(commentDiv);

    if (!isCorrect) {
        const correctAnswerDiv = document.createElement('div');
        correctAnswerDiv.className = 'correct-answer';
        correctAnswerDiv.innerHTML = `<strong>正解:</strong> ${question.options[question.answer]}`;
        resultDiv.appendChild(correctAnswerDiv);
    }

    resultDetail.appendChild(resultDiv);
}

// 次の問題へ
function nextQuestion() {
    currentQuestionIndex++;
    
    if (currentQuestionIndex >= currentCategoryQuestions.length) {
        showFinalResult();
    } else {
        showScreen('quizScreen');
        displayQuestion();
    }
}

// 最終結果の表示
function showFinalResult() {
    showScreen('finalScreen');

    // スコア計算
    const correctCount = userAnswers.filter(answer => answer.isCorrect).length;
    const totalCount = userAnswers.length;
    const percentage = Math.round((correctCount / totalCount) * 100);

    // スコア表示
    document.getElementById('scoreNumber').textContent = `${correctCount}/${totalCount}`;
    document.getElementById('scorePercentage').textContent = `${percentage}%`;

    // コメント生成
    const comment = generateScoreComment(percentage);
    document.getElementById('scoreComment').textContent = comment;
}

// スコアに基づくコメント生成
function generateScoreComment(percentage) {
    if (percentage === 100) {
        return '🎉 完璧です！全問正解おめでとうございます！あなたは真のクイズマスターです。素晴らしい成績ですね。';
    } else if (percentage >= 80) {
        return '🌟 素晴らしい成績です！ほぼ完璧に近い結果ですね。あと少しで完全制覇です。';
    } else if (percentage >= 60) {
        return '👍 良好な成績です！基本的な知識はしっかり身についていますね。継続は力なり！';
    } else if (percentage >= 40) {
        return '📚 まあまあの成績です。もう少し復習すれば、さらに上達しますよ。頑張りましょう。';
    } else if (percentage >= 20) {
        return '💪 頑張りましたね。これからの学習に期待します！もう一度チャレンジしてみてください。';
    } else {
        return '🔄 もう一度チャレンジしてみてください。次は頑張りましょう！失敗は成功の母です。';
    }
}

// ゲーム再開
function restartGame() {
    currentCategory = '';
    currentQuestionIndex = 0;
    userAnswers = [];
    allResults = [];
    currentCategoryQuestions = [];
    showScreen('topScreen');
}