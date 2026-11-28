import { useEffect, useState, type FormEvent } from 'react'
import { Link, NavLink, Route, Routes, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowDown, ArrowLeft, ArrowRight, Check, ChevronDown, CircleHelp, Github, LockKeyhole, LogOut, Search, ShieldCheck, Sparkles, Users, X } from 'lucide-react'
import { api, apiConfigured, getOwnerSession, setOwnerSession, type Application, type ApplicationInput, type ApplicationStatus } from './api'

const departments = ['Vision Team', 'AI Team', 'Automation Team', 'Mechanical Team']
const statusLabel: Record<ApplicationStatus, string> = { Pending: '审核中', Approved: '已批准', Rejected: '已拒绝' }

function Header() {
  return <header className="topbar"><Link className="brand" to="/"><span className="brand-mark"><Sparkles size={17} /></span><span>ALBERT <b>ROBOTICS</b></span></Link><nav><NavLink to="/status">查询申请</NavLink><NavLink to="/owner/login" className="owner-link"><LockKeyhole size={14} /> 管理员</NavLink></nav></header>
}
function Footer() { return <footer>© 2026 Albert Robotics <span>·</span> Built for people who build the future <a href="https://github.com/Albert-Robotics" target="_blank" rel="noreferrer">GitHub <ArrowRight size={12} /></a></footer> }
function Layout({ children }: { children: React.ReactNode }) { return <div className="shell"><Header />{children}<Footer /></div> }
function Alert({ children }: { children: React.ReactNode }) { return <div className="alert" role="alert"><CircleHelp size={17} /> <span>{children}</span></div> }
function StatusPill({ status }: { status: ApplicationStatus }) { return <span className={`status-pill ${status.toLowerCase()}`}><i />{statusLabel[status]}</span> }

function Home() {
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState<ApplicationInput>({ name: '', githubUsername: '', email: '', department: '', reason: '' })
  const update = (key: keyof ApplicationInput, value: string) => setForm((old) => ({ ...old, [key]: value }))
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError('')
    try { const result = await api.submit(form); navigate(`/success?id=${encodeURIComponent(result.id)}`) }
    catch (e) { setError(e instanceof Error ? e.message : '提交失败，请稍后重试。') }
    finally { setBusy(false) }
  }
  return <Layout><main className="home-grid"><section className="intro"><div className="eyebrow"><span className="live-dot" /> MEMBERSHIP APPLICATION <span className="eyebrow-rule" /></div><h1>让想法<br />成为<span>现实。</span></h1><p className="intro-copy">加入 Albert Robotics，与一群好奇、勇敢的人一起，打造真正有影响力的机器人技术。</p><div className="intro-points"><div><span className="point-icon"><Users size={16} /></span><span>跨学科协作<small>不同领域，同一个目标</small></span></div><div><span className="point-icon"><Sparkles size={16} /></span><span>从想法到落地<small>在真实项目中持续成长</small></span></div></div><div className="application-count"><span className="avatars"><i>A</i><i>R</i><i>+</i></span><span>寻找下一位<span className="highlight">同行者</span></span><ArrowDown size={14} /></div><div className="decor-orbit orbit-one"/><div className="decor-orbit orbit-two"/></section>
    <section className="form-panel"><div className="form-heading"><div><div className="eyebrow muted">STEP 01 <span className="eyebrow-rule" /></div><h2>开启你的旅程</h2><p>填写下面的信息，我们会尽快与你联系。</p></div><span className="form-badge">约 2 分钟</span></div>
      {!apiConfigured && <Alert>申请 API 尚未接入。表单已准备就绪，配置后端地址后即可提交。</Alert>}{error && <Alert>{error}</Alert>}
      <form onSubmit={submit}>
        <div className="field-row"><label>姓名 <em>*</em><input required maxLength={80} value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="你的姓名" /></label><label>GitHub 用户名 <em>*</em><div className="input-prefix"><Github size={15} /><input required pattern="[A-Za-z0-9-]{1,39}" value={form.githubUsername} onChange={(e) => update('githubUsername', e.target.value)} placeholder="username" /></div></label></div>
        <label>公司邮箱 <em>*</em><input type="email" required maxLength={254} value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="you@albert-robotics.com" /></label>
        <label>申请加入的部门 <em>*</em><div className="select-wrap"><select required value={form.department} onChange={(e) => update('department', e.target.value)}><option value="" disabled>选择一个团队</option>{departments.map((d) => <option key={d}>{d}</option>)}</select><ChevronDown size={16} /></div></label>
        <label>为什么想加入 Albert Robotics？ <em>*</em><textarea required minLength={20} maxLength={1200} value={form.reason} onChange={(e) => update('reason', e.target.value)} placeholder="分享你的兴趣、经验，以及你希望一起实现的事情…" rows={4} /><span className="char-count">{form.reason.length} / 1200</span></label>
        <button className="button primary submit-button" disabled={busy}>{busy ? '正在提交…' : '提交申请'} <ArrowRight size={16} /></button>
        <p className="privacy-note"><ShieldCheck size={14} /> 你的信息仅用于团队申请审核。</p>
      </form><div className="form-bottom"><span>已有申请？</span><Link to="/status">查询申请状态 <ArrowRight size={13} /></Link></div>
    </section></main></Layout>
}

