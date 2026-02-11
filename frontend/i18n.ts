export type SupportedLanguage = 'English' | 'Spanish' | 'Filipino' | 'Japanese' | 'Chinese';

export interface LanguageStrings {
  generalTitle: string;
  themeLabel: string;
  themeDescription: string;
  firstDayLabel: string;
  firstDayDescription: string;
  languageLabel: string;
  languageDescription: string;
  journalLabel: string;
  journalDescription: string;
  sectionAccountSetting: string;
  sectionAppSetting: string;
  tabProfile: string;
  tabGeneral: string;
  tabOffMode: string;
  tabTimeOfDay: string;
  offModeEmptyTitle: string;
  offModeEmptyDescription: string;
  offModePlannedTitle: string;
  offModeAddButton: string;
  timeOfDayTitle: string;

  // Sidebar
  sidebarAllHabits: string;
  sidebarTimeOfDaySection: string;
  sidebarAreasSection: string;
  sidebarPreferencesSection: string;
  sidebarPrefHabits: string;
  sidebarPrefOffMode: string;
  sidebarPrefAppSettings: string;
  sidebarProfileLabel: string;
  sidebarSignOutLabel: string;

  // Header
  headerGridLabel: string;
  headerListLabel: string;
  headerSearchPlaceholder: string;

  // Main content (grid/list + bottom bar)
  mainEmptyTitle: string;
  mainEmptySubtitle: string;
  mainMoodTodayPrefix: string; // e.g. "Mood today: "
  mainAddHabitRowLabel: string;
  mainAddHabitButton: string;
  mainAddMenuCreateGood: string;
  mainAddMenuBreakBad: string;
  mainAddMenuLogMood: string;
  mainMoodExcellent: string;
  mainMoodGood: string;
  mainMoodOkay: string;
  mainMoodBad: string;
  mainMoodTerrible: string;
  mainNothingSelected: string;
  mainSelectedSuffix: string; // e.g. "selected"
  mainActionComplete: string;
  mainActionSkip: string;
  mainActionFail: string;
}

