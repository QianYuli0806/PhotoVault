/* ══════════════════════════════════════════
   PhotoVault – app.js
   Criteria A & B: Photography EXIF Management System
   Version: 2.2.1
   Data storage: project_web/data/ (relative to this project)
   Bilingual Support (English & Chinese) + macOS System Settings
   ══════════════════════════════════════════ */

// ═══ INTERNATIONALIZATION (I18N DICTIONARY) ════════════════
let currentLang = localStorage.getItem('pv_lang') || 'zh';
let themePreference = localStorage.getItem('pv_theme') || 'system';
let developerMode = localStorage.getItem('pv_developer_mode') === 'true';
let authToken = localStorage.getItem('pv_token') || '';
let storageConnectionState = null;

const I18N = {
  zh: {
    authSubtitle: 'EXIF 摄影作品管理与展示系统',
    signIn: '登录',
    register: '注册新用户',
    username: '用户名',
    password: '密码',
    authUsernamePlaceholder: '请输入用户名',
    authPasswordPlaceholder: '请输入密码',
    regUsernamePlaceholder: '设置您的用户名',
    regPasswordPlaceholder: '至少 6 位字符',
    tagPortrait: '人像',
    tagLandscape: '风光',
    tagStreet: '街头',
    tagWildlife: '野生动物',
    tagMacro: '微距',
    tagAstro: '星空',
    tagArchitecture: '建筑',
    tagDocumentary: '纪实',
    tagOther: '其它',
    signInBtn: '登 录',
    createAccount: '创建账号',
    interestTags: '摄影兴趣与题材标签',
    navGallery: '画廊',
    navUpload: '发布照片',
    navStats: '数据统计',
    settingsTitle: '系统设置',
    signOut: '退出登录',
    galleryHeading: '摄影作品画廊',
    publishedTab: '已发布作品',
    scheduledTab: '定时发布队列',
    newUploadBtn: '+ 发布新作品',
    allCategories: '全部分类',
    allApertures: '全部光圈',
    allShutters: '全部快门',
    allISO: '全部 ISO',
    allCameras: '全部相机',
    clearFilters: '重置筛选',
    emptyGalleryTitle: '画廊暂无已发布照片',
    emptyGallerySub: '上传并发布第一张摄影作品，或等待定时队列发布',
    uploadNowBtn: '立即发布照片',
    uploadHeading: '发布摄影作品',
    uploadSubtitle: '支持最大 100MB 高清原图上传，自动解析 EXIF 拍摄参数，支持直接发布或定时倒计时发布',
    selectFileHeading: '选择或拖拽图片文件',
    maxSizeLimit: '最大支持 100 MB',
    dropTitle: '点击选择 或 将大图拖拽至此窗口',
    dropSub: '支持 JPEG / TIFF / PNG / HEIC / WebP 格式（最大 100MB）',
    browseLocalFile: '浏览本地文件',
    changeImage: '更换图片',
    autoExifTitle: '自动提取的 EXIF 拍摄参数',
    verifiedBadge: '✓ 已校验',
    photoDetailsHeading: '作品信息与发布设置',
    photoTitleLabel: '作品标题',
    categoryLabel: '作品分类 / 题材',
    descLabel: '拍摄故事 / 描述',
    tagsLabel: '自定义标签（用逗号分隔）',
    publishModeLabel: '发布方式',
    directUploadTitle: '直接上传',
    directUploadDesc: '立即发布至画廊',
    scheduledUploadTitle: '定时上传',
    scheduledUploadDesc: '倒计时后自动发布',
    timerPickerTitle: '⏱️ 倒计时发布设置',
    preset1m: '1分钟测试',
    preset5m: '5分钟',
    preset15m: '15分钟',
    preset30m: '30分钟',
    preset1h: '1小时',
    preset2h: '2小时',
    preset1d: '1天',
    unitHours: '小时',
    unitMinutes: '分钟',
    unitSeconds: '秒',
    exifOverrideLabel: 'EXIF 参数校验与调整（可选）',
    submitUploadBtn: '确认发布作品',
    submitDirectText: '⚡ 立即发布作品',
    submitSchedText: '⏱️ 设定倒计时并上传',
    statsHeading: '数据统计仪表盘',
    statsSubtitle: '全库摄影参数深度分析与可视化图表',
    stTotalUploads: '总作品数量',
    stCamerasCount: '使用相机型号数',
    stCommonISO: '最常用感光度',
    stCommonAperture: '最常用光圈',
    chartCameraTitle: '高频相机型号分布',
    chartISOTitle: 'ISO 感光度分布',
    chartApertureTitle: '常用拍摄光圈分布',
    chartShutterTitle: '快门速度分布',
    settingsSearchPlaceholder: '搜索设置...',
    accountRoleBadge: 'PhotoVault 管理员',
    tabLanguage: '语言与地区',
    tabAppearance: '外观主题',
    tabProfile: '个人资料与题材',
    tabStorage: '数据存储管理',
    tabAbout: '关于系统',
    langSectionTitle: '语言与地区',
    langSectionSub: '选择 PhotoVault EXIF 管理系统的首选显示语言',
    preferredLang: '首选语言',
    langChineseTitle: '简体中文',
    langChineseSub: '中文（中国大陆）',
    langEnglishTitle: 'English',
    langEnglishSub: '国际英语',
    langHint: '💡 切换语言后，所有菜单、表单、提示信息、EXIF 标签及图表将即时完成双语无缝切换。',
    appearanceSectionTitle: '外观主题',
    appearanceSectionSub: '选择 PhotoVault 的界面主题与系统跟随方式',
    themeDark: '深色模式',
    themeDarkDesc: '使用黑色背景，适合低光环境',
    themeLight: '浅色模式',
    themeLightDesc: '使用纯白背景，适合明亮环境',
    themeSystem: '跟随系统',
    themeSystemDesc: '自动匹配 macOS 或 Windows 的系统主题',
    profileSectionTitle: '个人资料与偏好',
    profileSectionSub: '管理您的摄影师账号与感兴趣的拍摄题材标签',
    saveSettingsBtn: '保存个人偏好',
    connectionSettingsTitle: '连接状态',
    connectionSettingsDescription: '查看本地服务连接和当前数据目录',
    connectionStatusLabel: '本地服务',
    connectionDataDirectory: '数据目录',
    storageSectionTitle: '数据存储与后台管理',
    storageSectionSub: '查看本地 SQLite 数据库与 JSON 明文文件存储位置',
    storagePathLabel: '本地存储根目录',
    dbStatusLabel: 'SQLite 数据库状态',
    jsonSyncLabel: '明文数据同步',
    dbActiveStatus: '🟢 photovault.db（运行中）',
    jsonSyncStatus: '✓ data/users.json 与 data/photos.json',
    uploadsDirLabel: '原图存储目录',
    dataExportTitle: '数据导出与维护',
    exportPhotosBtn: '📥 导出 photos.json',
    exportUsersBtn: '📥 导出 users.json',
    diagnosticsTitle: '程序诊断日志',
    diagnosticsDesc: '生成包含前端错误、接口状态和服务器记录的排查日志',
    generateLogBtn: '生成日志',
    copyLogBtn: '复制日志',
    downloadLogBtn: '下载日志',
    diagnosticsPlaceholder: '点击“生成日志”查看诊断内容',
    logGenerated: '诊断日志已生成',
    logCopied: '诊断日志已复制',
    logDownloaded: '诊断日志已下载',
    diagnosticsPrivacyHint: '日志会自动隐藏密码、图片内容和敏感隐私字段。',
    aboutSectionTitle: '关于 PhotoVault',
    aboutSubtitle: 'IB 计算机科学 IA —— 摄影 EXIF 管理系统',
    versionLabel: '系统版本',
    versionValue: 'v2.2.1（正式版本）',
    developerVersionLabel: '开发者版本',
    developerVersionDesc: '开启开发者功能与调试模式',
    developerVersionOn: '开发者版本已开启',
    developerVersionOff: '开发者版本已关闭',
    editBtn: '✏️ 编辑',
    deleteBtn: '🗑️ 删除',
    publishNowBtnAction: '⚡ 立即发布',
    modalCountdownLabel: '定时发布倒计时：',
    modalExifTitle: 'EXIF 拍摄技术参数',
    editModalTitle: '编辑作品信息与参数',
    cancelBtn: '取消',
    saveChangesBtn: '保存修改',
    searchPlaceholder: '搜索作品标题、分类、相机型号或标签...',
    titlePlaceholder: '例如：川西高山银河拱桥',
    descPlaceholder: '记录拍摄时的光线、地点与心境...',
    tagsPlaceholder: '例如：长曝光, 索尼GM, 8K',
    cameraPlaceholder: '相机型号，例如 Sony A7M4',
    aperturePlaceholder: '光圈，例如 f/1.4',
    shutterPlaceholder: '快门，例如 1/500 秒',
    isoPlaceholder: 'ISO，例如 100',
    categoryInputPlaceholder: '输入或点击上方选择分类',
    editCameraPlaceholder: '相机型号',
    editAperturePlaceholder: '光圈',
    editShutterPlaceholder: '快门速度',
    editIsoPlaceholder: 'ISO',
    navMap: '照片地图',
    mapHeading: '照片足迹地图',
    mapSubtitle: '根据图片 EXIF GPS 经纬度数据，在地图上直观展现拍摄地点与摄影足迹',
    mapSidebarTitle: '已定位作品',
    mapSidebarHint: '点击卡片可快速飞跃至地图拍摄地',
    resetMapViewBtn: '重置视角',
    adminRoleBadge: '👑 网站管理员',
    userRoleBadge: '📷 摄影师',
    adminRoleText: '👑 管理员',
    userRoleText: '📷 摄影师',
    adminOnlyTag: '管理员',
    adminOnlyBadge: '管理员专属',
    viewOnMapBtn: '在地图中定位',
    locationLabel: '拍摄地点与 GPS 坐标',
    chartCategoryTitle: '题材分类分布',
    noExifUploadHint: '💡 提示：若图片无 EXIF，系统仍允许正常发布，您亦可在此手动补充拍摄参数或地点。',
    searchFuzzyPlaceholder: '模糊查询：输入标题、相机、光圈、快门、题材、作者或地点（多词以空格隔开）...',
    noExifBadge: '无 EXIF',
    permissionDeniedEdit: '权限不足：您只能编辑自己上传的作品',
    permissionDeniedDelete: '权限不足：您只能删除自己上传的作品',
    adminStatsNotice: '👑 数据统计看板为管理员专属功能',
    locPlaceholder: '拍摄地点，例如 上海 外滩',
    latPlaceholder: '纬度 Latitude，例如 31.2304',
    lonPlaceholder: '经度 Longitude，例如 121.4737',
    layerGoogleRoad: '🗺️ Google 街道图 (高精细节)',
    layerGoogleHybrid: '🛰️ Google 卫星实景 (航拍混合)',
    layerGoogleTerrain: '🏔️ Google 地形地貌',
    layerEsri: '🛰️ Esri 卫星图 (高清)',
    layerCarto: '🗺️ CartoDB 街道图 (清晰)'
  },
  en: {
    authSubtitle: 'EXIF Photography Showcase & Management System',
    signIn: 'Sign In',
    register: 'Create Account',
    username: 'Username',
    password: 'Password',
    authUsernamePlaceholder: 'Enter your username',
    authPasswordPlaceholder: 'Enter your password',
    regUsernamePlaceholder: 'Choose a username',
    regPasswordPlaceholder: 'At least 6 characters',
    tagPortrait: 'Portrait',
    tagLandscape: 'Landscape',
    tagStreet: 'Street',
    tagWildlife: 'Wildlife',
    tagMacro: 'Macro',
    tagAstro: 'Astro',
    tagArchitecture: 'Architecture',
    tagDocumentary: 'Documentary',
    tagOther: 'Other',
    signInBtn: 'Sign In',
    createAccount: 'Create Account',
    interestTags: 'Photography Interests & Genre Tags',
    navGallery: 'Gallery',
    navUpload: 'Upload Photo',
    navStats: 'Statistics',
    settingsTitle: 'System Settings',
    signOut: 'Sign Out',
    galleryHeading: 'Photo Gallery',
    publishedTab: 'Published Photos',
    scheduledTab: 'Scheduled Queue',
    newUploadBtn: '+ Upload New Photo',
    allCategories: 'All Categories',
    allApertures: 'All Apertures',
    allShutters: 'All Shutters',
    allISO: 'All ISO',
    allCameras: 'All Cameras',
    clearFilters: 'Clear Filters',
    emptyGalleryTitle: 'No Photos in Gallery',
    emptyGallerySub: 'Upload your first photo or wait for the scheduled queue',
    uploadNowBtn: 'Upload Photo Now',
    uploadHeading: 'Upload & Publish Photo',
    uploadSubtitle: 'Supports up to 100MB original files, automatic EXIF extraction, and Apple Clock countdown scheduling',
    selectFileHeading: 'Select or Drop Photo File',
    maxSizeLimit: 'Max Size: 100 MB',
    dropTitle: 'Click to select or drag photo into this window',
    dropSub: 'Supports JPEG / TIFF / PNG / HEIC / WebP formats (Max 100MB)',
    browseLocalFile: 'Browse Local Files',
    changeImage: 'Change Photo',
    autoExifTitle: 'Detected EXIF Metadata',
    verifiedBadge: '✓ Verified',
    photoDetailsHeading: 'Photo Information & Publishing',
    photoTitleLabel: 'Photo Title',
    categoryLabel: 'Category / Genre',
    descLabel: 'Story / Description',
    tagsLabel: 'Custom Tags (comma separated)',
    publishModeLabel: 'Publish Mode',
    directUploadTitle: 'Direct Publish',
    directUploadDesc: 'Publish to Gallery immediately',
    scheduledUploadTitle: 'Scheduled Publish',
    scheduledUploadDesc: 'Publish after countdown timer',
    timerPickerTitle: '⏱️ Scheduled Countdown (Apple Clock Timer Logic)',
    preset1m: '1m Test',
    preset5m: '5 mins',
    preset15m: '15 mins',
    preset30m: '30 mins',
    preset1h: '1 hour',
    preset2h: '2 hours',
    preset1d: '1 day',
    unitHours: 'hours',
    unitMinutes: 'mins',
    unitSeconds: 'secs',
    exifOverrideLabel: 'EXIF Parameter Calibration (Optional)',
    submitUploadBtn: 'Confirm & Publish Photo',
    submitDirectText: '⚡ Publish Photo Now',
    submitSchedText: '⏱️ Set Countdown & Upload',
    statsHeading: 'Statistics Dashboard',
    statsSubtitle: 'Deep technical parameter insights and visual charts',
    stTotalUploads: 'Total Photos',
    stCamerasCount: 'Cameras Used',
    stCommonISO: 'Most Common ISO',
    stCommonAperture: 'Most Common Aperture',
    chartCameraTitle: 'Camera Models Distribution',
    chartISOTitle: 'ISO Sensitivity Distribution',
    chartApertureTitle: 'Aperture Usage Distribution',
    chartShutterTitle: 'Shutter Speed Distribution',
    settingsSearchPlaceholder: 'Search Settings...',
    accountRoleBadge: 'PhotoVault Admin',
    tabLanguage: 'Language & Region',
    tabAppearance: 'Appearance',
    tabProfile: 'Profile & Genres',
    tabStorage: 'Storage & Database',
    tabAbout: 'About PhotoVault (CSIA)',
    langSectionTitle: 'Language & Region',
    langSectionSub: 'Select preferred system display language for PhotoVault',
    preferredLang: 'Preferred Language',
    langChineseTitle: 'Simplified Chinese',
    langChineseSub: '中文（中国大陆）',
    langEnglishTitle: 'English',
    langEnglishSub: 'International English',
    langHint: '💡 Changing language immediately switches all menus, forms, modal prompts, EXIF badges and charts seamlessly.',
    appearanceSectionTitle: 'Appearance',
    appearanceSectionSub: 'Choose the PhotoVault interface theme or follow your system setting',
    themeDark: 'Dark Mode',
    themeDarkDesc: 'Black background for low-light environments',
    themeLight: 'Light Mode',
    themeLightDesc: 'Pure white background for bright environments',
    themeSystem: 'Follow System',
    themeSystemDesc: 'Automatically match your macOS or Windows theme',
    profileSectionTitle: 'Profile & Preferences',
    profileSectionSub: 'Manage your photographer credentials and preferred genres',
    saveSettingsBtn: 'Save Preferences',
    connectionSettingsTitle: 'Connection',
    connectionSettingsDescription: 'View local service connectivity and the current data directory',
    connectionStatusLabel: 'Local Service',
    connectionDataDirectory: 'Data Directory',
    storageSectionTitle: 'Storage & Database Management',
    storageSectionSub: 'View local SQLite database and synchronized JSON file paths',
    storagePathLabel: 'Local Root Directory',
    dbStatusLabel: 'SQLite Database Status',
    jsonSyncLabel: 'Plaintext Data Sync',
    dbActiveStatus: '🟢 photovault.db (Active)',
    jsonSyncStatus: '✓ data/users.json & data/photos.json',
    uploadsDirLabel: 'Original Uploads Directory',
    dataExportTitle: 'Data Export & Maintenance',
    exportPhotosBtn: '📥 Export photos.json',
    exportUsersBtn: '📥 Export users.json',
    diagnosticsTitle: 'Program Diagnostics',
    diagnosticsDesc: 'Generate a troubleshooting log with frontend errors, API status and server records',
    generateLogBtn: 'Generate Log',
    copyLogBtn: 'Copy Log',
    downloadLogBtn: 'Download Log',
    diagnosticsPlaceholder: 'Click “Generate Log” to view diagnostics',
    logGenerated: 'Diagnostic log generated',
    logCopied: 'Diagnostic log copied',
    logDownloaded: 'Diagnostic log downloaded',
    diagnosticsPrivacyHint: 'Passwords, image content and sensitive private fields are hidden automatically.',
    aboutSectionTitle: 'About PhotoVault',
    aboutSubtitle: 'IB Computer Science IA — Photography EXIF Management System',
    versionLabel: 'Version',
    versionValue: 'v2.2.1 (Production Release)',
    developerVersionLabel: 'Developer Version',
    developerVersionDesc: 'Enable developer features and debug mode',
    developerVersionOn: 'Developer version enabled',
    developerVersionOff: 'Developer version disabled',
    editBtn: '✏️ Edit',
    deleteBtn: '🗑️ Delete',
    publishNowBtnAction: '⚡ Publish Now',
    modalCountdownLabel: 'Scheduled Countdown:',
    modalExifTitle: 'EXIF Technical Metadata',
    editModalTitle: 'Edit Photo Metadata',
    cancelBtn: 'Cancel',
    saveChangesBtn: 'Save Changes',
    searchPlaceholder: 'Search title, category, camera model or tags...',
    titlePlaceholder: 'e.g. Milky Way over Alpine Lake',
    descPlaceholder: 'Describe the scene, lighting, or mood...',
    tagsPlaceholder: 'e.g. long exposure, astro, 8K, landscape',
    cameraPlaceholder: 'Camera Model (e.g. Sony A7M4)',
    aperturePlaceholder: 'Aperture (e.g. f/1.4)',
    shutterPlaceholder: 'Shutter (e.g. 1/500s)',
    isoPlaceholder: 'ISO (e.g. 100)',
    categoryInputPlaceholder: 'Type or choose a category above',
    editCameraPlaceholder: 'Camera Model',
    editAperturePlaceholder: 'Aperture',
    editShutterPlaceholder: 'Shutter Speed',
    editIsoPlaceholder: 'ISO',
    navMap: 'Photo Map',
    mapHeading: 'Photo Footprint Map',
    mapSubtitle: 'Interactive map displaying photo shooting locations based on EXIF GPS coordinates',
    mapSidebarTitle: 'Geotagged Photos',
    mapSidebarHint: 'Click card to fly to location on map',
    resetMapViewBtn: 'Reset View',
    adminRoleBadge: '👑 Admin',
    userRoleBadge: '📷 Photographer',
    adminRoleText: '👑 Admin',
    userRoleText: '📷 Photographer',
    adminOnlyTag: 'Admin',
    adminOnlyBadge: 'Admin Only',
    viewOnMapBtn: 'View on Map',
    locationLabel: 'Location & GPS Coordinates',
    chartCategoryTitle: 'Categories Distribution',
    noExifUploadHint: '💡 Note: Photos without EXIF are allowed to publish; you can optionally fill parameters or location manually.',
    searchFuzzyPlaceholder: 'Fuzzy query: title, camera, aperture, shutter, genre, uploader, location...',
    noExifBadge: 'No EXIF',
    permissionDeniedEdit: 'Permission denied: you can only edit your own photos',
    permissionDeniedDelete: 'Permission denied: you can only delete your own photos',
    adminStatsNotice: '👑 Statistics dashboard is restricted to administrators',
    locPlaceholder: 'Location name, e.g. Shanghai Bund',
    latPlaceholder: 'Latitude, e.g. 31.2304',
    lonPlaceholder: 'Longitude, e.g. 121.4737',
    layerGoogleRoad: '🗺️ Google Roadmap (HD)',
    layerGoogleHybrid: '🛰️ Google Satellite (Hybrid)',
    layerGoogleTerrain: '🏔️ Google Terrain',
    layerEsri: '🛰️ Esri Satellite (HD)',
    layerCarto: '🗺️ CartoDB Streets (Clean)'
  }
};