function Success() {
  const [params] = useSearchParams(); const id = params.get('id') || '—'
  return <Layout><main className="center-page"><div className="success-icon"><Check size={26} /></div><div className="eyebrow muted centered">APPLICATION RECEIVED</div><h1>申请已提交</h1><p className="center-copy">感谢你迈出这一步。团队会认真阅读你的申请，并通过公司邮箱与你联系。</p><div className="receipt-card"><div><span>申请编号</span><strong>{id}</strong></div><div><span>当前状态</span><StatusPill status="Pending" /></div><div><span>提交时间</span><strong>{new Date().toLocaleDateString('zh-CN')}</strong></div></div><Link className="button primary" to={`/status?id=${encodeURIComponent(id)}`}>查看申请状态 <ArrowRight size={16} /></Link><Link className="back-link" to="/">返回首页</Link></main></Layout>
}

function StatusLookup() {
  const [params] = useSearchParams(); const [id, setId] = useState(params.get('id') || ''); const [result, setResult] = useState<Application | null>(null); const [error, setError] = useState(''); const [busy, setBusy] = useState(false)
  async function lookup(event: FormEvent) { event.preventDefault(); setBusy(true); setError(''); setResult(null); try { setResult(await api.lookup(id.trim())) } catch (e) { setError(e instanceof Error ? e.message : '查询失败。') } finally { setBusy(false) } }
  return <Layout><main className="center-page lookup-page"><div className="lookup-icon"><Search size={22} /></div><div className="eyebrow muted centered">APPLICATION TRACKER</div><h1>申请进度查询</h1><p className="center-copy">输入提交申请后收到的申请编号，查看审核进度。</p><form className="lookup-form" onSubmit={lookup}><label>申请编号</label><div className="lookup-input"><input required value={id} onChange={(e) => setId(e.target.value)} placeholder="例如 AR-2026-001"/><button className="button primary" disabled={busy}>{busy ? '查询中…' : '查询'} <ArrowRight size={15}/></button></div></form>{!apiConfigured && <Alert>状态查询 API 尚未接入，请配置 VITE_API_BASE_URL。</Alert>}{error && <Alert>{error}</Alert>}{result && <div className="lookup-result"><div><span>申请状态</span><StatusPill status={result.status}/></div><div><span>申请部门</span><strong>{result.department}</strong></div><div><span>提交日期</span><strong>{new Date(result.createdAt).toLocaleDateString('zh-CN')}</strong></div>{result.reviewerNote && <div><span>审核备注</span><strong>{result.reviewerNote}</strong></div>}</div>}<Link className="back-link" to="/"> <ArrowLeft size={14}/> 返回首页</Link></main></Layout>
}

function OwnerLogin() {
  const navigate = useNavigate(); const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false)
  async function login(e: FormEvent) { e.preventDefault(); setBusy(true); setError(''); try { const { token } = await api.login(email, password); setOwnerSession(token); navigate('/owner') } catch (err) { setError(err instanceof Error ? err.message : '登录失败。') } finally { setBusy(false) } }
  return <Layout><main className="center-page login-page"><div className="lookup-icon"><LockKeyhole size={22} /></div><div className="eyebrow muted centered">RESTRICTED AREA</div><h1>管理员登录</h1><p className="center-copy">仅限 Albert Robotics 项目负责人访问。</p>{!apiConfigured && <Alert>登录 API 尚未接入。请先完成后端认证接口。</Alert>}{error && <Alert>{error}</Alert>}<form className="login-form" onSubmit={login}><label>公司邮箱<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="owner@albert-robotics.com" /></label><label>密码<input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="输入密码" /></label><button className="button primary" disabled={busy}>{busy ? '登录中…' : '安全登录'} <ArrowRight size={16}/></button></form><Link className="back-link" to="/"> <ArrowLeft size={14}/> 返回首页</Link></main></Layout>
}

