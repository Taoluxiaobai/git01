import { useState, useRef, useCallback, useEffect } from 'react'

/** 计时模式 */
export type Mode = 'focus' | 'shortBreak' | 'longBreak'

/** 计时器状态 */
export type Status = 'idle' | 'running' | 'paused' | 'completed'

/** 各模式的时长（秒） */
export const MODE_CONFIG: Record<Mode, { label: string; duration: number }> = {
  focus: { label: '专注', duration: 25 * 60 },
  shortBreak: { label: '短休', duration: 5 * 60 },
  longBreak: { label: '长休', duration: 15 * 60 },
}

export function useTimer() {
  const [mode, setMode] = useState<Mode>('focus')
  const [status, setStatus] = useState<Status>('idle')
  const [remainingMs, setRemainingMs] = useState(MODE_CONFIG.focus.duration * 1000)

  // 存储计时结束时间戳，避免 setInterval 漂移
  const endTimeRef = useRef<number>(0)
  const intervalRef = useRef<number | null>(null)
  // 总时长（毫秒）
  const totalMs = MODE_CONFIG[mode].duration * 1000

  // 清除定时器
  const clearTimer = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  // 计算并更新剩余时间
  const tick = useCallback(() => {
    const now = Date.now()
    const remaining = Math.max(0, endTimeRef.current - now)
    setRemainingMs(remaining)
    if (remaining <= 0) {
      clearTimer()
      setStatus('completed')
    }
  }, [clearTimer])

  /** 开始计时 */
  const start = useCallback(() => {
    if (status === 'completed') return // 完成后需先重置
    endTimeRef.current = Date.now() + remainingMs
    setStatus('running')
    // 每 200ms 刷新一次，保证环形进度条动画流畅
    intervalRef.current = window.setInterval(tick, 200)
  }, [status, remainingMs, tick])

  /** 暂停计时 */
  const pause = useCallback(() => {
    clearTimer()
    setRemainingMs(Math.max(0, endTimeRef.current - Date.now()))
    setStatus('paused')
  }, [clearTimer])

  /** 重置计时器 */
  const reset = useCallback(() => {
    clearTimer()
    const duration = MODE_CONFIG[mode].duration * 1000
    setRemainingMs(duration)
    setStatus('idle')
  }, [clearTimer, mode])

  /** 切换模式 */
  const switchMode = useCallback(
    (newMode: Mode) => {
      clearTimer()
      setMode(newMode)
      const duration = MODE_CONFIG[newMode].duration * 1000
      setRemainingMs(duration)
      setStatus('idle')
    },
    [clearTimer],
  )

  // 进度 0~1（idle=0, completed=1）
  const progress =
    status === 'idle'
      ? 0
      : status === 'completed'
        ? 1
        : (totalMs - remainingMs) / totalMs

  // 组件卸载时清理
  useEffect(() => clearTimer, [clearTimer])

  return {
    mode,
    status,
    remainingMs,
    totalMs,
    progress,
    start,
    pause,
    reset,
    switchMode,
  }
}
