import { useState, type FormEvent } from 'react'
import { LogOut, UserRound } from './icons'
import { Dialog } from './Panels'
import { remember, signIn, type User } from './storage'

export function Account({
  user,
  change,
  close,
}: {
  user: User | null
  change: (user: User | null) => void
  close: () => void
}) {
  const [create, setCreate] = useState(false)
  const [name, setName] = useState('')
  const [pin, setPin] = useState('')
  const [confirm, setConfirm] = useState('')
  const [copy, setCopy] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const storageError = '无法保存账号，请允许浏览器使用本地存储并检查剩余空间。'

  function switchUser(next: User | null) {
    try {
      remember(next)
      change(next)
      close()
    } catch {
      setError(storageError)
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    if (busy) return
    if (!name.trim()) return setError('请输入用户名。')
    if (!/^\d{4,8}$/.test(pin)) return setError('PIN 需要 4 到 8 位数字。')
    if (create && pin !== confirm) return setError('两次输入的 PIN 不一致。')
    setError('')
    setBusy(true)
    try {
      const next = await signIn(name.trim(), pin, create, copy, () => form.isConnected)
      if (next && form.isConnected) switchUser(next)
    } catch (e) {
      setError(e instanceof Error && !(e instanceof DOMException) ? e.message : storageError)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog title={user ? '切换用户' : '本机账号'} close={close}>
      {user && (
        <div className="currentUser">
          <UserRound />
          <strong>{user.name}</strong>
          <button disabled={busy} onClick={() => switchUser(null)}>
            <LogOut />
            退出登录
          </button>
        </div>
      )}
      <div className="accountTabs">
        {['登录', '创建账号'].map((label, i) => (
          <button
            key={label}
            aria-pressed={create === !!i}
            disabled={busy}
            onClick={() => {
              if (create === !!i) return
              setCreate(!!i)
              setError('')
              setPin('')
              setConfirm('')
              setCopy(false)
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <form className="accountForm" onSubmit={submit} onChange={() => setError('')}>
        <label>
          用户名
          <input
            name="username"
            autoComplete="username"
            maxLength={20}
            disabled={busy}
            value={name}
            placeholder={user ? '输入另一个用户名' : '输入用户名'}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label>
          PIN 码
          <input
            name="pin"
            type="password"
            inputMode="numeric"
            maxLength={8}
            disabled={busy}
            autoComplete={create ? 'new-password' : 'current-password'}
            value={pin}
            placeholder="4 到 8 位数字"
            onChange={(e) => setPin(e.target.value)}
          />
        </label>
        {create && (
          <label>
            确认 PIN 码
            <input
              name="confirm"
              type="password"
              inputMode="numeric"
              autoComplete="new-password"
              maxLength={8}
              disabled={busy}
              value={confirm}
              placeholder="再次输入 PIN 码"
              onChange={(e) => setConfirm(e.target.value)}
            />
          </label>
        )}
        {create && !user && (
          <label className="copyGuest">
            <input
              type="checkbox"
              checked={copy}
              disabled={busy}
              onChange={(e) => setCopy(e.target.checked)}
            />
            复制游客的进度、文章和设置
          </label>
        )}
        {error && <div role="alert">{error}</div>}
        <button type="submit" className="primary" disabled={busy}>
          {busy ? '请稍候…' : create ? '创建并登录' : user ? '登录其他账号' : '登录并继续练习'}
        </button>
      </form>
      <p className="note accountNote">
        账号和进度仅保存在此浏览器，清除数据后无法恢复。{create && '请记住 PIN 码，本机无法找回。'}
      </p>
    </Dialog>
  )
}
