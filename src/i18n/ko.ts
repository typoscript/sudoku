import type { Messages } from './types';

export const ko: Messages = {
  difficultyLabel: {
    easy: '쉬움',
    medium: '보통',
    hard: '어려움',
    expert: '전문가',
  },
  difficultySubLabel: {
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
    expert: 'Expert',
  },
  difficultyClues: {
    easy: '38~42 힌트',
    medium: '32~35 힌트',
    hard: '27~30 힌트',
    expert: '22~26 힌트',
  },

  header: {
    difficultyPrefix: '난이도',
    stagePrefix: (stage) => `Stage ${stage}`,
    mistakes: '실수',
    switchToLight: '라이트 모드로 전환',
    switchToDark: '다크 모드로 전환',
    lightMode: '라이트 모드',
    darkMode: '다크 모드',
    newGame: '새 게임',
    restartGame: '현재 게임 초기화',
    settingsAndStats: '통계 및 설정',
    pauseGame: '일시 정지',
    resumeGame: '게임 재개',
  },

  board: {
    gridLabel: '9x9 스도쿠 보드',
    cellLabel: (row, col, value) =>
      `${row}행 ${col}열 ${value === 0 ? '빈 칸' : `숫자 ${value}`}`,
  },

  toolbar: {
    ariaLabel: '게임 도구',
    undo: '실행취소',
    redo: '다시실행',
    erase: '지우기',
    notes: '메모',
  },

  numpad: {
    ariaLabel: '숫자 입력 패드',
    digitAria: (digit, remaining) => `숫자 ${digit} (${remaining}개 남음)`,
  },

  overlay: {
    pausedTitle: '일시 정지',
    resume: '계속 풀기',
    wonTitle: '클리어!',
    wonSubtitle: (label) => `${label} 퍼즐을 완료했습니다.`,
    timeMetric: '기록',
    mistakesMetric: '실수',
    nextStage: (stage) => `다음 스테이지 (Stage ${stage})`,
    startNewGame: '새 게임 시작',
    chooseDifficultyOrStage: '난이도 / 스테이지 선택',
    lostTitle: '게임 오버',
    lostSubtitle: (maxMistakes) => `실수 제한(${maxMistakes}회)에 도달했습니다.`,
    retrySamePuzzle: '같은 판 다시 도전',
    chooseNewGame: '새 게임 선택',
  },

  newGameModal: {
    title: '새 게임',
    close: '닫기',
    tabFree: '난이도 선택',
    tabStage: (cleared, total) => `스테이지 (${cleared}/${total})`,
    wonCount: (count) => `클리어 ${count}회`,
    bestTime: (formatted) => `최고 ${formatted}`,
    nextChallenge: (stage, diffLabel) => `다음 도전: Stage ${stage} (${diffLabel})`,
    restartCurrent: '현재 판 처음부터 다시 풀기',
  },

  settingsModal: {
    title: '통계 및 설정',
    close: '닫기',
    tabStats: '통계',
    tabSettings: '설정 · 백업',
    totalWins: '총 클리어',
    stagesCleared: '클리어 스테이지',
    best: '최고',
    avg: '평균',
    streak: (current, best) => `연승 ${current} (최고 ${best})`,
    languageTitle: '언어 / Language',
    themeTitle: '화면 테마',
    themeSystem: '시스템',
    themeLight: '라이트',
    themeDark: '다크',
    mistakeLimitTitle: (limit) => `실수 ${limit}회 제한`,
    mistakeLimitDesc: '끄면 실수 횟수만 카운트하고 게임오버 없음',
    highlightSameTitle: '같은 숫자 하이라이트',
    highlightSameDesc: '선택한 숫자와 동일한 칸·메모 강조',
    autoCleanNotesTitle: '메모 자동 정리',
    autoCleanNotesDesc: '숫자 입력 시 같은 행·열·박스 메모 자동 제거',
    backupTitle: '데이터 백업 / 복원 (JSON)',
    exportFile: 'JSON 파일 내보내기',
    copyClipboard: '클립보드 복사',
    importFile: 'JSON 파일 불러오기',
    importPlaceholder: '또는 복사한 백업 JSON을 여기에 붙여넣으세요',
    restoreFromText: '텍스트에서 복원',
    feedbackDownloaded: '백업 JSON 파일을 다운로드했습니다.',
    feedbackCopied: '백업 JSON을 클립보드에 복사했습니다.',
    feedbackCopyFailed: '클립보드 복사에 실패했습니다. 파일 다운로드를 이용해주세요.',
    feedbackRestored: '백업 데이터를 성공적으로 복원했습니다.',
  },

  importErrors: {
    invalidJson: '올바른 JSON 형식이 아닙니다.',
    invalidRoot: 'JSON 최상위 구조가 객체가 아닙니다.',
    wrongApp: 'Sudoku PWA 백업 파일이 아닙니다.',
    unsupportedVersion: (version) => `지원하지 않는 백업 버전입니다: ${version}`,
    invalidStructure: '유효한 Sudoku 데이터 구조가 아닙니다.',
    corruptedBoard: '저장된 진행 중인 보드 데이터가 손상되었습니다.',
    invalidStages: '클리어 스테이지 목록이 올바르지 않습니다.',
    missingStats: '통계 데이터가 누락되었거나 올바르지 않습니다.',
  },

  confirm: {
    restartCurrent: '현재 게임을 처음부터 다시 시작할까요?',
  },
};