const languageStrings: Record<SupportedLanguage, LanguageStrings> = {
  English: {
    generalTitle: 'General',
    themeLabel: 'Theme',
    themeDescription: 'Change the app theme to light or dark mode.',
    firstDayLabel: 'First Day of Week',
    firstDayDescription: 'Choose a day on which a week start in the app.',
    languageLabel: 'Language',
    languageDescription: 'Select your preferred language.',
    journalLabel: 'Journal',
    journalDescription: 'Edit the name of your habit journal.',
    sectionAccountSetting: 'ACCOUNT SETTING',
    sectionAppSetting: 'APP SETTING',
    tabProfile: 'Profile',
    tabGeneral: 'General',
    tabOffMode: 'Off Mode',
    tabTimeOfDay: 'Time of Day',
    offModeEmptyTitle: 'No Off Days Set',
    offModeEmptyDescription: 'When you enter off mode, all notifications will be disabled.',
    offModePlannedTitle: 'Planned Off Days',
    offModeAddButton: 'Add New Off Mode',
    timeOfDayTitle: 'Time of Day',
    sidebarAllHabits: 'All Habits',
    sidebarTimeOfDaySection: 'TIME OF DAY',
    sidebarAreasSection: 'AREAS',
    sidebarPreferencesSection: 'PREFERENCES',
    sidebarPrefHabits: 'Habits',
    sidebarPrefOffMode: 'Off Mode',
    sidebarPrefAppSettings: 'App Settings',
    sidebarProfileLabel: 'Profile',
    sidebarSignOutLabel: 'Sign Out',
    headerGridLabel: 'Grid',
    headerListLabel: 'List',
    headerSearchPlaceholder: 'Search habits...',
    mainEmptyTitle: 'Your list is clear',
    mainEmptySubtitle: 'Everything is done or hasn\'t started yet.',
    mainMoodTodayPrefix: 'Mood today: ',
    mainAddHabitRowLabel: 'Add habit',
    mainAddHabitButton: 'Add habit',
    mainAddMenuCreateGood: 'Create Good Habit',
    mainAddMenuBreakBad: 'Break Bad Habit',
    mainAddMenuLogMood: 'Log mood',
    mainMoodExcellent: 'Excellent',
    mainMoodGood: 'Good',
    mainMoodOkay: 'Okay',
    mainMoodBad: 'Bad',
    mainMoodTerrible: 'Terrible',
    mainNothingSelected: 'Nothing selected',
    mainSelectedSuffix: 'selected',
    mainActionComplete: 'Complete',
    mainActionSkip: 'Skip',
    mainActionFail: 'Fail',
  },
  Spanish: {
    generalTitle: 'General',
    themeLabel: 'Tema',
    themeDescription: 'Cambia el tema de la app a modo claro u oscuro.',
    firstDayLabel: 'Primer día de la semana',
    firstDayDescription: 'Elige el día en que comienza la semana en la app.',
    languageLabel: 'Idioma',
    languageDescription: 'Selecciona tu idioma preferido.',
    journalLabel: 'Diario',
    journalDescription: 'Edita el nombre de tu diario de hábitos.',
    sectionAccountSetting: 'AJUSTES DE CUENTA',
    sectionAppSetting: 'AJUSTES DE LA APLICACIÓN',
    tabProfile: 'Perfil',
    tabGeneral: 'General',
    tabOffMode: 'Modo de descanso',
    tabTimeOfDay: 'Momentos del día',
    offModeEmptyTitle: 'Sin días de descanso',
    offModeEmptyDescription: 'Cuando entres en modo de descanso, se desactivarán todas las notificaciones.',
    offModePlannedTitle: 'Días de descanso planificados',
    offModeAddButton: 'Añadir nuevo modo de descanso',
    timeOfDayTitle: 'Momentos del día',
    sidebarAllHabits: 'Todos los hábitos',
    sidebarTimeOfDaySection: 'MOMENTOS DEL DÍA',
    sidebarAreasSection: 'ÁREAS',
    sidebarPreferencesSection: 'PREFERENCIAS',
    sidebarPrefHabits: 'Hábitos',
    sidebarPrefOffMode: 'Modo de descanso',
    sidebarPrefAppSettings: 'Ajustes de la app',
    sidebarProfileLabel: 'Perfil',
    sidebarSignOutLabel: 'Cerrar sesión',
    headerGridLabel: 'Cuadrícula',
    headerListLabel: 'Lista',
    headerSearchPlaceholder: 'Buscar hábitos...',
    mainEmptyTitle: 'Tu lista está limpia',
    mainEmptySubtitle: 'Todo está hecho o aún no ha empezado.',
    mainMoodTodayPrefix: 'Estado de ánimo hoy: ',
    mainAddHabitRowLabel: 'Añadir hábito',
    mainAddHabitButton: 'Añadir hábito',
    mainAddMenuCreateGood: 'Crear buen hábito',
    mainAddMenuBreakBad: 'Romper mal hábito',
    mainAddMenuLogMood: 'Registrar estado de ánimo',
    mainMoodExcellent: 'Excelente',
    mainMoodGood: 'Bueno',
    mainMoodOkay: 'Normal',
    mainMoodBad: 'Malo',
    mainMoodTerrible: 'Terrible',
    mainNothingSelected: 'Nada seleccionado',
    mainSelectedSuffix: 'seleccionado',
    mainActionComplete: 'Completar',
    mainActionSkip: 'Saltar',
    mainActionFail: 'Fallar',
  },
  Filipino: {
    generalTitle: 'Pangkalahatan',
    themeLabel: 'Tema',
    themeDescription: 'Palitan ang tema ng app sa light o dark mode.',
    firstDayLabel: 'Unang Araw ng Linggo',
    firstDayDescription: 'Pumili kung anong araw magsisimula ang linggo sa app.',
    languageLabel: 'Wika',
    languageDescription: 'Piliin ang paborito mong wika.',
    journalLabel: 'Journal',
    journalDescription: 'I-edit ang pangalan ng habit journal mo.',
    sectionAccountSetting: 'ACCOUNT SETTING',
    sectionAppSetting: 'APP SETTING',
    tabProfile: 'Profile',
    tabGeneral: 'General',
    tabOffMode: 'Off Mode',
    tabTimeOfDay: 'Time of Day',
    offModeEmptyTitle: 'Walang Off Days',
    offModeEmptyDescription: 'Kapag naka-off mode ka, lahat ng notification ay madi-disable.',
    offModePlannedTitle: 'Mga Naka-planong Off Day',
    offModeAddButton: 'Magdagdag ng Off Mode',
    timeOfDayTitle: 'Time of Day',
    sidebarAllHabits: 'Lahat ng Habit',
    sidebarTimeOfDaySection: 'TIME OF DAY',
    sidebarAreasSection: 'AREAS',
    sidebarPreferencesSection: 'PREFERENCES',
    sidebarPrefHabits: 'Habits',
    sidebarPrefOffMode: 'Off Mode',
    sidebarPrefAppSettings: 'App Settings',
    sidebarProfileLabel: 'Profile',
    sidebarSignOutLabel: 'Sign Out',
    headerGridLabel: 'Grid',
    headerListLabel: 'List',
    headerSearchPlaceholder: 'Hanapin ang habits...',
    mainEmptyTitle: 'Malinis ang listahan mo',
    mainEmptySubtitle: 'Lahat ay tapos na o hindi pa nagsisimula.',
    mainMoodTodayPrefix: 'Mood ngayon: ',
    mainAddHabitRowLabel: 'Magdagdag ng habit',
    mainAddHabitButton: 'Magdagdag ng habit',
    mainAddMenuCreateGood: 'Gumawa ng Good Habit',
    mainAddMenuBreakBad: 'I-break ang Bad Habit',
    mainAddMenuLogMood: 'I-log ang mood',
    mainMoodExcellent: 'Sobrang saya',
    mainMoodGood: 'Masaya',
    mainMoodOkay: 'Ayos lang',
    mainMoodBad: 'Hindi maganda',
    mainMoodTerrible: 'Sobrang sama',
    mainNothingSelected: 'Walang napili',
    mainSelectedSuffix: 'napili',
    mainActionComplete: 'Complete',
    mainActionSkip: 'Skip',
    mainActionFail: 'Fail',
  },
  Japanese: {
    generalTitle: '一般',
    themeLabel: 'テーマ',
    themeDescription: 'アプリのテーマをライト／ダークに変更します。',
    firstDayLabel: '週の開始曜日',
    firstDayDescription: 'アプリで週の始まりとする曜日を選択します。',
    languageLabel: '言語',
    languageDescription: 'お好みの言語を選択してください。',
    journalLabel: 'ジャーナル',
    journalDescription: 'ハビットジャーナルの名前を編集します。',
    sectionAccountSetting: 'アカウント設定',
    sectionAppSetting: 'アプリ設定',
    tabProfile: 'プロフィール',
    tabGeneral: '一般',
    tabOffMode: 'オフモード',
    tabTimeOfDay: '時間帯',
    offModeEmptyTitle: 'オフデーはありません',
    offModeEmptyDescription: 'オフモードに入ると、すべての通知が無効になります。',
    offModePlannedTitle: '予定されたオフデー',
    offModeAddButton: 'オフモードを追加',
    timeOfDayTitle: '時間帯',
    sidebarAllHabits: 'すべての習慣',
    sidebarTimeOfDaySection: '時間帯',
    sidebarAreasSection: 'エリア',
    sidebarPreferencesSection: '設定',
    sidebarPrefHabits: '習慣',
    sidebarPrefOffMode: 'オフモード',
    sidebarPrefAppSettings: 'アプリ設定',
    sidebarProfileLabel: 'プロフィール',
    sidebarSignOutLabel: 'ログアウト',
    headerGridLabel: 'グリッド',
    headerListLabel: 'リスト',
    headerSearchPlaceholder: '習慣を検索...',
    mainEmptyTitle: 'リストは空です',
    mainEmptySubtitle: 'すべて完了したか、まだ始まっていません。',
    mainMoodTodayPrefix: '今日の気分: ',
    mainAddHabitRowLabel: '習慣を追加',
    mainAddHabitButton: '習慣を追加',
    mainAddMenuCreateGood: '良い習慣を作る',
    mainAddMenuBreakBad: '悪い習慣をやめる',
    mainAddMenuLogMood: '気分を記録',
    mainMoodExcellent: '最高',
    mainMoodGood: '良い',
    mainMoodOkay: '普通',
    mainMoodBad: '悪い',
    mainMoodTerrible: '最悪',
    mainNothingSelected: '選択されていません',
    mainSelectedSuffix: '選択中',
    mainActionComplete: '完了',
    mainActionSkip: 'スキップ',
    mainActionFail: '失敗',
  },
  Chinese: {
    generalTitle: '通用',
    themeLabel: '主题',
    themeDescription: '将应用主题切换为浅色或深色模式。',
    firstDayLabel: '一周的第一天',
    firstDayDescription: '选择应用中一周开始的那一天。',
    languageLabel: '语言',
    languageDescription: '选择你偏好的语言。',
    journalLabel: '日志',
    journalDescription: '编辑习惯日志的名称。',
    sectionAccountSetting: '帐号设置',
    sectionAppSetting: '应用设置',
    tabProfile: '个人资料',
    tabGeneral: '通用',
    tabOffMode: '休息模式',
    tabTimeOfDay: '一天中的时间',
    offModeEmptyTitle: '尚未设置休息日',
    offModeEmptyDescription: '进入休息模式时，所有通知都会被关闭。',
    offModePlannedTitle: '计划的休息日',
    offModeAddButton: '新增休息模式',
    timeOfDayTitle: '一天中的时间',
    sidebarAllHabits: '所有习惯',
    sidebarTimeOfDaySection: '时段',
    sidebarAreasSection: '区域',
    sidebarPreferencesSection: '偏好设置',
    sidebarPrefHabits: '习惯',
    sidebarPrefOffMode: '休息模式',
    sidebarPrefAppSettings: '应用设置',
    sidebarProfileLabel: '个人资料',
    sidebarSignOutLabel: '退出登录',
    headerGridLabel: '网格',
    headerListLabel: '列表',
    headerSearchPlaceholder: '搜索习惯...',
    mainEmptyTitle: '列表为空',
    mainEmptySubtitle: '要么已全部完成，要么还未开始。',
    mainMoodTodayPrefix: '今日心情：',
    mainAddHabitRowLabel: '添加习惯',
    mainAddHabitButton: '添加习惯',
    mainAddMenuCreateGood: '创建好习惯',
    mainAddMenuBreakBad: '戒掉坏习惯',
    mainAddMenuLogMood: '记录心情',
    mainMoodExcellent: '非常好',
    mainMoodGood: '好',
    mainMoodOkay: '一般',
    mainMoodBad: '不好',
    mainMoodTerrible: '很糟',
    mainNothingSelected: '未选择项目',
    mainSelectedSuffix: '已选择',
    mainActionComplete: '完成',
    mainActionSkip: '跳过',
    mainActionFail: '失败',
  },
};

export function getLanguageStrings(lang: string): LanguageStrings {
  const supported: SupportedLanguage[] = ['English', 'Spanish', 'Filipino', 'Japanese', 'Chinese'];
  const match = supported.includes(lang as SupportedLanguage)
    ? (lang as SupportedLanguage)
    : 'English';
  return languageStrings[match];
}