Object.assign(I18N.zh, {
  datePublishTitle: '指定日期时间', datePublishDesc: '在选定时刻自动发布',
  datePublishLabel: '发布时间（本地时间）', submitDateText: '📅 按选定时间发布'
});
Object.assign(I18N.en, {
  datePublishTitle: 'Choose date and time', datePublishDesc: 'Publish automatically at the selected time',
  datePublishLabel: 'Publication date and time (local time)', submitDateText: '📅 Schedule for selected time'
});

// ═══ API & STORAGE ADAPTER ════════════════════════════════
let isBackendAvailable = false;

const API_BASE = (() => {
  const configured = new URLSearchParams(window.location.search).get('api');
  if (configured) return configured.replace(/\/$/, '');
  return window.location.protocol === 'file:' ? 'http://127.0.0.1:8000' : '';
})();

function apiUrl(path) {
  return `${API_BASE}${path}`;
}

function assetUrl(path) {
  if (!path || /^https?:\/\//i.test(path) || path.startsWith('data:')) return path;
  return apiUrl(path);
}

const DIAGNOSTIC_LOG_KEY = 'pv_diagnostic_logs';
const MAX_DIAGNOSTIC_LOGS = 300;
let diagnosticLogs = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem(DIAGNOSTIC_LOG_KEY) || '[]');
    return Array.isArray(saved) ? saved.slice(-MAX_DIAGNOSTIC_LOGS) : [];
  } catch {
    return [];
  }
})();

function sanitizeDiagnosticValue(value, depth = 0) {
  if (depth > 3) return '[truncated]';
  if (value === null || value === undefined) return value;
  if (typeof value === 'string') {
    if (value.length > 500) return `${value.slice(0, 500)}…[truncated]`;
    return value;
  }
  if (typeof value !== 'object') return value;
  if (typeof File !== 'undefined' && value instanceof File) {
    return { name: value.name, type: value.type, size: value.size };
  }
  if (Array.isArray(value)) return value.slice(0, 20).map(item => sanitizeDiagnosticValue(item, depth + 1));
  const result = {};
  Object.entries(value).slice(0, 40).forEach(([key, item]) => {
    if (/password|dataurl|base64|file|token|secret/i.test(key)) {
      result[key] = '[redacted]';
    } else {
      result[key] = sanitizeDiagnosticValue(item, depth + 1);
    }
  });
  return result;
}

function appendDiagnosticLog(level, event, details = {}) {
  const entry = {
    time: new Date().toISOString(),
    level,
    event,
    details: sanitizeDiagnosticValue(details)
  };
  diagnosticLogs.push(entry);
  if (diagnosticLogs.length > MAX_DIAGNOSTIC_LOGS) diagnosticLogs = diagnosticLogs.slice(-MAX_DIAGNOSTIC_LOGS);
  try {
    localStorage.setItem(DIAGNOSTIC_LOG_KEY, JSON.stringify(diagnosticLogs));
  } catch {
    diagnosticLogs = diagnosticLogs.slice(-100);
  }
}

async function diagnosticFetch(path, options = {}) {
  const headers = new Headers(options.headers || {});
  if (authToken) headers.set('Authorization', `Bearer ${authToken}`);
  options = { ...options, headers };
  const method = options.method || 'GET';
  const startedAt = performance.now();
  appendDiagnosticLog('info', 'api_request', { method, path });
  try {
    const response = await fetch(apiUrl(path), options);
    appendDiagnosticLog('info', 'api_response', {
      method,
      path,
      status: response.status,
      ok: response.ok,
      durationMs: Math.round(performance.now() - startedAt)
    });
    return response;
  } catch (error) {
    appendDiagnosticLog('error', 'api_network_error', {
      method,
      path,
      name: error?.name,
      message: error?.message,
      durationMs: Math.round(performance.now() - startedAt)
    });
    throw error;
  }
}

window.addEventListener('error', event => {
  appendDiagnosticLog('error', 'uncaught_error', {
    message: event.message,
    source: event.filename ? event.filename.split('/').pop() : '',
    line: event.lineno,
    column: event.colno
  });
});

window.addEventListener('unhandledrejection', event => {
  const reason = event.reason || {};
  appendDiagnosticLog('error', 'unhandled_rejection', {
    name: reason.name,
    message: reason.message || String(reason)
  });
});

const API_ERROR_MESSAGES = {
  'Password must contain at least six characters': { zh: '密码至少需要六个字符', en: 'Password must contain at least six characters' },
  'Invalid account fields': { zh: '账号信息格式无效', en: 'Invalid account fields' },
  'Publication time must be in the future': { zh: '请选择未来的发布时间', en: 'Choose a future publication time' },
  'Invalid publication status': { zh: '发布状态无效', en: 'Invalid publication status' },
  'Image exceeds 100 MiB': { zh: '图片超过 100 MiB 上限', en: 'Image exceeds 100 MiB' },
  'Unsupported or invalid image file': { zh: '图片格式不受支持或文件已损坏', en: 'Unsupported or invalid image file' },
  'Photo could not be saved. Please retry.': { zh: '照片暂时无法保存，请重试。当前内容已保留。', en: 'Photo could not be saved. Please retry. Your upload is preserved.' },
  'Missing required fields': { zh: '请填写所有必填信息', en: 'Missing required fields' },
  'Username already exists': { zh: '用户名已被使用', en: 'Username already exists' },
  'Invalid username or password': { zh: '用户名或密码错误', en: 'Invalid username or password' },
  'Title is required': { zh: '请输入作品标题', en: 'Title is required' },
  'Upload request is too large. Maximum request size is 160 MB.': { zh: '上传请求过大，最大支持 160 MB', en: 'Upload request is too large. Maximum request size is 160 MB.' },
  'Image data could not be decoded. Please retry with a smaller file.': { zh: '图片数据无法解析，请更换较小的文件后重试', en: 'Image data could not be decoded. Please retry with a smaller file.' },
  'Invalid tags': { zh: '题材标签格式无效', en: 'Invalid tags' },
  'User not found': { zh: '用户不存在', en: 'User not found' },
  'Invalid chunked request': { zh: '上传请求格式无效', en: 'Invalid chunked request' },
  'Incomplete request body': { zh: '上传内容不完整，请重试', en: 'Incomplete request body' },
  'Invalid content length': { zh: '上传内容长度无效', en: 'Invalid content length' },
  'Request body is too large.': { zh: '请求内容过大', en: 'Request body is too large.' },
  'Invalid request body.': { zh: '请求内容无效', en: 'Invalid request body.' },
  'Invalid multipart upload body.': { zh: '上传文件请求格式无效，请重试', en: 'Invalid multipart upload body.' },
  'Not found': { zh: '请求地址不存在', en: 'Not found' }
};

function localizeApiError(message, zhFallback, enFallback) {
  const translated = API_ERROR_MESSAGES[message];
  if (currentLang === 'zh') return translated?.zh || zhFallback;
  return translated?.en || message || enFallback;
}

