import { useTimer, MODE_CONFIG, type Mode } from './hooks/useTimer'

/** 环形进度条 */
function RingProgress({
  progress,
  isCompleted,
  size = 280,
}: {
  progress: number
  isCompleted: boolean
  size?: number
}) {
  const strokeWidth = 10
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - progress)

  return (
    <svg
      className="ring-svg"
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      aria-hidden="true"
    >
      {/* 背景轨道 */}
      <circle
        className="ring-track"
        cx={size / 2}
        cy={size / 2}
        r={radius}
      />
      {/* 进度弧（从 12 点方向顺时针） */}
      <circle
        className={`ring-progress ${isCompleted ? 'completed' : ''}`}
        cx={size / 2}
        cy={size / 2}
        r={radius}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </svg>
  )
}

/** 倒计时数字 */
function TimerDisplay({
  remainingMs,
  isCompleted,
  mode,
}: {
  remainingMs: number
  isCompleted: boolean
  mode: Mode
}) {
  const totalSeconds = Math.ceil(remainingMs / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  const timeStr = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`

  return (
    <div className="timer-display">
      <span className={`timer-time ${isCompleted ? 'completed' : ''}`}>
        {timeStr}
      </span>
      <span className="timer-label">{MODE_CONFIG[mode].label}</span>
    </div>
  )
}

/** 模式切换按钮组 */
function ModeSelector({
  currentMode,
  onSwitch,
  disabled,
}: {
  currentMode: Mode
  onSwitch: (m: Mode) => void
  disabled: boolean
}) {
  const modes: { key: Mode; emoji: string }[] = [
    { key: 'focus', emoji: '🍅' },
    { key: 'shortBreak', emoji: '☕' },
    { key: 'longBreak', emoji: '🌿' },
  ]

  return (
    <div className="mode-selector">
      {modes.map(({ key, emoji }) => (
        <button
          key={key}
          className={`mode-btn ${currentMode === key ? 'active' : ''}`}
          onClick={() => onSwitch(key)}
          disabled={disabled}
        >
          {emoji} {MODE_CONFIG[key].label}
        </button>
      ))}
    </div>
  )
}

/** 控制按钮区 */
function Controls({
  status,
  onStart,
  onPause,
  onReset,
}: {
  status: ReturnType<typeof useTimer>['status']
  onStart: () => void
  onPause: () => void
  onReset: () => void
}) {
  const isRunning = status === 'running'
  const isCompleted = status === 'completed'

  return (
    <div className="controls">
      <button className="btn-reset" onClick={onReset} title="重置" aria-label="重置">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="1 4 1 10 7 10" />
          <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
        </svg>
      </button>

      <button
        className="btn-primary"
        onClick={isRunning ? onPause : onStart}
        disabled={isCompleted}
        title={isRunning ? '暂停' : isCompleted ? '已完成' : '开始'}
        aria-label={isRunning ? '暂停' : '开始'}
      >
        {isRunning ? (
          // 暂停图标
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
            <rect x="6" y="4" width="4" height="16" rx="1" />
            <rect x="14" y="4" width="4" height="16" rx="1" />
          </svg>
        ) : (
          // 播放图标
          <svg className="icon-play" width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="6,3 20,12 6,21" />
          </svg>
        )}
      </button>

      {/* 占位，使主按钮居中（与左侧重置对称） */}
      <div style={{ width: 44 }} />
    </div>
  )
}

/** ---- 主应用组件 ---- */
export default function App() {
  const timer = useTimer()

  const isRunning = timer.status === 'running'
  const isCompleted = timer.status === 'completed'

  return (
    <div className="app-container">
      <div className="ring-container">
        <RingProgress
          progress={timer.progress}
          isCompleted={isCompleted}
          size={280}
        />
        <TimerDisplay
          remainingMs={timer.remainingMs}
          isCompleted={isCompleted}
          mode={timer.mode}
        />
      </div>

      <ModeSelector
        currentMode={timer.mode}
        onSwitch={timer.switchMode}
        disabled={isRunning}
      />

      <Controls
        status={timer.status}
        onStart={timer.start}
        onPause={timer.pause}
        onReset={timer.reset}
      />
    </div>
  )
}