function OwnerDashboard() {
  const navigate = useNavigate(); const [items, setItems] = useState<Application[]>([]); const [selected, setSelected] = useState<Application | null>(null); const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const token = getOwnerSession() || ''
  async function load() { setBusy(true); setError(''); try { setItems(await api.list(token)) } catch (e) { setError(e instanceof Error ? e.message : '无法加载申请列表。') } finally { setBusy(false) } }
  useEffect(() => { if (!token) navigate('/owner/login'); else void load() }, [])
  async function review(status: 'Approved' | 'Rejected') { if (!selected) return; try { const updated = await api.review(selected.id, status, token); setItems((all) => all.map((item) => item.id === updated.id ? updated : item)); setSelected(updated) } catch (e) { setError(e instanceof Error ? e.message : '审核失败。') } }
  function logout() { setOwnerSession(null); navigate('/owner/login') }
  return <Layout><main className="dashboard"><div className="dash-heading"><div><div className="eyebrow muted">OWNER CONSOLE <span className="eyebrow-rule" /></div><h1>申请审核</h1><p>查看并管理团队成员申请。</p></div><button className="button secondary" onClick={logout}><LogOut size={15}/> 退出</button></div>{error && <Alert>{error}</Alert>}{!apiConfigured && <Alert>后台 API 尚未接入，请按 README 中的接口约定完成后端实现。</Alert>}<div className="dash-stats"><div><span>全部申请</span><strong>{items.length}</strong></div><div><span>待审核</span><strong>{items.filter((i) => i.status === 'Pending').length}</strong></div><div><span>已批准</span><strong>{items.filter((i) => i.status === 'Approved').length}</strong></div></div><div className="application-table"><div className="table-head"><span>申请人</span><span>部门</span><span>提交日期</span><span>状态</span><span></span></div>{busy ? <div className="table-empty">正在加载申请…</div> : items.length ? items.map((item) => <button className="table-row" key={item.id} onClick={() => setSelected(item)}><span className="person-cell"><i>{item.name.slice(0, 1).toUpperCase()}</i><span><b>{item.name}</b><small>@{item.githubUsername}</small></span></span><span>{item.department}</span><span>{new Date(item.createdAt).toLocaleDateString('zh-CN')}</span><span><StatusPill status={item.status}/></span><ArrowRight size={15}/></button>) : <div className="table-empty"><Users size={22}/><b>还没有申请</b><span>新申请会显示在这里。</span></div>}</div>{selected && <div className="modal-backdrop" onClick={() => setSelected(null)}><section className="detail-modal" onClick={(e) => e.stopPropagation()}><button className="modal-close" onClick={() => setSelected(null)} aria-label="关闭"><X size={18}/></button><div className="eyebrow muted">APPLICATION DETAIL</div><h2>{selected.name}</h2><p className="detail-github"><Github size={15}/> @{selected.githubUsername} · {selected.email}</p><div className="detail-meta"><span>{selected.department}</span><StatusPill status={selected.status}/><span>{new Date(selected.createdAt).toLocaleDateString('zh-CN')}</span></div><h3>申请原因</h3><p className="reason-text">{selected.reason}</p>{selected.reviewerNote && <p className="review-note">审核备注：{selected.reviewerNote}</p>}<div className="review-actions"><button className="button approve" disabled={selected.status !== 'Pending'} onClick={() => void review('Approved')}><Check size={15}/> 批准申请</button><button className="button reject" disabled={selected.status !== 'Pending'} onClick={() => void review('Rejected')}><X size={15}/> 拒绝申请</button></div></section></div>}</main></Layout>
}

export default function App() {
  return <Routes><Route path="/" element={<Home/>}/><Route path="/success" element={<Success/>}/><Route path="/status" element={<StatusLookup/>}/><Route path="/owner/login" element={<OwnerLogin/>}/><Route path="/owner" element={<OwnerDashboard/>}/><Route path="*" element={<Home/>}/></Routes>
}