const API = {
  async checkServer() {
    try {
      const res = await diagnosticFetch('/api/status', { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        isBackendAvailable = true;
        updateStorageBadge(true, data.data_dir);
        return true;
      }
      isBackendAvailable = false;
      updateStorageBadge(false);
    } catch (e) {
      isBackendAvailable = false;
      updateStorageBadge(false);
    }
    return false;
  },

  async getUsers() {
    if (isBackendAvailable) {
      try {
        const res = await diagnosticFetch('/api/users');
        const data = await res.json();
        return data.users || [];
      } catch (e) { console.error(e); }
    }
    return JSON.parse(localStorage.getItem('pv_users') || '[]');
  },

  async isUsernameAvailable(username) {
    if (isBackendAvailable) {
      const res = await diagnosticFetch(`/api/username-available?username=${encodeURIComponent(username)}`);
      const data = await res.json();
      return Boolean(data.available);
    }
    const users = JSON.parse(localStorage.getItem('pv_users') || '[]');
    return !users.some(user => (user.username || '').trim().toLowerCase() === username.trim().toLowerCase());
  },

  async getCurrentUser() {
    if (!isBackendAvailable || !authToken) return null;
    const res = await diagnosticFetch('/api/me');
    if (!res.ok) return null;
    const data = await res.json();
    return data.user || null;
  },

  async updateUser(id, updateData) {
    if (isBackendAvailable) {
      const res = await diagnosticFetch(`/api/users/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(localizeApiError(data.error, '保存个人设置失败', 'Failed to save profile'));
      return data.user;
    }

    const users = JSON.parse(localStorage.getItem('pv_users') || '[]');
    const index = users.findIndex(user => user.id === id || user.username === currentUser?.username);
    if (index === -1) throw new Error(currentLang==='zh'?'用户不存在':'User not found');
    Object.assign(users[index], updateData);
    localStorage.setItem('pv_users', JSON.stringify(users));
    return users[index];
  },

  async registerUser(user) {
    if (isBackendAvailable) {
      const res = await diagnosticFetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(user)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(localizeApiError(data.error, '注册失败', 'Registration failed'));
      authToken = data.token || '';
      if (authToken) localStorage.setItem('pv_token', authToken);
      return data.user;
    } else {
      const users = JSON.parse(localStorage.getItem('pv_users') || '[]');
      if (users.find(u => u.username.trim().toLowerCase() === user.username.trim().toLowerCase())) {
        throw new Error(currentLang==='zh'?'用户名已被使用':'Username already exists');
      }
      user.role = users.length === 0 ? 'admin' : 'user';
      users.push(user);
      localStorage.setItem('pv_users', JSON.stringify(users));
      return user;
    }
  },

  async loginUser(username, password) {
    if (isBackendAvailable) {
      const res = await diagnosticFetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(localizeApiError(data.error, '用户名或密码错误', 'Invalid username or password'));
      authToken = data.token || '';
      if (authToken) localStorage.setItem('pv_token', authToken);
      return data.user;
    } else {
      const users = JSON.parse(localStorage.getItem('pv_users') || '[]');
      const user = users.find(u => u.username === username && u.password === password);
      if (!user) throw new Error(currentLang==='zh'?'用户名或密码错误':'Invalid username or password');
      if (!user.role) {
        user.role = 'user';
        localStorage.setItem('pv_users', JSON.stringify(users));
      }
      return user;
    }
  },

  async getPhotos() {
    if (isBackendAvailable) {
      const res = await diagnosticFetch('/api/photos');
      if (!res.ok) throw new Error(`Photo list request failed (${res.status})`);
      const data = await res.json();
      serverTimeOffset = Number.isFinite(data.server_time) ? data.server_time - Date.now() : 0;
      return (data.photos || []).map(photo => ({
        ...photo,
        imageUrl: assetUrl(photo.imageUrl),
        dataUrl: assetUrl(photo.dataUrl)
      }));
    }
    const photos = JSON.parse(localStorage.getItem('pv_photos') || '[]');
    const now = Date.now();
    let changed = false;
    for (const photo of photos) {
      if (photo.status === 'scheduled' && photo.publishAt && photo.publishAt <= now) {
        photo.status = 'published';
        changed = true;
      }
    }
    if (changed) localStorage.setItem('pv_photos', JSON.stringify(photos));
    return photos;
  },

  async savePhoto(photo) {
    if (isBackendAvailable) {
      const sendJson = async () => diagnosticFetch('/api/photos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({...photo, dataUrl: photo.dataUrl || (photo.file ? await readFileAsDataURL(photo.file) : '')})
      });
      let res;
      if (photo.file && typeof File !== 'undefined' && photo.file instanceof File) {
        const metadata = { ...photo };
        delete metadata.file;
        delete metadata.dataUrl;
        const formData = new FormData();
        formData.append('metadata', JSON.stringify(metadata));
        formData.append('file', photo.file, photo.file.name || photo.filename || 'photo.jpg');
        res = await diagnosticFetch('/api/photos', { method: 'POST', body: formData });
        if (!res.ok && res.status === 400) res = await sendJson();
      } else {
        res = await sendJson();
      }
      const data = await res.json();
      if (!res.ok) {
        const error = new Error(localizeApiError(data.error, '保存照片失败', 'Failed to save photo'));
        error.status = res.status;
        throw error;
      }
      return {
        ...data.photo,
        imageUrl: assetUrl(data.photo?.imageUrl),
        dataUrl: assetUrl(data.photo?.dataUrl)
      };
    } else {
      const photos = JSON.parse(localStorage.getItem('pv_photos') || '[]');
      const { file, ...photoData } = photo;
      const savedPhoto = {
        ...photoData,
        id: photo.id || (crypto.randomUUID ? crypto.randomUUID() : `pv_${Date.now()}_${Math.random().toString(16).slice(2)}`)
      };
      photos.unshift(savedPhoto);
      localStorage.setItem('pv_photos', JSON.stringify(photos));
      return savedPhoto;
    }
  },

  async updatePhoto(id, updateData) {
    if (isBackendAvailable) {
      const res = await diagnosticFetch(`/api/photos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(localizeApiError(data.error, '更新照片失败', 'Failed to update photo'));
      }
      return true;
    } else {
      const photos = JSON.parse(localStorage.getItem('pv_photos') || '[]');
      const idx = photos.findIndex(p => p.id === id);
      if (idx !== -1) {
        if (!canManagePhoto(photos[idx])) {
          throw new Error(currentLang === 'zh' ? '权限不足：您只能编辑自己上传的作品' : 'Permission denied: you can only edit your own photos');
        }
        if (updateData.action === 'publish_now') {
          if (!isPhotoOwner(photos[idx]) || photos[idx].status !== 'scheduled') return false;
          Object.assign(photos[idx], { status: 'published', publishAt: Date.now() });
        } else {
          Object.assign(photos[idx], updateData);
        }
        localStorage.setItem('pv_photos', JSON.stringify(photos));
      }
      return true;
    }
  },

  async deletePhoto(id) {
    if (isBackendAvailable) {
      const res = await diagnosticFetch(`/api/photos/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(localizeApiError(data.error, '删除照片失败', 'Failed to delete photo'));
      }
      return true;
    } else {
      let photos = JSON.parse(localStorage.getItem('pv_photos') || '[]');
      const target = photos.find(p => p.id === id);
      if (target && !canManagePhoto(target)) {
        throw new Error(currentLang === 'zh' ? '权限不足：您只能删除自己上传的作品' : 'Permission denied: you can only delete your own photos');
      }
      photos = photos.filter(p => p.id !== id);
      localStorage.setItem('pv_photos', JSON.stringify(photos));
      return true;
    }
  }
};

// ═══ STATE ════════════════════════════════════════════════
let currentUser = null;
let currentFile = null;
let pendingUpload = null;
let uploadInProgress = false;
let resumeUploadAfterLogin = false;
let currentExif = null;
let currentPhotoId = null;
let allPhotos = [];
let filteredPhotos = [];
let charts = {};
let currentGalleryTab = 'published';
let photoMap = null;
let photoMapMarkers = [];
let photoMapLayers = {};
let photoMapLayerControl = null;
let serverTimeOffset = 0;
let publicationRefreshInProgress = false;
const scheduledImageRequests = new Map();

// Helper functions for Role-Based Access Control (RBAC)
function isAdmin() {
  return currentUser?.role === 'admin';
}

function isPhotoOwner(photo) {
  return currentUser && photo && photo.uploader === currentUser.username;
}

function canManagePhoto(photo) {
  return Boolean(photo && currentUser && (isPhotoOwner(photo) || (isAdmin() && isPublishedPhoto(photo))));
}

// Older local records were saved without a status and were already public.
function isPublishedPhoto(photo) {
  return photo.status === 'published' || photo.status == null;
}

function galleryTabPhotos(photos = allPhotos) {
  if (currentGalleryTab === 'scheduled') {
    return photos.filter(photo => photo.status === 'scheduled' && isPhotoOwner(photo));
  }
  return photos.filter(isPublishedPhoto);
}

function releaseScheduledImages(keep = new Set()) {
  for (const [photoId, request] of scheduledImageRequests) {
    if (keep.has(photoId)) continue;
    scheduledImageRequests.delete(photoId);
    request.controller.abort();
    if (request.objectUrl) URL.revokeObjectURL(request.objectUrl);
  }
}

async function setScheduledImage(element, photo) {
  if (!authToken || !isPhotoOwner(photo)) return;
  const source = photo.imageUrl || photo.dataUrl;
  if (!source || source.startsWith('data:')) return;
  element.dataset.scheduledPhoto = photo.id;
  let request = scheduledImageRequests.get(photo.id);
  if (!request) {
    request = { controller: new AbortController(), objectUrl: '' };
    scheduledImageRequests.set(photo.id, request);
    request.promise = fetch(source, {
      headers: { Authorization: `Bearer ${authToken}` },
      signal: request.controller.signal
    }).then(response => {
      if (!response.ok) throw new Error(`Image request failed (${response.status})`);
      return response.blob();
    }).then(blob => {
      if (scheduledImageRequests.get(photo.id) !== request) return '';
      request.objectUrl = URL.createObjectURL(blob);
      return request.objectUrl;
    }).catch(() => {
      if (scheduledImageRequests.get(photo.id) === request) scheduledImageRequests.delete(photo.id);
      return '';
    });
  }
  const url = await request.promise;
  if (url && element.isConnected && element.dataset.scheduledPhoto === photo.id &&
      scheduledImageRequests.get(photo.id) === request) {
    element.src = url;
  }
}

function requireAdmin() {
  if (isAdmin()) return true;
  showToast(currentLang === 'zh' ? '此功能仅限管理员使用' : 'Administrator access required', 'error');
  return false;
}

// iOS Clock Timer Wheel State
let timerHours = 0;
let timerMinutes = 15;
let timerSeconds = 0;
let countdownInterval = null;

// ═══ INIT ═════════════════════════════════════════════════
window.addEventListener('DOMContentLoaded', async () => {
  applyTheme(themePreference, false);
  applyLanguage(currentLang);
  applyDeveloperMode(developerMode, false, false);
  await API.checkServer();
  initIosTimerWheels();

  const savedSession = localStorage.getItem('pv_session');
  if (savedSession) {
    try {
      const savedUser = JSON.parse(savedSession);
      currentUser = isBackendAvailable ? await API.getCurrentUser() : savedUser;
      if (currentUser) {
        if (!currentUser.role) currentUser.role = currentUser.username?.toLowerCase() === 'peterqian' ? 'admin' : 'user';
        localStorage.setItem('pv_session', JSON.stringify(currentUser));
        bootApp();
        return;
      }
    } catch (e) {
      // Fall through to the login screen when a saved session expired.
    }
    localStorage.removeItem('pv_session');
    localStorage.removeItem('pv_token');
    authToken = '';
  }
  document.getElementById('auth-overlay').classList.add('active');
});

const systemThemeQuery = window.matchMedia('(prefers-color-scheme: light)');
systemThemeQuery.addEventListener?.('change', () => {
  if (themePreference === 'system') applyTheme('system', false);
});

function getResolvedTheme(preference) {
  return preference === 'system'
    ? (systemThemeQuery.matches ? 'light' : 'dark')
    : preference;
}

function applyTheme(preference, persist = true) {
  themePreference = ['dark', 'light', 'system'].includes(preference) ? preference : 'system';
  if (persist) localStorage.setItem('pv_theme', themePreference);
  document.documentElement.dataset.theme = getResolvedTheme(themePreference);

  ['dark', 'light', 'system'].forEach(theme => {
    const radio = document.getElementById(`theme-${theme}`);
    if (radio) radio.checked = themePreference === theme;
  });
}

function setThemePreference(preference) {
  applyTheme(preference);
  if (currentUser && isAdmin()) renderStats();
  showToast(currentLang === 'zh' ? '主题设置已更新' : 'Theme updated', 'success');
}

function applyDeveloperMode(enabled, persist = true, notify = true) {
  developerMode = Boolean(enabled);
  if (persist) localStorage.setItem('pv_developer_mode', String(developerMode));
  document.documentElement.classList.toggle('developer-mode', developerMode);
  const toggle = document.getElementById('developer-version-toggle');
  if (toggle) toggle.checked = developerMode;
  updateDeveloperVisibility();
  if (notify) {
    const dict = I18N[currentLang] || I18N.zh;
    showToast(developerMode ? dict.developerVersionOn : dict.developerVersionOff, 'success');
  }
}

function setDeveloperMode(enabled) {
  applyDeveloperMode(enabled, true, true);
}

function updateDeveloperVisibility() {
  const admin = isAdmin();
  document.querySelectorAll('.admin-only').forEach(el => {
    el.classList.toggle('hidden', !admin);
  });
  document.querySelectorAll('.developer-only').forEach(el => {
    el.classList.toggle('hidden', !admin || !developerMode);
  });
  const toggle = document.getElementById('developer-version-toggle');
  if (toggle) toggle.disabled = !admin;
  if (!admin && document.getElementById('page-stats')?.classList.contains('active')) showPage('gallery');
  if ((!admin || !developerMode) && document.getElementById('stab-storage')?.classList.contains('active')) switchSettingsTab('language');
  if (!admin && document.getElementById('stab-connection')?.classList.contains('active')) switchSettingsTab('language');
}

function requireDeveloperMode() {
  if (!requireAdmin()) return false;
  if (developerMode) return true;
  showToast(currentLang === 'zh' ? '请先开启开发者版本' : 'Enable Developer Version first', 'error');
  return false;
}

function applyLanguage(lang) {
  currentLang = lang;
  localStorage.setItem('pv_lang', lang);
  const dict = I18N[lang] || I18N.zh;
  updateLoginPasswordToggle();
  updateStorageBadge();

  // Translate all [data-i18n]
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) {
      el.textContent = dict[key];
    }
  });

  // Translate placeholders
  const searchInput = document.getElementById('search-input');
  if (searchInput) searchInput.placeholder = dict.searchFuzzyPlaceholder || dict.searchPlaceholder;
  const loginUsername = document.getElementById('login-username');
  if (loginUsername) loginUsername.placeholder = dict.authUsernamePlaceholder;
  const loginPassword = document.getElementById('login-password');
  if (loginPassword) loginPassword.placeholder = dict.authPasswordPlaceholder;
  const regUsername = document.getElementById('reg-username');
  if (regUsername) regUsername.placeholder = dict.regUsernamePlaceholder;
  const regPassword = document.getElementById('reg-password');
  if (regPassword) regPassword.placeholder = dict.regPasswordPlaceholder;
  const authLanguageToggle = document.getElementById('auth-language-toggle');
  if (authLanguageToggle) {
    authLanguageToggle.textContent = lang === 'zh' ? 'EN' : '中文';
    authLanguageToggle.setAttribute('aria-label', lang === 'zh' ? 'Switch to English' : '切换至简体中文');
    authLanguageToggle.title = lang === 'zh' ? 'Switch to English' : '切换至简体中文';
  }
  const upTitle = document.getElementById('upload-title');
  if (upTitle) upTitle.placeholder = dict.titlePlaceholder;
  const upDesc = document.getElementById('upload-desc');
  if (upDesc) upDesc.placeholder = dict.descPlaceholder;
  const upTags = document.getElementById('upload-tags');
  if (upTags) upTags.placeholder = dict.tagsPlaceholder;
  const ovCam = document.getElementById('ov-camera');
  if (ovCam) ovCam.placeholder = dict.cameraPlaceholder;
  const ovAp = document.getElementById('ov-aperture');
  if (ovAp) ovAp.placeholder = dict.aperturePlaceholder;
  const ovSh = document.getElementById('ov-shutter');
  if (ovSh) ovSh.placeholder = dict.shutterPlaceholder;
  const ovIso = document.getElementById('ov-iso');
  if (ovIso) ovIso.placeholder = dict.isoPlaceholder;
  const uploadCategory = document.getElementById('upload-category');
  if (uploadCategory) {
    uploadCategory.placeholder = dict.categoryInputPlaceholder;
    const selectedCategory = document.querySelector('#category-pills .cat-pill.selected');
    if (selectedCategory && document.activeElement !== uploadCategory) {
      const categoryKey = selectedCategory.dataset.i18n;
      const categoryLabels = [selectedCategory.dataset.cat, I18N.zh[categoryKey], I18N.en[categoryKey]];
      if (!uploadCategory.value.trim() || categoryLabels.includes(uploadCategory.value.trim())) {
        uploadCategory.value = dict[categoryKey] || selectedCategory.dataset.cat;
        uploadCategory.dataset.categoryCanonical = selectedCategory.dataset.cat;
      }
    }
  }
  const editCamera = document.getElementById('edit-camera');
  if (editCamera) editCamera.placeholder = dict.editCameraPlaceholder;
  const editAperture = document.getElementById('edit-aperture');
  if (editAperture) editAperture.placeholder = dict.editAperturePlaceholder;
  const editShutter = document.getElementById('edit-shutter');
  if (editShutter) editShutter.placeholder = dict.editShutterPlaceholder;
  const editIso = document.getElementById('edit-iso');
  if (editIso) editIso.placeholder = dict.editIsoPlaceholder;
  ['ov', 'edit'].forEach(prefix => {
    [['focal', lang === 'zh' ? '焦距，例如 50mm' : 'Focal length, e.g. 50mm'],
     ['date', lang === 'zh' ? '拍摄日期，例如 2026-12-11' : 'Date taken, e.g. 2026-12-11'],
     ['lens', lang === 'zh' ? '镜头型号（可选）' : 'Lens model (optional)']].forEach(([field, placeholder]) => {
      const input = document.getElementById(`${prefix}-${field}`);
      if (input) { input.placeholder = placeholder; input.setAttribute('aria-label', placeholder); }
    });
  });
  const timezoneHint = document.getElementById('publish-timezone');
  if (timezoneHint) timezoneHint.textContent = (lang === 'zh' ? '使用设备时区：' : 'Device time zone: ') + Intl.DateTimeFormat().resolvedOptions().timeZone;

  const ovLoc = document.getElementById('ov-location');
  if (ovLoc) ovLoc.placeholder = dict.locationPlaceholder || (lang==='zh'?'例如：上海 外滩 / 西湖':'e.g. The Bund, Shanghai');
  const ovLat = document.getElementById('ov-lat');
  if (ovLat) ovLat.placeholder = dict.latitudePlaceholder || (lang==='zh'?'纬度 (如 31.2304)':'Latitude (e.g. 31.2304)');
  const ovLon = document.getElementById('ov-lon');
  if (ovLon) ovLon.placeholder = dict.longitudePlaceholder || (lang==='zh'?'经度 (如 121.4737)':'Longitude (e.g. 121.4737)');

  const editLoc = document.getElementById('edit-location');
  if (editLoc) editLoc.placeholder = dict.editLocationPlaceholder || (lang==='zh'?'拍摄地点，例如 上海 外滩':'Location name, e.g. The Bund');
  const editLat = document.getElementById('edit-lat');
  if (editLat) editLat.placeholder = dict.editLatPlaceholder || (lang==='zh'?'纬度 Latitude':'Latitude');
  const editLon = document.getElementById('edit-lon');
  if (editLon) editLon.placeholder = dict.editLonPlaceholder || (lang==='zh'?'经度 Longitude':'Longitude');

  const diagnosticOutput = document.getElementById('diagnostic-log-output');
  if (diagnosticOutput) diagnosticOutput.placeholder = dict.diagnosticsPlaceholder;

  // Update Settings Radio
  const zhRadio = document.getElementById('lang-zh');
  const enRadio = document.getElementById('lang-en');
  if (zhRadio && enRadio) {
    zhRadio.checked = (lang === 'zh');
    enRadio.checked = (lang === 'en');
  }
  const developerToggle = document.getElementById('developer-version-toggle');
  if (developerToggle) {
    developerToggle.setAttribute('aria-label', lang === 'zh' ? '开发者版本' : 'Developer Version');
  }

  ['dark', 'light', 'system'].forEach(theme => {
    const radio = document.getElementById(`theme-${theme}`);
    if (radio) radio.checked = themePreference === theme;
  });

  // Update dynamic units in timer
  updateTimerCalculation();
  const selectedPublishMode = document.querySelector('input[name="publishMode"]:checked');
  if (selectedPublishMode) togglePublishMode(selectedPublishMode.value);
  if (currentUser) {
    renderGallery();
    const mapPage = document.getElementById('page-map');
    if (mapPage && mapPage.classList.contains('active')) {
      setupMapLayerControl();
      renderPhotoMap();
    }
    if (isAdmin()) {
      renderStats();
    }
  }
}

function changeLanguage(lang) {
  applyLanguage(lang);
  showToast(lang === 'zh' ? '已切换为简体中文' : 'Language switched to English', 'success');
}

function toggleAuthLanguage() {
  applyLanguage(currentLang === 'zh' ? 'en' : 'zh');
}

function updateStorageBadge(connected, path) {
  if (typeof connected === 'boolean') {
    storageConnectionState = { connected, path: connected ? (path || 'project_web/data/') : '' };
  }
  const status = document.getElementById('connection-status-value');
  const directory = document.getElementById('connection-data-path');
  if (!status || !directory) return;
  const isZh = currentLang === 'zh';
  const state = storageConnectionState;
  status.textContent = state === null
    ? (isZh ? '正在检查连接' : 'Checking connection')
    : state.connected
      ? (isZh ? '🟢 本地服务已连接' : '🟢 Backend Active')
      : (isZh ? '🟡 单机模式（本地服务未连接）' : '🟡 Offline Mode (backend disconnected)');
  directory.textContent = state?.connected ? state.path : (isZh ? '浏览器本地存储' : 'Browser local storage');
}

async function bootApp() {
  document.getElementById('auth-overlay').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');
  document.getElementById('user-display-name').textContent = currentUser.username;
  document.getElementById('user-avatar').textContent = (currentUser.username[0] || 'U').toUpperCase();
  document.getElementById('profile-menu-username').textContent = currentUser.username;

  // RBAC UI badges and classes
  const isAdm = isAdmin();
  document.documentElement.classList.toggle('is-admin', isAdm);

  const roleBadge = document.getElementById('user-role-badge');
  if (roleBadge) {
    roleBadge.textContent = isAdm ? (currentLang === 'zh' ? '👑 管理员' : '👑 Admin') : (currentLang === 'zh' ? '📷 摄影师' : '📷 Photographer');
    roleBadge.className = 'user-role-badge ' + (isAdm ? 'admin' : 'user');
  }

  const menuRole = document.getElementById('profile-menu-role');
  if (menuRole) {
    menuRole.textContent = isAdm ? (currentLang === 'zh' ? '👑 网站管理员' : '👑 Administrator') : (currentLang === 'zh' ? '📷 摄影师用户' : '📷 Photographer');
    menuRole.className = 'user-role-badge-menu ' + (isAdm ? 'admin' : 'user');
  }

  const setRole = document.getElementById('settings-user-role');
  if (setRole) {
    setRole.textContent = isAdm ? (currentLang === 'zh' ? 'PhotoVault 网站管理员' : 'PhotoVault Administrator') : (currentLang === 'zh' ? 'PhotoVault 摄影师用户' : 'PhotoVault Photographer');
  }

  // Settings card info
  const setAvatar = document.getElementById('settings-avatar');
  const setUname = document.getElementById('settings-username');
  if (setAvatar) setAvatar.textContent = (currentUser.username[0] || 'U').toUpperCase();
  if (setUname) setUname.textContent = currentUser.username;

  updateDeveloperVisibility();
  renderProfileTags();
  await loadPhotos();
  startGlobalCountdownTicker();
  showPage('gallery');
}

async function loadPhotos() {
  const viewer = currentUser;
  const photos = await API.getPhotos();
  if (viewer !== currentUser) return;
  allPhotos = photos.filter(photo => isPublishedPhoto(photo) || isPhotoOwner(photo));
  releaseScheduledImages(new Set(allPhotos.filter(photo => photo.status === 'scheduled').map(photo => photo.id)));
  updateGalleryCounts();
  applyFilters();
}

function startGlobalCountdownTicker() {
  if (countdownInterval) clearInterval(countdownInterval);
  countdownInterval = setInterval(async () => {
    const now = Date.now() + (isBackendAvailable ? serverTimeOffset : 0);
    const due = allPhotos.some(photo => photo.status === 'scheduled' && photo.publishAt && photo.publishAt <= now);
    if (due && !publicationRefreshInProgress) {
      publicationRefreshInProgress = true;
      try {
        await loadPhotos();
        if (currentPhotoId && allPhotos.some(photo => photo.id === currentPhotoId && isPublishedPhoto(photo))) {
          openPhotoModal(currentPhotoId);
        }
        if (photoMap) renderPhotoMap();
        if (isAdmin()) renderStats();
      } catch (error) {
        console.error(error);
      } finally {
        publicationRefreshInProgress = false;
      }
    }
    if (currentGalleryTab === 'scheduled') {
      updateScheduledCardsCountdown();
    }

    if (currentPhotoId) {
      const p = allPhotos.find(x => x.id === currentPhotoId);
      if (p && p.status === 'scheduled') {
        const remaining = Math.max(0, Math.floor((p.publishAt - now) / 1000));
        const timerEl = document.getElementById('modal-countdown-timer');
        if (timerEl) timerEl.textContent = formatDuration(remaining);
      }
    }
  }, 1000);
}

function updateScheduledCardsCountdown() {
  const now = Date.now() + (isBackendAvailable ? serverTimeOffset : 0);
  document.querySelectorAll('.card-scheduled-countdown').forEach(el => {
    const target = parseInt(el.dataset.publishAt, 10);
    if (target) {
      const remaining = Math.max(0, Math.floor((target - now) / 1000));
      el.textContent = formatDuration(remaining);
    }
  });
}

function updateGalleryCounts() {
  const pubCount = allPhotos.filter(isPublishedPhoto).length;
  const schedCount = allPhotos.filter(p => p.status === 'scheduled' && isPhotoOwner(p)).length;
  const pubEl = document.getElementById('gallery-pub-count');
  const schedEl = document.getElementById('gallery-sched-count');
  if (pubEl) pubEl.textContent = pubCount;
  if (schedEl) schedEl.textContent = schedCount;
}

// ═══ AUTH ═════════════════════════════════════════════════
function updateLoginPasswordToggle() {
  const input = document.getElementById('login-password');
  const button = document.getElementById('login-password-toggle');
  if (!input || !button) return;
  const visible = input.type === 'text';
  const label = currentLang === 'zh'
    ? (visible ? '隐藏密码' : '显示密码')
    : (visible ? 'Hide password' : 'Show password');
  button.setAttribute('aria-pressed', String(visible));
  button.setAttribute('aria-label', label);
  button.title = label;
}

function toggleLoginPassword() {
  const input = document.getElementById('login-password');
  if (!input) return;
  input.type = input.type === 'password' ? 'text' : 'password';
  updateLoginPasswordToggle();
  input.focus({ preventScroll: true });
}

function switchAuthTab(tab) {
  document.getElementById('login-form').classList.toggle('hidden', tab !== 'login');
  document.getElementById('register-form').classList.toggle('hidden', tab !== 'register');
  document.getElementById('tab-login').classList.toggle('active', tab === 'login');
  document.getElementById('tab-register').classList.toggle('active', tab === 'register');
  clearAuthErrors();
}

function clearAuthErrors() {
  ['login-error','reg-error','reg-username-error'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = '';
      el.classList.add('hidden');
    }
  });
}

function showError(id, msg) {
  const el = document.getElementById(id);
  if (el) {
    el.textContent = msg;
    el.classList.remove('hidden');
  }
}

async function validateRegistrationUsername() {
  const input = document.getElementById('reg-username');
  if (!input) return true;
  const username = input.value.trim();
  if (!username) return true;

  const exists = !(await API.isUsernameAvailable(username));
  if (exists) {
    showError('reg-username-error', currentLang === 'zh' ? '用户名已被使用，请换一个用户名' : 'Username already exists. Please choose another.');
    return false;
  }

  const error = document.getElementById('reg-username-error');
  if (error && (error.textContent.includes('用户名已被使用') || error.textContent.includes('Username already exists'))) {
    error.textContent = '';
    error.classList.add('hidden');
  }
  return true;
}

async function handleLogin(e) {
  e.preventDefault();
  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value;
  try {
    const user = await API.loginUser(username, password);
    currentUser = user;
    localStorage.setItem('pv_session', JSON.stringify(user));
    await bootApp();
    if (resumeUploadAfterLogin && currentFile) {
      resumeUploadAfterLogin = false;
      showPage('upload');
    }
    const msg = currentLang === 'zh' ? `登录成功，欢迎回来 ${username}！` : `Welcome back, ${username}!`;
    showToast(msg, 'success');
  } catch (err) {
    showError('login-error', err.message || (currentLang==='zh'?'登录失败':'Login failed'));
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const username = document.getElementById('reg-username').value.trim();
  const password = document.getElementById('reg-password').value;
  const tags     = Array.from(document.querySelectorAll('#interest-tags .tag-option.selected')).map(t => t.dataset.tag);

  if (!(await validateRegistrationUsername())) return;

  try {
    const user = await API.registerUser({ username, password, tags });
    currentUser = user;
    localStorage.setItem('pv_session', JSON.stringify(user));
    const msg = currentLang === 'zh' ? '注册成功！数据已保存' : 'Registration successful! Data saved';
    showToast(msg, 'success');
    bootApp();
  } catch (err) {
    const duplicateError = err.message === 'Username already exists' || err.message === '用户名已被使用';
    showError(duplicateError ? 'reg-username-error' : 'reg-error', duplicateError
      ? (currentLang === 'zh' ? '用户名已被使用，请换一个用户名' : 'Username already exists. Please choose another.')
      : (err.message || (currentLang==='zh'?'注册失败':'Registration failed')));
  }
}

function toggleTag(el) {
  el.classList.toggle('selected');
}

function handleLogout() {
  currentUser = null;
  localStorage.removeItem('pv_session');
  localStorage.removeItem('pv_token');
  authToken = '';
  allPhotos = [];
  filteredPhotos = [];
  closePhotoModal();
  closeEditModal();
  releaseScheduledImages();
  document.getElementById('gallery-grid').replaceChildren();
  document.documentElement.classList.remove('is-admin');
  document.getElementById('app').classList.add('hidden');
  document.getElementById('auth-overlay').classList.remove('hidden');
  document.getElementById('login-username').value = '';
  document.getElementById('login-password').value = '';
  const pMenu = document.getElementById('profile-menu');
  if (pMenu) pMenu.classList.add('hidden');
  switchAuthTab('login');
  if (countdownInterval) {
    clearInterval(countdownInterval);
    countdownInterval = null;
  }
  Object.values(charts).forEach(c => c && c.destroy && c.destroy());
  charts = {};
}

// ═══ NAVIGATION ═══════════════════════════════════════════
function showPage(page) {
  if (page === 'stats' && !isAdmin()) {
    showToast(currentLang === 'zh' ? '👑 全站数据统计仪表盘为网站管理员专属功能' : '👑 Statistics dashboard is restricted to administrators', 'error');
    page = 'gallery';
  }
  ['gallery', 'map', 'upload', 'stats'].forEach(p => {
    const pageEl = document.getElementById('page-' + p);
    const navEl = document.getElementById('nav-' + p);
    if (pageEl) {
      const restricted = p === 'stats' && !isAdmin();
      pageEl.classList.toggle('hidden', restricted);
      pageEl.classList.toggle('active', !restricted && p === page);
    }
    if (navEl) navEl.classList.toggle('active', p === page);
  });
  if (page === 'gallery') applyFilters();
  if (page === 'map')     { initPhotoMap(); renderPhotoMap(); }
  if (page === 'stats')   renderStats();
  if (page === 'upload')  {
    resetUploadForm();
    initIosTimerWheels();
  }
}

function switchGalleryTab(tab) {
  currentGalleryTab = tab;
  document.getElementById('gtab-published').classList.toggle('active', tab === 'published');
  document.getElementById('gtab-scheduled').classList.toggle('active', tab === 'scheduled');
  applyFilters();
}

// ═══ PROFILE MENU & SETTINGS MODAL ════════════════════════
function toggleProfileMenu() {
  document.getElementById('profile-menu').classList.toggle('hidden');
}

document.addEventListener('click', e => {
  const menu = document.getElementById('profile-menu');
  const wrap = document.querySelector('.user-avatar-wrap');
  if (menu && wrap && !menu.contains(e.target) && !wrap.contains(e.target)) {
    menu.classList.add('hidden');
  }
});

function renderProfileTags() {
  const el = document.getElementById('profile-tags-display');
  if (!el || !currentUser) return;
  if (currentUser.tags && currentUser.tags.length) {
    el.innerHTML = currentUser.tags.map(t => `<span class="modal-tag">${esc(t)}</span>`).join('');
  } else {
    el.innerHTML = `<span style="color:var(--text-muted);font-size:12px">${currentLang==='zh'?'暂无题材标签':'No genre tags'}</span>`;
  }
}

// macOS Settings Modal
function openSettingsModal() {
  const menu = document.getElementById('profile-menu');
  if (menu) menu.classList.add('hidden');

  // Fill in profile fields in Settings
  if (currentUser) {
    document.getElementById('set-username').value = currentUser.username || '';
    
    // Select user tags in settings
    const tagsContainer = document.getElementById('settings-tags');
    if (tagsContainer) {
      tagsContainer.querySelectorAll('.tag-option').forEach(tagEl => {
        const t = tagEl.dataset.tag;
        tagEl.classList.toggle('selected', (currentUser.tags || []).includes(t));
      });
    }
  }

  // Ensure current language radio is checked
  const zhRadio = document.getElementById('lang-zh');
  const enRadio = document.getElementById('lang-en');
  if (zhRadio && enRadio) {
    zhRadio.checked = (currentLang === 'zh');
    enRadio.checked = (currentLang === 'en');
  }

  switchSettingsTab('language');
  document.getElementById('settings-modal').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeSettingsModal() {
  document.getElementById('settings-modal').classList.add('hidden');
  document.body.style.overflow = '';
}

function closeSettingsModalEvent(e) {
  if (e.target === document.getElementById('settings-modal')) {
    closeSettingsModal();
  }
}

function switchSettingsTab(tabKey) {
  if (tabKey === 'storage' && (!isAdmin() || !developerMode)) tabKey = 'language';
  if (tabKey === 'connection' && !isAdmin()) tabKey = 'language';
  ['language', 'appearance', 'profile', 'connection', 'storage', 'about'].forEach(k => {
    const navBtn = document.getElementById('snav-' + k);
    const pane = document.getElementById('stab-' + k);
    if (navBtn) navBtn.classList.toggle('active', k === tabKey);
    if (pane) pane.classList.toggle('active', k === tabKey);
  });
}

async function saveSettingsProfile() {
  if (!currentUser) return;
  const tags = Array.from(document.querySelectorAll('#settings-tags .tag-option.selected')).map(t => t.dataset.tag);

  try {
    const updatedUser = await API.updateUser(currentUser.id, { tags });
    currentUser = { ...currentUser, ...updatedUser };
    localStorage.setItem('pv_session', JSON.stringify(currentUser));
    renderProfileTags();

    const msg = currentLang === 'zh' ? '个人设置已保存！' : 'Preferences saved!';
    showToast(msg, 'success');
    closeSettingsModal();
  } catch (err) {
    showToast(err.message || (currentLang === 'zh' ? '保存失败' : 'Save failed'), 'error');
  }
}

async function exportDataJson(type) {
  if (!requireDeveloperMode()) return;
  const rawData = type === 'photos' ? allPhotos : await API.getUsers();
  const data = type === 'users'
    ? rawData.map(({ password, ...user }) => user)
    : rawData;
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${type}_export_${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast(currentLang === 'zh' ? `已导出 ${type}.json` : `Exported ${type}.json`, 'success');
}

function diagnosticContext() {
  return {
    generatedAt: new Date().toISOString(),
    appVersion: '2.2.1',
    page: window.location.pathname,
    apiMode: API_BASE ? 'configured-api' : 'same-origin',
    language: currentLang,
    theme: themePreference,
    developerMode,
    backendAvailable: isBackendAvailable,
    online: navigator.onLine,
    userAgent: navigator.userAgent
  };
}

async function generateDiagnosticLog() {
  if (!requireDeveloperMode()) return '';
  appendDiagnosticLog('info', 'diagnostic_report_requested');
  let server = { available: false, error: 'Server diagnostics unavailable' };
  try {
    const response = await diagnosticFetch('/api/diagnostics');
    const data = await response.json();
    if (response.ok) {
      server = {
        available: true,
        serverTime: data.server_time,
        serverPid: data.server_pid,
        serverLog: data.server_log || '',
        recentEvents: data.recent_events || []
      };
    } else {
      server = { available: false, status: response.status, error: data.error || 'Diagnostics request failed' };
    }
  } catch (error) {
    server = { available: false, error: error?.message || String(error) };
  }

  const report = {
    context: diagnosticContext(),
    clientLogs: diagnosticLogs.slice(-MAX_DIAGNOSTIC_LOGS),
    server
  };
  const text = JSON.stringify(report, null, 2);
  const output = document.getElementById('diagnostic-log-output');
  if (output) output.value = text;
  showToast((I18N[currentLang] || I18N.zh).logGenerated, 'success');
  return text;
}

async function copyDiagnosticLog() {
  const text = await generateDiagnosticLog();
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const output = document.getElementById('diagnostic-log-output');
    if (output) {
      output.focus();
      output.select();
      document.execCommand('copy');
    }
  }
  showToast((I18N[currentLang] || I18N.zh).logCopied, 'success');
}

async function downloadDiagnosticLog() {
  const text = await generateDiagnosticLog();
  if (!text) return;
  const blob = new Blob([text], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `photovault-diagnostic-${Date.now()}.json`;
  link.click();
  URL.revokeObjectURL(url);
  showToast((I18N[currentLang] || I18N.zh).logDownloaded, 'success');
}

// ═══ GALLERY ══════════════════════════════════════════════
function renderGallery(photos) {
  photos = galleryTabPhotos(photos);

  filteredPhotos = photos;
  const grid  = document.getElementById('gallery-grid');
  const empty = document.getElementById('gallery-empty');

  populateFilterDropdowns();

  if (!photos.length) {
    grid.innerHTML = '';
    empty.classList.remove('hidden');
    const emptyTitle = document.getElementById('empty-title');
    const emptySub = document.getElementById('empty-sub');
    if (currentGalleryTab === 'scheduled') {
      emptyTitle.textContent = currentLang === 'zh' ? '定时发布队列为空' : 'Scheduled Queue is Empty';
      emptySub.textContent = currentLang === 'zh' ? '在上传照片时选择“定时上传”，即可在此处查看倒计时队列' : 'Select "Scheduled Publish" during upload to see countdown here';
    } else {
      emptyTitle.textContent = currentLang === 'zh' ? '画廊暂无已发布照片' : 'No Photos in Gallery';
      emptySub.textContent = currentLang === 'zh' ? '上传并发布第一张摄影作品，或等待定时队列发布' : 'Upload your first photo or wait for scheduled releases';
    }
    return;
  }
  empty.classList.add('hidden');
  grid.innerHTML = photos.map(p => createPhotoCard(p)).join('');
  if (isBackendAvailable && currentGalleryTab === 'scheduled') {
    const byId = new Map(photos.map(photo => [photo.id, photo]));
    for (const image of grid.querySelectorAll('img[data-scheduled-photo]')) {
      setScheduledImage(image, byId.get(image.dataset.scheduledPhoto));
    }
  }
}

function createPhotoCard(p) {
  const imgSrc = p.imageUrl || p.dataUrl;
  const img = imgSrc
    ? `<img class="photo-thumb" ${isBackendAvailable && p.status === 'scheduled' && !imgSrc.startsWith('data:')
        ? `data-scheduled-photo="${esc(p.id)}"` : `src="${esc(imgSrc)}"`} alt="${esc(p.title)}" loading="lazy">`
    : `<div class="photo-thumb-placeholder">📷</div>`;

  const exif = p.exif || {};
  let badges = [
    `<span class="exif-badge">${esc(exif.aperture || 'N/A')}</span>`,
    `<span class="exif-badge">${esc(exif.shutter || 'N/A')}</span>`,
    `<span class="exif-badge">ISO ${esc(exif.iso || 'N/A')}</span>`,
  ].filter(Boolean).join('');

  if (!badges) {
    badges = `<span class="exif-badge" style="opacity:0.75;">${currentLang==='zh'?'无 EXIF':'No EXIF'}</span>`;
  }

  const catBadge = p.category ? `<span class="card-category-badge">${esc(p.category)}</span>` : '';

  let schedBadge = '';
  if (p.status === 'scheduled' && p.publishAt) {
    const remaining = Math.max(0, Math.floor((p.publishAt - Date.now()) / 1000));
    schedBadge = `
      <div class="card-scheduled-badge">
        <span>⏱️ ${currentLang==='zh'?'倒计时:':'Timer:'}</span>
        <span class="card-scheduled-countdown" data-publish-at="${p.publishAt}">${formatDuration(remaining)}</span>
      </div>`;
  }

  const locInfo = (p.locationName || exif.locationName)
    ? `<div class="photo-loc-badge">📍 ${esc(p.locationName || exif.locationName)}</div>`
    : '';

  return `
    <div class="photo-card" onclick="openPhotoModal('${p.id}')">
      <div class="photo-thumb-wrap">
        ${img}
        ${catBadge}
        ${schedBadge}
      </div>
      <div class="photo-info">
        <div class="photo-title">${esc(p.title)}</div>
        ${p.uploader ? `<span class="photo-owner">${currentLang === 'zh' ? '摄影师' : 'By'} · ${esc(p.uploader)}</span>` : ''}
        <div class="photo-exif-row">${badges}</div>
        <div class="photo-camera">${esc(exif.camera || 'N/A')}</div>
        ${locInfo}
      </div>
    </div>`;
}

function esc(str) {
  if (!str) return '';
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ═══ FILTERS & FUZZY SEARCH ENGINE ═════════════════════════
function populateFilterDropdowns() {
  const sets = { category: new Set(), aperture: new Set(), shutter: new Set(), iso: new Set(), camera: new Set() };
  galleryTabPhotos().forEach(p => {
    if (p.category) sets.category.add(p.category);
    const e = p.exif || {};
    if (e.aperture) sets.aperture.add(e.aperture);
    if (e.shutter)  sets.shutter.add(e.shutter);
    if (e.iso)      sets.iso.add(String(e.iso));
    if (e.camera)   sets.camera.add(e.camera);
  });

  const current = {
    category: document.getElementById('filter-category').value,
    aperture: document.getElementById('filter-aperture').value,
    shutter:  document.getElementById('filter-shutter').value,
    iso:      document.getElementById('filter-iso').value,
    camera:   document.getElementById('filter-camera').value,
  };

  const dict = I18N[currentLang] || I18N.zh;
  const configs = [
    { key: 'category', label: dict.allCategories },
    { key: 'aperture', label: dict.allApertures },
    { key: 'shutter',  label: dict.allShutters },
    { key: 'iso',      label: dict.allISO },
    { key: 'camera',   label: dict.allCameras }
  ];

  configs.forEach(({ key, label }) => {
    const sel = document.getElementById('filter-' + key);
    if (!sel) return;
    const sorted = [...sets[key]].sort();
    sel.innerHTML = `<option value="">${label}</option>` +
      sorted.map(v => `<option value="${esc(v)}" ${current[key]===v?'selected':''}>${esc(v)}</option>`).join('');
  });
}

function applyFilters() {
  const searchInput = document.getElementById('search-input');
  const searchRaw = (searchInput ? searchInput.value : '').trim();
  const searchTokens = searchRaw.toLowerCase().split(/\s+/).filter(Boolean);

  const clearBtn = document.getElementById('btn-clear-search');
  if (clearBtn) clearBtn.classList.toggle('hidden', !searchRaw);

  const cat     = document.getElementById('filter-category').value;
  const ap      = document.getElementById('filter-aperture').value;
  const sh      = document.getElementById('filter-shutter').value;
  const iso     = document.getElementById('filter-iso').value;
  const cam     = document.getElementById('filter-camera').value;

  const photos = galleryTabPhotos().filter(p => {
    const e = p.exif || {};
    const tagsStr = (p.tags || []).join(' ');
    const locStr = [p.locationName, e.locationName, e.latitude, e.longitude].filter(Boolean).join(' ');
    
    // Composite multi-field string for fuzzy search
    const composite = [
      p.title,
      p.category,
      p.description,
      tagsStr,
      e.camera,
      e.lens,
      e.focal,
      e.date,
      e.aperture,
      e.shutter,
      String(e.iso || ''),
      p.uploader,
      locStr
    ].filter(Boolean).join(' ').toLowerCase();

    // Every token in query must be matched somewhere (AND matching)
    const inSearch = searchTokens.length === 0 || searchTokens.every(token => composite.includes(token));
    const inCat = !cat || p.category === cat;
    const inAp  = !ap  || e.aperture === ap;
    const inSh  = !sh  || e.shutter  === sh;
    const inIso = !iso || String(e.iso) === iso;
    const inCam = !cam || e.camera   === cam;
    return inSearch && inCat && inAp && inSh && inIso && inCam;
  });

  const countEl = document.getElementById('search-result-count');
  if (countEl) {
    if (searchRaw || cat || ap || sh || iso || cam) {
      countEl.textContent = currentLang === 'zh'
        ? `🔍 模糊查询：共找到 ${photos.length} 张符合条件的作品`
        : `🔍 Fuzzy Query: Found ${photos.length} matching photos`;
      countEl.className = 'search-result-count highlight';
    } else {
      countEl.textContent = '';
      countEl.className = 'search-result-count';
    }
  }

  renderGallery(photos);
}

function clearSearchInput() {
  const searchInput = document.getElementById('search-input');
  if (searchInput) searchInput.value = '';
  applyFilters();
}

function clearFilters() {
  document.getElementById('search-input').value = '';
  ['filter-category','filter-aperture','filter-shutter','filter-iso','filter-camera'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  applyFilters();
}

// ══════════════════════════════════════════
// UPLOAD & EXIF (大窗口 + <100MB 校验)
// ══════════════════════════════════════════
const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB

function selectCategory(el, catName) {
  document.querySelectorAll('#category-pills .cat-pill').forEach(p => p.classList.remove('selected'));
  el.classList.add('selected');
  const categoryInput = document.getElementById('upload-category');
  const categoryKey = el.dataset.i18n;
  categoryInput.value = (I18N[currentLang] || I18N.zh)[categoryKey] || catName;
  categoryInput.dataset.categoryCanonical = catName;
}

function togglePublishMode(mode) {
  const pickerBox = document.getElementById('ios-timer-picker-box');
  document.getElementById('date-publish-box').classList.toggle('hidden', mode !== 'datetime');
  document.getElementById('publish-datetime').required = mode === 'datetime';
  const btnText = document.getElementById('upload-btn-text');
  const dict = I18N[currentLang] || I18N.zh;
  if (mode === 'scheduled') {
    pickerBox.classList.remove('hidden');
    btnText.textContent = dict.submitSchedText;
    updateTimerCalculation();
  } else {
    pickerBox.classList.add('hidden');
    btnText.textContent = mode === 'datetime' ? dict.submitDateText : dict.submitDirectText;
  }
}

function resetUploadForm() {
  pendingUpload = null;
  currentFile = null;
  currentExif = null;
  document.getElementById('upload-form').reset();
  document.getElementById('upload-btn').disabled = true;
  document.getElementById('drop-zone-content').classList.remove('hidden');
  document.getElementById('preview-container').classList.add('hidden');
  document.getElementById('preview-img').src = '';
  document.getElementById('exif-preview').classList.add('hidden');
  document.getElementById('exif-grid').innerHTML = '';
  document.getElementById('upload-error').classList.add('hidden');
  document.getElementById('upload-validation').classList.add('hidden');
  
  document.querySelectorAll('#category-pills .cat-pill').forEach((p, idx) => {
    p.classList.toggle('selected', idx === 0);
  });
  const categoryInput = document.getElementById('upload-category');
  categoryInput.value = currentLang === 'zh' ? '风光' : 'Landscape';
  categoryInput.dataset.categoryCanonical = '风光';

  const directRadio = document.querySelector('input[name="publishMode"][value="direct"]');
  if (directRadio) directRadio.checked = true;
  togglePublishMode('direct');
}

function resetImageSelection() {
  pendingUpload = null;
  currentFile = null;
  currentExif = null;
  document.getElementById('file-input').value = '';
  document.getElementById('drop-zone-content').classList.remove('hidden');
  document.getElementById('preview-container').classList.add('hidden');
  document.getElementById('preview-img').src = '';
  document.getElementById('exif-preview').classList.add('hidden');
  clearExifOverrideFields();
  document.getElementById('upload-btn').disabled = true;
  document.getElementById('upload-validation').classList.add('hidden');
  document.getElementById('upload-error').classList.add('hidden');
}

function clearExifOverrideFields() {
  ['ov-camera', 'ov-aperture', 'ov-shutter', 'ov-iso', 'ov-focal', 'ov-date', 'ov-lens', 'ov-location', 'ov-lat', 'ov-lon'].forEach(id => {
    const input = document.getElementById(id);
    if (input) input.value = '';
  });
}

function handleDragOver(e) {
  e.preventDefault();
  document.getElementById('drop-zone').classList.add('dragover');
}
document.addEventListener('dragleave', () => {
  const dz = document.getElementById('drop-zone');
  if (dz) dz.classList.remove('dragover');
});

function handleDrop(e) {
  e.preventDefault();
  const dz = document.getElementById('drop-zone');
  if (dz) dz.classList.remove('dragover');
  const file = e.dataTransfer.files[0];
  if (file) processFile(file);
}

function handleFileSelect(e) {
  const file = e.target.files[0];
  if (file) processFile(file);
}

async function processFile(file) {
  pendingUpload = null;
  currentFile = null;
  currentExif = null;
  document.getElementById('upload-btn').disabled = true;
  const errEl = document.getElementById('upload-error');
  const valEl = document.getElementById('upload-validation');
  clearExifOverrideFields();
  document.getElementById('exif-preview').classList.add('hidden');
  document.getElementById('exif-grid').innerHTML = '';
  errEl.classList.add('hidden');
  valEl.classList.add('hidden');

  // 1. Validate file size (< 100MB)
  if (file.size > MAX_FILE_SIZE) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    const msg = currentLang === 'zh'
      ? `❌ 文件体积过大！当前大小为 ${sizeMb} MB，超过了 100 MB 上限。`
      : `❌ File size too large (${sizeMb} MB). Maximum allowed is 100 MB.`;
    errEl.textContent = msg;
    errEl.classList.remove('hidden');
    return;
  }

  // 2. Validate file format
  const allowedTypes = ['image/jpeg','image/jpg','image/tiff','image/png','image/heic','image/webp'];
  const ext = file.name.split('.').pop().toLowerCase();
  if (!allowedTypes.includes(file.type) && !['jpg','jpeg','tiff','tif','png','heic','webp'].includes(ext)) {
    const msg = currentLang === 'zh' ? '❌ 不支持的文件格式。' : '❌ Unsupported file format.';
    errEl.textContent = msg;
    errEl.classList.remove('hidden');
    return;
  }

  let dataUrl;
  try {
    dataUrl = await readFileAsDataURL(file);
    if (['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type) || ['jpg', 'jpeg', 'png', 'webp'].includes(ext)) {
      await new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = resolve;
        image.onerror = reject;
        image.src = dataUrl;
      });
    }
  } catch {
    errEl.textContent = currentLang === 'zh' ? '❌ 文件已损坏或无法读取。' : '❌ File corrupted or unreadable.';
    errEl.classList.remove('hidden');
    return;
  }

  let exifRaw = null;
  let gpsRaw = null;
  let exifParseError = false;
  let exifParserUnavailable = false;
  try {
    if (window.exifr) {
      exifRaw = await exifr.parse(file);
      if (typeof exifr.gps === 'function') {
        try {
          gpsRaw = await exifr.gps(file);
        } catch (gErr) {
          console.warn('GPS extraction warning:', gErr);
        }
      }
    } else {
      exifParserUnavailable = true;
    }
  } catch (e) {
    exifRaw = null;
    exifParseError = true;
  }

  const parsedExif = parseExif(exifRaw);
  if (gpsRaw && typeof gpsRaw.latitude === 'number' && typeof gpsRaw.longitude === 'number') {
    parsedExif.latitude = Number(gpsRaw.latitude.toFixed(6));
    parsedExif.longitude = Number(gpsRaw.longitude.toFixed(6));
  }

  const hasRecognizedExif = Object.values(parsedExif).some(value => String(value ?? '').trim());
  if (!exifRaw || Object.keys(exifRaw).length === 0 || !hasRecognizedExif) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
    if (exifParserUnavailable || exifParseError) {
      errEl.textContent = currentLang === 'zh'
        ? (exifParserUnavailable
          ? '⚠️ EXIF 解析组件未加载，但图片已通过校验可正常上传。可在下方手动补充拍摄参数与地理位置。'
          : '⚠️ EXIF 解析失败，但图片已通过校验可正常上传。可在下方手动补充拍摄参数与地理位置。')
        : (exifParserUnavailable
          ? '⚠️ The EXIF parser did not load, but the image can still be uploaded. You may enter metadata below.'
          : '⚠️ EXIF parsing failed, but the image can still be uploaded. You may enter metadata below.');
      errEl.classList.remove('hidden');
    } else {
      valEl.textContent = currentLang === 'zh'
        ? `✓ 图片校验通过 (${sizeMb} MB)！无内置 EXIF 元数据，支持直接发布或下方手动补充拍摄参数。`
        : `✓ Image validated (${sizeMb} MB)! No EXIF metadata detected. You can publish directly or enter parameters below.`;
      valEl.classList.remove('hidden');
    }
    document.getElementById('upload-btn').disabled = false;
    currentFile = file;
    currentExif = {};
    showPreview(dataUrl, file);
    return;
  }

  currentExif = parsedExif;
  currentFile = file;

  document.getElementById('ov-camera').value   = currentExif.camera   || '';
  document.getElementById('ov-aperture').value = currentExif.aperture || '';
  document.getElementById('ov-shutter').value  = currentExif.shutter  || '';
  document.getElementById('ov-iso').value      = currentExif.iso      || '';
  document.getElementById('ov-focal').value = currentExif.focal || '';
  document.getElementById('ov-date').value = currentExif.date || '';
  document.getElementById('ov-lens').value = currentExif.lens || '';
  if (currentExif.latitude !== undefined && currentExif.latitude !== null) {
    const latInput = document.getElementById('ov-lat');
    if (latInput) latInput.value = currentExif.latitude;
  }
  if (currentExif.longitude !== undefined && currentExif.longitude !== null) {
    const lonInput = document.getElementById('ov-lon');
    if (lonInput) lonInput.value = currentExif.longitude;
  }

  showExifPreview(currentExif);
  showPreview(dataUrl, file);
  valEl.textContent = currentLang === 'zh'
    ? `✓ 图片校验通过 (${(file.size / (1024*1024)).toFixed(2)} MB)！已自动提取 EXIF 拍摄元数据与 GPS 定位。`
    : `✓ Verified (${(file.size / (1024*1024)).toFixed(2)} MB)! EXIF metadata and GPS location extracted.`;
  valEl.classList.remove('hidden');
  document.getElementById('upload-btn').disabled = false;
}

function parseExif(raw) {
  if (!raw) return {};
  const cleanValue = value => {
    if (value === undefined || value === null) return '';
    const text = String(value).trim();
    return text === '' || text.toLowerCase() === 'undefined' || text.toLowerCase() === 'null' ? '' : value;
  };
  const firstValue = (...values) => values.map(cleanValue).find(value => value !== '');
  const numericValue = value => {
    if (value === undefined || value === null || value === '') return NaN;
    if (typeof value === 'number') return value;
    if (typeof value !== 'string') return Number(value);
    if (value.includes('/')) {
      const [numerator, denominator] = value.split('/').map(Number);
      return denominator ? numerator / denominator : Number(value);
    }
    return Number(value);
  };
  const make = firstValue(raw.Make, raw.make, raw.MakeString, '');
  const model = firstValue(raw.Model, raw.model, raw.ModelString, '');
  const camera   = [make, model].filter(Boolean).join(' ');
  const fNumber  = numericValue(firstValue(raw.FNumber, raw.Aperture, raw.ApertureValue));
  const aperture = Number.isFinite(fNumber) ? 'f/' + fNumber.toFixed(1) : '';
  const et = numericValue(firstValue(raw.ExposureTime, raw.ShutterSpeed, raw.ShutterSpeedValue));
  let shutter = '';
  if (Number.isFinite(et) && et > 0) {
    if (et >= 1) shutter = et + 's';
    else shutter = '1/' + Math.round(1/et) + 's';
  }
  const isoValue = firstValue(raw.ISO, raw.ISOSpeedRatings, raw.PhotographicSensitivity, '');
  const iso = cleanValue(isoValue) === '' ? '' : String(isoValue);
  const focalValue = numericValue(firstValue(raw.FocalLength, raw.FocalLengthIn35mmFormat));
  const focal = Number.isFinite(focalValue) ? focalValue.toFixed(0) + 'mm' : '';
  const lens  = firstValue(raw.LensModel, raw.Lens, raw.LensMake, '');
  const dateValue = firstValue(raw.DateTimeOriginal, raw.CreateDate, raw.ModifyDate, '');
  const parsedDate = dateValue ? new Date(dateValue) : null;
  const date = parsedDate && Number.isFinite(parsedDate.getTime()) ? parsedDate.toLocaleDateString() : '';
  const latitudeValue = numericValue(firstValue(raw.latitude, raw.Latitude, raw.GPSLatitude));
  const longitudeValue = numericValue(firstValue(raw.longitude, raw.Longitude, raw.GPSLongitude));
  const latitude = Number.isFinite(latitudeValue) && latitudeValue >= -90 && latitudeValue <= 90 ? latitudeValue : null;
  const longitude = Number.isFinite(longitudeValue) && longitudeValue >= -180 && longitudeValue <= 180 ? longitudeValue : null;
  return { camera: cleanValue(camera), aperture: cleanValue(aperture), shutter: cleanValue(shutter), iso: cleanValue(iso), focal: cleanValue(focal), lens: cleanValue(lens), date: cleanValue(date), latitude, longitude };
}

function showExifPreview(exif) {
  const grid = document.getElementById('exif-grid');
  const isZh = currentLang === 'zh';
  const fields = [
    [isZh ? '相机型号' : 'Camera Model',   exif.camera],
    [isZh ? '镜头光圈' : 'Aperture',     exif.aperture],
    [isZh ? '快门速度' : 'Shutter Speed', exif.shutter],
    [isZh ? '感光度' : 'ISO',                 exif.iso],
    [isZh ? '焦距' : 'Focal Length',        exif.focal],
    [isZh ? '镜头型号' : 'Lens Model',       exif.lens],
    [isZh ? '拍摄日期' : 'Date Taken',       exif.date],
  ];

  if (exif.latitude !== undefined && exif.latitude !== null && exif.longitude !== undefined && exif.longitude !== null) {
    fields.push([isZh ? 'GPS 坐标' : 'GPS Coordinates', `${Number(exif.latitude).toFixed(4)}°, ${Number(exif.longitude).toFixed(4)}°`]);
  }

  grid.innerHTML = fields.map(([k,v]) =>
    `<div class="exif-item"><div class="exif-key">${k}</div><div class="exif-val">${esc(v || 'N/A')}</div></div>`
  ).join('');
  document.getElementById('exif-preview').classList.remove('hidden');
}

function showPreview(dataUrl, file) {
  const img = document.getElementById('preview-img');
  img.src = dataUrl;
  const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
  document.getElementById('preview-file-info').textContent = `${file.name} (${sizeMb} MB)`;
  document.getElementById('preview-container').classList.remove('hidden');
  document.getElementById('drop-zone-content').classList.add('hidden');
}

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload  = e => resolve(e.target.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ══════════════════════════════════════════
// APPLE NATIVE CLOCK TIMER WHEEL LOGIC
// ══════════════════════════════════════════
const ITEM_HEIGHT = 40;

function initIosTimerWheels() {
  const listH = document.getElementById('list-hours');
  const listM = document.getElementById('list-minutes');
  const listS = document.getElementById('list-seconds');
  if (!listH || !listM || !listS) return;

  let hHtml = '';
  for (let i = 0; i < 24; i++) {
    hHtml += `<div class="wheel-item" data-val="${i}" onclick="scrollWheelTo('hours', ${i})">${i}</div>`;
  }
  listH.innerHTML = hHtml;

  let mHtml = '';
  for (let i = 0; i < 60; i++) {
    mHtml += `<div class="wheel-item" data-val="${i}" onclick="scrollWheelTo('minutes', ${i})">${i}</div>`;
  }
  listM.innerHTML = mHtml;

  let sHtml = '';
  for (let i = 0; i < 60; i++) {
    sHtml += `<div class="wheel-item" data-val="${i}" onclick="scrollWheelTo('seconds', ${i})">${i}</div>`;
  }
  listS.innerHTML = sHtml;

  setTimeout(() => {
    scrollWheelTo('hours', 0);
    scrollWheelTo('minutes', 15);
    scrollWheelTo('seconds', 0);
  }, 100);
}

function scrollWheelTo(type, value) {
  const col = document.getElementById('wheel-' + type);
  if (!col) return;
  col.scrollTop = value * ITEM_HEIGHT;
  updateWheelSelectedClass(type, value);
}

let wheelScrollDebounce = {};
function handleWheelScroll(type) {
  const col = document.getElementById('wheel-' + type);
  if (!col) return;

  clearTimeout(wheelScrollDebounce[type]);
  wheelScrollDebounce[type] = setTimeout(() => {
    const val = Math.round(col.scrollTop / ITEM_HEIGHT);
    if (type === 'hours') timerHours = Math.min(23, Math.max(0, val));
    if (type === 'minutes') timerMinutes = Math.min(59, Math.max(0, val));
    if (type === 'seconds') timerSeconds = Math.min(59, Math.max(0, val));
    updateWheelSelectedClass(type, val);
    updateTimerCalculation();
  }, 60);
}

function updateWheelSelectedClass(type, activeVal) {
  const list = document.getElementById('list-' + type);
  if (!list) return;
  list.querySelectorAll('.wheel-item').forEach(item => {
    const v = parseInt(item.dataset.val, 10);
    item.classList.toggle('selected', v === activeVal);
  });
}

function setTimerPreset(h, m, s) {
  timerHours = h;
  timerMinutes = m;
  timerSeconds = s;
  scrollWheelTo('hours', h);
  scrollWheelTo('minutes', m);
  scrollWheelTo('seconds', s);

  document.querySelectorAll('.timer-presets .btn-preset').forEach(btn => btn.classList.remove('active'));
  if (typeof event !== 'undefined' && event.target) event.target.classList.add('active');
  updateTimerCalculation();
}

function updateTimerCalculation() {
  const totalSeconds = (timerHours * 3600) + (timerMinutes * 60) + timerSeconds;
  const previewEl = document.getElementById('target-publish-preview');
  const etaEl = document.getElementById('calculated-eta');
  const isZh = currentLang === 'zh';

  if (totalSeconds <= 0) {
    if (previewEl) previewEl.textContent = isZh ? '倒计时不能为 0 秒' : 'Timer cannot be 0s';
    if (etaEl) etaEl.textContent = isZh ? '请选择大于 0 的倒计时时间' : 'Select a countdown duration > 0';
    return;
  }

  const hStr = timerHours > 0 ? (isZh ? `${timerHours}小时 ` : `${timerHours}h `) : '';
  const mStr = isZh ? `${timerMinutes}分 ` : `${timerMinutes}m `;
  const sStr = isZh ? `${timerSeconds}秒` : `${timerSeconds}s`;
  if (previewEl) previewEl.textContent = isZh ? `将在 ${hStr}${mStr}${sStr} 后自动发布` : `Publish in ${hStr}${mStr}${sStr}`;

  const targetDate = new Date(Date.now() + (totalSeconds * 1000));
  const timeStr = targetDate.toLocaleTimeString();
  const dateStr = targetDate.toLocaleDateString();
  if (etaEl) etaEl.textContent = isZh ? `预计发布时间：${dateStr} ${timeStr}` : `Expected Publish Time: ${dateStr} ${timeStr}`;
}

function formatDuration(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// ══════════════════════════════════════════
// UPLOAD SUBMIT HANDLER
// ══════════════════════════════════════════
async function handleUpload(e) {
  e.preventDefault();
  if (uploadInProgress) return;
  if (!currentFile) return;

  const title = document.getElementById('upload-title').value.trim();
  const categoryInput = document.getElementById('upload-category');
  const category = categoryInput.dataset.categoryCanonical || categoryInput.value.trim() || (currentLang==='zh'?'风光':'Landscape');
  const desc  = document.getElementById('upload-desc').value.trim();
  const tags  = document.getElementById('upload-tags').value.split(',').map(t => t.trim()).filter(Boolean);

  const mode = document.querySelector('input[name="publishMode"]:checked').value;
  appendDiagnosticLog('info', 'upload_started', {
    fileType: currentFile.type,
    fileSizeBytes: currentFile.size,
    publishMode: mode
  });
  let status = 'published';
  let publishAt = Date.now();

  if (mode === 'scheduled') {
    const totalSeconds = (timerHours * 3600) + (timerMinutes * 60) + timerSeconds;
    if (totalSeconds <= 0) {
      showToast(currentLang === 'zh' ? '请设置大于 0 秒的倒计时时间' : 'Please set countdown > 0', 'error');
      return;
    }
    status = 'scheduled';
    publishAt = Date.now() + (totalSeconds * 1000);
  } else if (mode === 'datetime') {
    publishAt = new Date(document.getElementById('publish-datetime').value).getTime();
    if (!Number.isFinite(publishAt)) {
      showToast(currentLang === 'zh' ? '请选择未来的发布时间' : 'Choose a future publication time', 'error');
      return;
    }
    status = 'scheduled';
  }

  const exif = Object.assign({}, currentExif);
  const ovCam = document.getElementById('ov-camera').value.trim();
  const ovAp  = document.getElementById('ov-aperture').value.trim();
  const ovSh  = document.getElementById('ov-shutter').value.trim();
  const ovIso = document.getElementById('ov-iso').value.trim();
  const ovLoc = document.getElementById('ov-location')?.value.trim() || '';
  const ovLat = document.getElementById('ov-lat')?.value.trim() || '';
  const ovLon = document.getElementById('ov-lon')?.value.trim() || '';

  if (ovCam) exif.camera   = ovCam;
  if (ovAp)  exif.aperture = ovAp;
  if (ovSh)  exif.shutter  = ovSh;
  if (ovIso) exif.iso      = ovIso;
  ['focal', 'date', 'lens'].forEach(key => {
    const value = document.getElementById(`ov-${key}`).value.trim();
    if (value) exif[key] = value;
  });
  exif.locationName = ovLoc;

  let latVal = ovLat !== '' ? parseFloat(ovLat) : (exif.latitude ?? null);
  let lonVal = ovLon !== '' ? parseFloat(ovLon) : (exif.longitude ?? null);
  if (isNaN(latVal)) latVal = null;
  if (isNaN(lonVal)) lonVal = null;
  if (latVal !== null) exif.latitude = latVal;
  if (lonVal !== null) exif.longitude = lonVal;

  const signature = JSON.stringify({title, category, desc, tags, exif, mode,
    target: mode === 'datetime' ? document.getElementById('publish-datetime').value : [timerHours, timerMinutes, timerSeconds]});
  const retry = pendingUpload?.file === currentFile && pendingUpload.signature === signature;
  if (status === 'scheduled' && (retry ? pendingUpload.publishAt : publishAt) <= Date.now() &&
      !(retry && isBackendAvailable)) {
    showToast(currentLang === 'zh' ? '请选择未来的发布时间' : 'Choose a future publication time', 'error');
    return;
  }
  if (!retry) {
    pendingUpload = {file: currentFile, signature, publishAt,
      id: crypto.randomUUID ? crypto.randomUUID() : `upload_${Date.now()}_${Math.random().toString(16).slice(2)}`};
  }
  publishAt = pendingUpload.publishAt;
  const dataUrl = isBackendAvailable ? undefined : await readFileAsDataURL(currentFile);

  const photoPayload = {
    clientRequestId: pendingUpload.id,
    title,
    category,
    description: desc,
    tags,
    locationName: ovLoc,
    latitude: latVal,
    longitude: lonVal,
    exif,
    dataUrl,
    file: currentFile,
    filename: currentFile.name,
    status,
    publishAt,
    uploader: currentUser.username,
    uploadedAt: Date.now()
  };

  try {
    uploadInProgress = true;
    document.getElementById('upload-btn').disabled = true;
    await API.savePhoto(photoPayload);
    const msg = status === 'scheduled'
      ? (currentLang === 'zh' ? '作品已存入 project_web 并进入定时发布队列！' : 'Photo added to Scheduled Queue!')
      : (currentLang === 'zh' ? '作品发布成功！照片已保存至 project_web/uploads/' : 'Photo published and saved to project_web/uploads/!');
    showToast(msg, 'success');
    appendDiagnosticLog('info', 'upload_succeeded', {
      status,
      fileSizeBytes: currentFile.size
    });
    resetUploadForm();
    await loadPhotos();
    if (status === 'scheduled') switchGalleryTab('scheduled');
    else switchGalleryTab('published');
    showPage('gallery');
  } catch (err) {
    if (err?.status === 401) {
      resumeUploadAfterLogin = true;
      currentUser = null;
      authToken = '';
      localStorage.removeItem('pv_token');
      localStorage.removeItem('pv_session');
      document.getElementById('app').classList.add('hidden');
      document.getElementById('auth-overlay').classList.remove('hidden');
      switchAuthTab('login');
      showError('login-error', currentLang === 'zh' ? '登录已过期。请重新登录，当前上传内容会保留。' : 'Your session expired. Sign in again; your upload is preserved.');
      return;
    }
    appendDiagnosticLog('error', 'upload_failed', {
      name: err?.name,
      message: err?.message,
      backendAvailable: isBackendAvailable
    });
    const networkError = err && (err.name === 'TypeError' || err.message === 'Failed to fetch');
    const message = networkError
      ? (currentLang === 'zh' ? '上传连接失败，请检查服务器和内网穿透是否正在运行。' : 'Upload connection failed. Check that the server and tunnel are running.')
      : (err.message || (currentLang==='zh'?'上传失败':'Upload failed'));
    showToast(message, 'error');
  } finally {
    uploadInProgress = false;
    document.getElementById('upload-btn').disabled = !currentFile;
  }
}

// ═══ PHOTO MODAL ══════════════════════════════════════════
function openPhotoModal(id) {
  const photo = allPhotos.find(p => p.id === id);
  if (!photo || (!isPublishedPhoto(photo) && !isPhotoOwner(photo))) return;
  currentPhotoId = id;

  const image = document.getElementById('modal-img');
  const source = photo.imageUrl || photo.dataUrl || '';
  if (isBackendAvailable && photo.status === 'scheduled' && source && !source.startsWith('data:')) {
    image.removeAttribute('src');
    setScheduledImage(image, photo);
  } else {
    delete image.dataset.scheduledPhoto;
    image.src = source;
  }
  document.getElementById('modal-title').textContent = photo.title;
  document.getElementById('modal-desc').textContent  = photo.description || (currentLang==='zh'?'暂无文字描述':'No description');

  const statusBadge = document.getElementById('modal-status-badge');
  const countdownBox = document.getElementById('modal-countdown-box');
  const publishNowBtn = document.getElementById('modal-publish-now-btn');
  const editBtn = document.getElementById('modal-edit-btn');
  const deleteBtn = document.getElementById('modal-delete-btn');

  const canModify = canManagePhoto(photo);
  if (editBtn) editBtn.style.display = canModify ? 'inline-flex' : 'none';
  if (deleteBtn) deleteBtn.style.display = canModify ? 'inline-flex' : 'none';

  if (photo.status === 'scheduled') {
    statusBadge.textContent = currentLang === 'zh' ? '⏱️ 定时待发布' : '⏱️ Scheduled';
    statusBadge.className = 'badge-status scheduled';
    countdownBox.classList.remove('hidden');
    if (publishNowBtn) publishNowBtn.style.display = isPhotoOwner(photo) ? 'inline-flex' : 'none';
    const now = Date.now() + (isBackendAvailable ? serverTimeOffset : 0);
    const remaining = Math.max(0, Math.floor((photo.publishAt - now) / 1000));
    document.getElementById('modal-countdown-timer').textContent = formatDuration(remaining);
  } else {
    statusBadge.textContent = currentLang === 'zh' ? '✓ 已公开发布' : '✓ Published';
    statusBadge.className = 'badge-status published';
    countdownBox.classList.add('hidden');
    if (publishNowBtn) publishNowBtn.style.display = 'none';
  }

  const exif = photo.exif || {};
  const isZh = currentLang === 'zh';
  document.getElementById('modal-meta').textContent =
    [photo.category ? `${isZh?'分类:':'Category:'} ${photo.category}` : '',
     exif.date ? (isZh ? '拍摄日期 ' + exif.date : 'Date Taken ' + exif.date) : '',
     (isZh ? '发布者: ' : 'Uploader: ') + (photo.uploader || 'User'),
    ].filter(Boolean).join(' · ');

  // Location display & jump-to-map
  const lat = photo.latitude ?? exif.latitude;
  const lon = photo.longitude ?? exif.longitude;
  const hasGps = validPhotoCoordinates(photo);
  const locName = photo.location_name || photo.locationName || '';

  const locRow = document.getElementById('modal-location-row');
  const locText = document.getElementById('modal-location-text');
  const btnLocate = document.getElementById('btn-locate-map');
  if (locRow && locText) {
    if (locName || hasGps) {
      locRow.classList.remove('hidden');
      const coordStr = hasGps ? `(${Number(lat).toFixed(4)}°, ${Number(lon).toFixed(4)}°)` : '';
      locText.textContent = [locName, coordStr].filter(Boolean).join(' ');
      if (btnLocate) btnLocate.style.display = hasGps && isPublishedPhoto(photo) ? 'inline-block' : 'none';
    } else {
      locRow.classList.add('hidden');
    }
  }

  const tagsEl = document.getElementById('modal-tags');
  tagsEl.innerHTML = (photo.tags || []).map(t => `<span class="modal-tag">${esc(t)}</span>`).join('');

  const exifEl = document.getElementById('modal-exif');
  const fields = [
    [isZh ? '相机型号' : 'Camera Model',      exif.camera],
    [isZh ? '光圈大小' : 'Aperture',        exif.aperture],
    [isZh ? '快门速度' : 'Shutter Speed',    exif.shutter],
    [isZh ? '感光度' : 'ISO',                   exif.iso],
    [isZh ? '焦距' : 'Focal Length',    exif.focal],
    [isZh ? '镜头型号' : 'Lens Model',          exif.lens],
    [isZh ? '拍摄日期' : 'Date Taken',          exif.date],
  ];

  fields.push([isZh ? '拍摄定位' : 'Location GPS', hasGps ? `${Number(lat).toFixed(4)}°, ${Number(lon).toFixed(4)}°` : 'N/A']);

  if (fields.length) {
    exifEl.innerHTML = fields.map(([k,v]) =>
      `<div class="exif-block"><div class="exif-key">${k}</div><div class="exif-val">${esc(v || 'N/A')}</div></div>`
    ).join('');
  } else {
    exifEl.innerHTML = `<div style="color:var(--text-muted);font-size:13px">${isZh?'暂无 EXIF 拍摄参数（可在编辑中手动补充）。':'No EXIF technical metadata (can be manually added in edit mode).' }</div>`;
  }

  document.getElementById('photo-modal').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closePhotoModal() {
  document.getElementById('photo-modal').classList.add('hidden');
  const image = document.getElementById('modal-img');
  delete image.dataset.scheduledPhoto;
  image.removeAttribute('src');
  document.body.style.overflow = '';
  currentPhotoId = null;
}

function closeModal(e) {
  if (e.target === document.getElementById('photo-modal')) closePhotoModal();
}

async function publishScheduledNow() {
  if (!currentPhotoId) return;
  const photo = allPhotos.find(p => p.id === currentPhotoId);
  if (!photo) return;
  if (!isPhotoOwner(photo) || photo.status !== 'scheduled') {
    showToast(currentLang === 'zh' ? '您只能发布自己上传的定时照片' : 'You can only publish photos uploaded by yourself', 'error');
    return;
  }
  try {
    await API.updatePhoto(currentPhotoId, { action: 'publish_now' });
    showToast(currentLang === 'zh' ? '作品已提前立即发布到公开画廊！' : 'Photo published to Gallery immediately!', 'success');
    closePhotoModal();
    await loadPhotos();
    switchGalleryTab('published');
  } catch (e) {
    showToast(e.message || (currentLang === 'zh' ? '操作失败' : 'Action failed'), 'error');
  }
}

async function deleteCurrentPhoto() {
  if (!currentPhotoId) return;
  const photo = allPhotos.find(p => p.id === currentPhotoId);
  if (!photo) return;
  if (!canManagePhoto(photo)) {
    showToast(currentLang === 'zh' ? '您只能删除自己上传的照片' : 'You can only delete photos uploaded by yourself', 'error');
    return;
  }
  const confirmMsg = currentLang === 'zh' ? '确定要删除这张照片吗？文件与记录将被永久移除。' : 'Delete this photo permanently?';
  if (!confirm(confirmMsg)) return;
  try {
    await API.deletePhoto(currentPhotoId);
    closePhotoModal();
    await loadPhotos();
    showToast(currentLang === 'zh' ? '照片及文件已从 project_web 中删除。' : 'Photo removed from project_web.', 'success');
  } catch (e) {
    showToast(e.message || (currentLang === 'zh' ? '删除失败' : 'Delete failed'), 'error');
  }
}

// ═══ EDIT MODAL ═══════════════════════════════════════════
function openEditModal() {
  if (!currentPhotoId) return;
  const photo = allPhotos.find(p => p.id === currentPhotoId);
  if (!photo) return;
  if (!canManagePhoto(photo)) {
    showToast(currentLang === 'zh' ? '您只能编辑自己上传的照片' : 'You can only edit photos uploaded by yourself', 'error');
    return;
  }
  const exif = photo.exif || {};
  document.getElementById('edit-title').value    = photo.title || '';
  document.getElementById('edit-category').value = photo.category || (currentLang==='zh'?'风光':'Landscape');
  document.getElementById('edit-desc').value     = photo.description || '';
  document.getElementById('edit-tags').value     = (photo.tags || []).join(', ');
  document.getElementById('edit-camera').value   = exif.camera   || '';
  document.getElementById('edit-aperture').value = exif.aperture || '';
  document.getElementById('edit-shutter').value  = exif.shutter  || '';
  document.getElementById('edit-iso').value      = exif.iso      || '';
  ['focal', 'date', 'lens'].forEach(key => { document.getElementById(`edit-${key}`).value = exif[key] || ''; });

  const editLoc = document.getElementById('edit-location');
  const editLat = document.getElementById('edit-lat');
  const editLon = document.getElementById('edit-lon');
  if (editLoc) editLoc.value = photo.location_name || photo.locationName || '';
  if (editLat) editLat.value = (photo.latitude !== null && photo.latitude !== undefined) ? photo.latitude : (exif.latitude ?? '');
  if (editLon) editLon.value = (photo.longitude !== null && photo.longitude !== undefined) ? photo.longitude : (exif.longitude ?? '');

  document.getElementById('edit-modal').classList.remove('hidden');
}

function closeEditModal() {
  document.getElementById('edit-modal').classList.add('hidden');
}

function closeEditEvent(e) {
  if (e.target === document.getElementById('edit-modal')) closeEditModal();
}

async function handleEdit(e) {
  e.preventDefault();
  if (!currentPhotoId) return;
  const photo = allPhotos.find(p => p.id === currentPhotoId);
  if (!photo) return;
  if (!canManagePhoto(photo)) {
    showToast(currentLang === 'zh' ? '您没有权限修改该照片' : 'Permission denied', 'error');
    return;
  }

  const editLoc = document.getElementById('edit-location')?.value.trim() || '';
  const editLat = document.getElementById('edit-lat')?.value.trim();
  const editLon = document.getElementById('edit-lon')?.value.trim();

  let latVal = (editLat !== undefined && editLat !== '') ? parseFloat(editLat) : null;
  let lonVal = (editLon !== undefined && editLon !== '') ? parseFloat(editLon) : null;
  if (isNaN(latVal)) latVal = null;
  if (isNaN(lonVal)) lonVal = null;

  const updateData = {
    title: document.getElementById('edit-title').value.trim(),
    category: document.getElementById('edit-category').value.trim(),
    description: document.getElementById('edit-desc').value.trim(),
    tags: document.getElementById('edit-tags').value.split(',').map(t => t.trim()).filter(Boolean),
    locationName: editLoc,
    latitude: latVal,
    longitude: lonVal,
    exif: {
      ...(photo.exif || {}),
      camera: document.getElementById('edit-camera').value.trim(),
      aperture: document.getElementById('edit-aperture').value.trim(),
      shutter: document.getElementById('edit-shutter').value.trim(),
      iso: document.getElementById('edit-iso').value.trim(),
      focal: document.getElementById('edit-focal').value.trim(),
      date: document.getElementById('edit-date').value.trim(),
      lens: document.getElementById('edit-lens').value.trim(),
      latitude: latVal,
      longitude: lonVal,
      locationName: editLoc
    }
  };

  try {
    await API.updatePhoto(currentPhotoId, updateData);
    closeEditModal();
    await loadPhotos();
    openPhotoModal(currentPhotoId);
    showToast(currentLang === 'zh' ? '作品信息与参数更新成功！' : 'Photo metadata updated!', 'success');
  } catch (err) {
    showToast(err.message || (currentLang === 'zh' ? '更新失败' : 'Update failed'), 'error');
  }
}

// ═══ PHOTO MAP (足迹地图 - GOOGLE MAPS HD) ═════════════════
function initPhotoMap() {
  if (typeof L === 'undefined') return;
  const container = document.getElementById('photo-map');
  if (!container) return;
  if (photoMap) {
    setTimeout(() => photoMap.invalidateSize(), 200);
    return;
  }

  // 1. Google Maps HD multi-layer definitions (Roadmap, Satellite Hybrid, Terrain) + OSM fallback
  const googleRoadmap = L.tileLayer('https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
    subdomains: ['0', '1', '2', '3'],
    maxZoom: 20,
    attribution: '&copy; <a href="https://www.google.com/maps" target="_blank" rel="noopener">Google Maps</a>'
  });

  const googleHybrid = L.tileLayer('https://mt{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}', {
    subdomains: ['0', '1', '2', '3'],
    maxZoom: 20,
    attribution: '&copy; <a href="https://www.google.com/maps" target="_blank" rel="noopener">Google Maps Satellite</a>'
  });

  const googleTerrain = L.tileLayer('https://mt{s}.google.com/vt/lyrs=p&x={x}&y={y}&z={z}', {
    subdomains: ['0', '1', '2', '3'],
    maxZoom: 20,
    attribution: '&copy; <a href="https://www.google.com/maps" target="_blank" rel="noopener">Google Maps Terrain</a>'
  });

  const esriSatellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 20,
    attribution: '&copy; <a href="https://www.esri.com/" target="_blank" rel="noopener">Esri</a> World Imagery'
  });

  const cartoStreets = L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=cb1_5m7v_1_05b530f87fad41723de3af3e', {
    subdomains: 'abcd',
    maxZoom: 20,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions" target="_blank" rel="noopener">CARTO</a>'
  });

  photoMapLayers = {
    googleRoadmap,
    googleHybrid,
    googleTerrain,
    esriSatellite,
    cartoStreets
  };
  Object.values(photoMapLayers).forEach(layer => {
    layer.on('tileerror', () => {
      const warning = document.getElementById('map-resource-warning');
      warning.textContent = currentLang === 'zh'
        ? '底图暂时无法加载。照片定位与列表仍保留，可切换图层或检查网络。'
        : 'The base map could not load. Photo markers and the list remain available; try another layer or check your connection.';
      warning.classList.remove('hidden');
    });
  });

  // 2. Initialize Leaflet Map with CARTO Voyager (legal, clean street map) as the default base layer
  photoMap = L.map('photo-map', {
    zoomControl: true,
    scrollWheelZoom: true,
    layers: [cartoStreets]
  }).setView([31.2304, 121.4737], 5);
  photoMap.on('baselayerchange', () => document.getElementById('map-resource-warning').classList.add('hidden'));

  // 3. Mount localized layer switcher control in the top-right corner
  setupMapLayerControl();

  setTimeout(() => photoMap.invalidateSize(), 250);
}

function setupMapLayerControl() {
  if (!photoMap || !photoMapLayers.googleRoadmap) return;
  if (photoMapLayerControl) {
    photoMap.removeControl(photoMapLayerControl);
  }

  const dict = I18N[currentLang] || I18N.zh;
  const baseMaps = {
    [dict.layerGoogleRoad || '🗺️ Google 街道图 (高精细节)']: photoMapLayers.googleRoadmap,
    [dict.layerGoogleHybrid || '🛰️ Google 卫星实景 (航拍混合)']: photoMapLayers.googleHybrid,
    [dict.layerGoogleTerrain || '🏔️ Google 地形地貌']: photoMapLayers.googleTerrain,
    [dict.layerEsri || '🛰️ Esri 卫星图 (高清)']: photoMapLayers.esriSatellite,
    [dict.layerCarto || '🗺️ CartoDB 街道图 (清晰)']: photoMapLayers.cartoStreets
  };

  photoMapLayerControl = L.control.layers(baseMaps, null, {
    position: 'topright',
    collapsed: false
  }).addTo(photoMap);
}

function getPhotoMarkerIcon() {
  return L.divIcon({
    className: 'photo-custom-marker',
    html: `<div class="marker-pin-inner"><span class="marker-pin-camera">📷</span></div>`,
    iconSize: [36, 42],
    iconAnchor: [18, 40],
    popupAnchor: [0, -38]
  });
}

function validPhotoCoordinates(photo) {
  const latitude = photo.latitude ?? photo.exif?.latitude;
  const longitude = photo.longitude ?? photo.exif?.longitude;
  return [[latitude, 90], [longitude, 180]].every(([value, limit]) =>
    (typeof value === 'number' || (typeof value === 'string' && value.trim() !== '')) &&
    Number.isFinite(Number(value)) && Math.abs(Number(value)) <= limit
  );
}

function publishedPhotosWithGps() {
  return allPhotos.filter(photo => isPublishedPhoto(photo) && validPhotoCoordinates(photo));
}

function renderPhotoMap() {
  if (!photoMap || typeof L === 'undefined') return;

  photoMapMarkers.forEach(m => photoMap.removeLayer(m));
  photoMapMarkers = [];

  const photosWithGps = publishedPhotosWithGps();

  const countEl = document.getElementById('map-photo-count');
  if (countEl) {
    const isZh = currentLang === 'zh';
    countEl.textContent = isZh ? `📍 ${photosWithGps.length} 张照片已定位` : `📍 ${photosWithGps.length} Photos Located`;
  }

  const listEl = document.getElementById('map-photo-list');
  if (listEl) {
    if (photosWithGps.length === 0) {
      listEl.innerHTML = `<div style="color:var(--text-muted);font-size:13px;text-align:center;padding:32px 16px;">${
        currentLang === 'zh' ? '暂无包含 GPS 定位信息的照片。<br>上传照片时支持自动解析或手动输入经纬度。' : 'No photos with GPS data yet.<br>GPS can be extracted from EXIF or entered manually.'
      }</div>`;
    } else {
      listEl.innerHTML = photosWithGps.map(p => {
        const lat = p.latitude ?? p.exif?.latitude;
        const lon = p.longitude ?? p.exif?.longitude;
        const thumb = p.imageUrl || p.dataUrl || '';
        const locName = p.location_name || p.locationName || `${Number(lat).toFixed(4)}°, ${Number(lon).toFixed(4)}°`;
        return `
          <div class="map-photo-item" onclick="focusMapPhoto('${p.id}')">
            <img src="${esc(thumb)}" alt="${esc(p.title)}" class="map-photo-thumb" />
            <div class="map-photo-item-info">
              <div class="map-photo-item-title">${esc(p.title)}</div>
              <div class="map-photo-item-loc">📍 ${esc(locName)}</div>
              <div class="map-photo-item-meta">${esc(p.uploader || '')} · ${esc(p.category || '')}</div>
            </div>
          </div>
        `;
      }).join('');
    }
  }

  const bounds = [];
  photosWithGps.forEach(p => {
    const lat = Number(p.latitude ?? p.exif?.latitude);
    const lon = Number(p.longitude ?? p.exif?.longitude);
    const thumb = p.imageUrl || p.dataUrl || '';
    const locName = p.location_name || p.locationName || `${lat.toFixed(4)}°, ${lon.toFixed(4)}°`;

    const marker = L.marker([lat, lon], {
      icon: getPhotoMarkerIcon()
    }).addTo(photoMap);
    marker.photoId = p.id;

    const popupHtml = `
      <div class="map-popup-card">
        <img src="${esc(thumb)}" alt="${esc(p.title)}" class="map-popup-img" />
        <div class="map-popup-body">
          <div class="map-popup-title">${esc(p.title)}</div>
          <div class="map-popup-meta">📍 ${esc(locName)}</div>
          <div class="map-popup-meta">${esc(p.uploader || '')} · ${esc(p.category || '')}</div>
          <button class="btn-primary map-popup-btn" onclick="openPhotoModal('${p.id}')">${currentLang === 'zh' ? '查看详情' : 'View Details'}</button>
        </div>
      </div>
    `;
    marker.bindPopup(popupHtml);
    photoMapMarkers.push(marker);
    bounds.push([lat, lon]);
  });

  if (bounds.length > 0) {
    try {
      photoMap.fitBounds(bounds, { padding: [50, 50], maxZoom: 13 });
    } catch(e) {}
  }
}

function resetMapView() {
  if (!photoMap) return;
  const photosWithGps = publishedPhotosWithGps();
  if (photosWithGps.length > 0) {
    const bounds = photosWithGps.map(p => [
      Number(p.latitude ?? p.exif?.latitude),
      Number(p.longitude ?? p.exif?.longitude)
    ]);
    photoMap.fitBounds(bounds, { padding: [50, 50], maxZoom: 13 });
  } else {
    photoMap.setView([31.2304, 121.4737], 5);
  }
}

function focusMapPhoto(id) {
  const photo = allPhotos.find(p => p.id === id);
  if (!photo || !photoMap || !isPublishedPhoto(photo) || !validPhotoCoordinates(photo)) return;
  const lat = Number(photo.latitude ?? photo.exif?.latitude);
  const lon = Number(photo.longitude ?? photo.exif?.longitude);
  photoMap.flyTo([lat, lon], 15, { duration: 1.2 });
  const marker = photoMapMarkers.find(m => m.photoId === id);
  if (marker) {
    setTimeout(() => marker.openPopup(), 400);
  }
}

function jumpToPhotoOnMap() {
  if (!currentPhotoId) return;
  const photo = allPhotos.find(p => p.id === currentPhotoId);
  if (!photo || !isPublishedPhoto(photo) || !validPhotoCoordinates(photo)) return;
  closePhotoModal();
  showPage('map');
  setTimeout(() => {
    focusMapPhoto(photo.id);
  }, 350);
}

// ═══ STATISTICS ════════════════════════════════════════════
function renderStats() {
  if (!requireAdmin()) return;
  const photos = allPhotos.filter(isPublishedPhoto);
  const exifs  = photos.map(p => p.exif || {});

  document.getElementById('st-total').textContent = photos.length;

  const cameras = [...new Set(exifs.map(e => e.camera).filter(Boolean))];
  document.getElementById('st-cameras').textContent = cameras.length;

  const isoMap  = freq(exifs.map(e => e.iso).filter(Boolean));
  const apMap   = freq(exifs.map(e => e.aperture).filter(Boolean));
  document.getElementById('st-common-iso').textContent     = topKey(isoMap) || '—';
  document.getElementById('st-common-aperture').textContent = topKey(apMap)  || '—';

  const shMap  = freq(exifs.map(e => e.shutter).filter(Boolean));
  const camMap = freq(exifs.map(e => e.camera).filter(Boolean));
  const catMap = freq(photos.map(p => p.category).filter(Boolean));

  const isZh = currentLang === 'zh';
  makeChart('chart-cameras',  camMap, 'doughnut', isZh ? '相机型号分布' : 'Camera Models');
  makeChart('chart-category', catMap, 'doughnut', isZh ? '题材分类分布' : 'Categories');
  makeChart('chart-iso',      isoMap, 'bar',       isZh ? 'ISO 感光度' : 'ISO Sensitivity');
  makeChart('chart-aperture', apMap,  'bar',       isZh ? '光圈分布' : 'Aperture');
  makeChart('chart-shutter',  shMap,  'bar',       isZh ? '快门速度' : 'Shutter Speed');
}

function freq(arr) {
  const m = {};
  arr.forEach(v => { m[v] = (m[v] || 0) + 1; });
  return m;
}

function topKey(m) {
  let best = null, bestV = 0;
  Object.entries(m).forEach(([k,v]) => { if(v > bestV) { bestV=v; best=k; } });
  return best;
}

const PALETTE = [
  '#6366f1','#ec4899','#10b981','#f59e0b','#8b5cf6',
  '#06b6d4','#f97316','#14b8a6','#d946ef','#f43f5e'
];

function makeChart(canvasId, dataMap, type, label) {
  const labels = Object.keys(dataMap);
  const data   = Object.values(dataMap);
  const ctx    = document.getElementById(canvasId);
  if (!ctx) return;

  if (charts[canvasId]) { charts[canvasId].destroy(); delete charts[canvasId]; }

  if (!labels.length) {
    const emptyText = currentLang === 'zh' ? '暂无数据记录' : 'No data recorded yet';
    ctx.parentElement.innerHTML = `<h3>${label}</h3><p style="color:var(--text-muted);font-size:13px;text-align:center;padding:40px 0">${emptyText}</p><canvas id="${canvasId}"></canvas>`;
    return;
  }

  const chartTextColor = getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim() || '#9ca3af';
  const chartGridColor = getComputedStyle(document.documentElement).getPropertyValue('--border').trim() || '#2a304a';

  charts[canvasId] = new Chart(ctx, {
    type,
    data: {
      labels,
      datasets: [{
        label,
        data,
        backgroundColor: type === 'doughnut'
          ? PALETTE.slice(0, labels.length)
          : PALETTE[0],
        borderColor: 'transparent',
        borderRadius: type === 'bar' ? 6 : 0,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          labels: { color: chartTextColor, font: { size: 12 } },
          display: type === 'doughnut',
        }
      },
      scales: type === 'bar' ? {
        x: { ticks: { color: chartTextColor }, grid: { color: chartGridColor } },
        y: { ticks: { color: chartTextColor, stepSize: 1 }, grid: { color: chartGridColor }, beginAtZero: true }
      } : {},
    }
  });
}

// ═══ TOAST ════════════════════════════════════════════════
function showToast(msg, type = 'success') {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.className = 'toast ' + type;
  t.classList.remove('hidden');
  setTimeout(() => t.classList.add('hidden'), 3500);
}
