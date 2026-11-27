import { useCallback, useEffect, useState } from 'react'
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera'
import { supabase } from './lib/supabase'

// Dados fictícios: usados só quando o Supabase não está configurado (.env ausente).
const CHAMADOS_MOCK = [
  { id: '1', sala_bloco: 'Bloco A • Sala 102', descricao: 'Projetor não liga, cabo HDMI solto.', resolvido: false, foto_base64: null },
  { id: '2', sala_bloco: 'Bloco B • Sala 205', descricao: '3 cadeiras com o encosto quebrado.', resolvido: false, foto_base64: null },
  { id: '3', sala_bloco: 'Bloco A • Laboratório 3', descricao: 'Tomada da bancada 4 sem energia.', resolvido: true, foto_base64: null },
  { id: '4', sala_bloco: 'Bloco C • Sala 301', descricao: 'Ar-condicionado pingando no chão.', resolvido: false, foto_base64: null },
]

function Header({ titulo, onSair }) {
  return (
    <header className="flex items-center justify-between border-b-4 border-red-600 bg-slate-900 px-5 pb-4 pt-6 text-white">
      <h1 className="text-lg font-extrabold tracking-tight">{titulo}</h1>
      {onSair && (
        <button onClick={onSair} className="text-xs text-slate-300 underline">
          Sair
        </button>
      )}
    </header>
  )
}

const inputCls = 'mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm'

// TELA 01 — Login / Cadastro
function TelaLogin({ onEntrar }) {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [cadastro, setCadastro] = useState(false)
  const [msg, setMsg] = useState('')
  const [carregando, setCarregando] = useState(false)

  async function enviar(e) {
    e.preventDefault()
    setMsg('')
    if (!supabase) return onEntrar() // modo protótipo
    if (!email || senha.length < 6) return setMsg('Informe e-mail e uma senha de pelo menos 6 caracteres.')
    setCarregando(true)
    const { data, error } = cadastro
      ? await supabase.auth.signUp({ email, password: senha })
      : await supabase.auth.signInWithPassword({ email, password: senha })
    setCarregando(false)
    if (error) return setMsg(error.message)
    if (cadastro && !data.session) {
      setCadastro(false)
      return setMsg('Conta criada! Confirme o e-mail (se exigido) e entre.')
    }
  }

  return (
    <div className="flex flex-1 flex-col bg-slate-50">
      <div className="border-b-4 border-red-600 bg-slate-900 px-6 pb-10 pt-16 text-white">
        <p className="font-mono text-[10px] tracking-widest text-red-400">SENAI • PATRIMÔNIO</p>
        <h1 className="mt-2 text-3xl font-extrabold">Zeladoria Patrimônio</h1>
        <p className="mt-2 text-sm text-slate-300">Registre com foto o que está danificado na escola.</p>
      </div>
      <form onSubmit={enviar} className="flex flex-col gap-4 p-6">
        <label className="text-xs font-semibold text-slate-600">
          E-mail
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="aluno@senai.com" className={inputCls} />
        </label>
        <label className="text-xs font-semibold text-slate-600">
          Senha
          <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="••••••••" className={inputCls} />
        </label>
        {msg && <p className="text-sm text-red-600">{msg}</p>}
        <button disabled={carregando} className="rounded-xl bg-red-600 py-3 font-bold text-white disabled:opacity-60">
          {carregando ? 'Aguarde…' : cadastro ? 'Criar conta' : 'Entrar'}
        </button>
        <button type="button" onClick={() => setCadastro(!cadastro)} className="text-sm text-slate-600 underline">
          {cadastro ? 'Já tenho conta' : 'Ainda não tenho conta — cadastrar'}
        </button>
      </form>
    </div>
  )
}

// TELA 02 — Lista de Pendências (CRUD: ler, atualizar, excluir)
function TelaLista({ chamados, carregando, erro, onNovo, onAlternar, onExcluir, onSair }) {
  const pendentes = chamados.filter((c) => !c.resolvido).length
  return (
    <div className="flex min-h-0 flex-1 flex-col bg-slate-50">
      <Header titulo="Lista de Pendências" onSair={onSair} />
      <div className="px-5 py-3 text-xs text-slate-600">
        <b className="text-red-600">{pendentes}</b> chamados pendentes
      </div>
      {erro && <p className="px-5 pb-2 text-sm text-red-600">{erro}</p>}
      <ul className="flex flex-1 flex-col gap-3 overflow-y-auto px-4 pb-24">
        {carregando && <li className="text-center text-sm text-slate-500">Carregando…</li>}
        {!carregando && chamados.length === 0 && (
          <li className="mt-10 text-center text-sm text-slate-500">Nenhum chamado ainda. Toque em “+ Novo chamado”.</li>
        )}
        {chamados.map((c) => (
          <li key={c.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <p className="font-mono text-[11px] font-bold text-red-600">{c.sala_bloco}</p>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  c.resolvido ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                }`}
              >
                {c.resolvido ? 'Resolvido' : 'Pendente'}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-800">{c.descricao}</p>
            {c.foto_base64 && <img src={c.foto_base64} alt="Foto do dano" className="mt-3 h-32 w-full rounded-xl object-cover" />}
            <div className="mt-3 flex items-center gap-3 text-xs">
              <button onClick={() => onAlternar(c)} className="ml-auto font-semibold text-slate-700 underline">
                {c.resolvido ? 'Reabrir' : 'Marcar resolvido'}
              </button>
              <button onClick={() => onExcluir(c)} className="font-semibold text-red-600 underline">
                Excluir
              </button>
            </div>
          </li>
        ))}
      </ul>
      <button onClick={onNovo} className="absolute bottom-5 right-5 rounded-full bg-red-600 px-5 py-3 text-sm font-bold text-white shadow-lg">
        + Novo chamado
      </button>
    </div>
  )
}

// TELA 03 — Abrir Chamado com Foto (ação nativa: @capacitor/camera)
function TelaNovo({ onSalvar, onVoltar }) {
  const [sala, setSala] = useState('')
  const [descricao, setDescricao] = useState('')
  const [foto, setFoto] = useState(null)
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function tirarFoto() {
    setErro('')
    try {
      const img = await Camera.getPhoto({
        quality: 60,
        width: 800,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera,
      })
      setFoto(img.dataUrl)
    } catch (e) {
      // Cancelar não é erro; no navegador sem câmera/permissão avisamos.
      if (!String(e?.message ?? e).toLowerCase().includes('cancel')) {
        setErro('Não foi possível abrir a câmera. Verifique a permissão.')
      }
    }
  }

  async function salvar(e) {
    e.preventDefault()
    if (!sala.trim() || !descricao.trim()) return setErro('Preencha sala/bloco e descrição.')
    setEnviando(true)
    const novo = { sala_bloco: sala.trim(), descricao: descricao.trim(), foto_base64: foto }
    const erroSalvar = await onSalvar(novo)
    setEnviando(false)
    if (erroSalvar) setErro(erroSalvar)
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-slate-50">
      <Header titulo="Abrir Chamado" />
      <form onSubmit={salvar} className="flex flex-col gap-4 overflow-y-auto p-5">
        <label className="text-xs font-semibold text-slate-600">
          Sala / Bloco
          <input value={sala} onChange={(e) => setSala(e.target.value)} placeholder="Ex.: Bloco A • Sala 102" className={inputCls} />
        </label>
        <label className="text-xs font-semibold text-slate-600">
          Descrição do problema
          <textarea value={descricao} onChange={(e) => setDescricao(e.target.value)} rows={3} placeholder="Ex.: projetor não liga" className={inputCls} />
        </label>
        <div>
          <p className="mb-1 text-xs font-semibold text-slate-600">Foto do dano</p>
          <button
            type="button"
            onClick={tirarFoto}
            className="flex h-36 w-full items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-slate-300 bg-white text-sm text-slate-500"
          >
            {foto ? <img src={foto} alt="Foto do dano" className="h-full w-full object-cover" /> : '📷 Tirar foto com a câmera'}
          </button>
        </div>
        {erro && <p className="text-sm text-red-600">{erro}</p>}
        <button disabled={enviando} className="rounded-xl bg-red-600 py-3 font-bold text-white disabled:opacity-60">
          {enviando ? 'Enviando…' : 'Enviar chamado'}
        </button>
        <button type="button" onClick={onVoltar} className="text-sm text-slate-600 underline">
          Cancelar
        </button>
      </form>
    </div>
  )
}

export default function App() {
  // ?tela=1|2|3 abre direto numa tela (útil para os prints do protótipo, só sem Supabase).
  const telaUrl = Number(new URLSearchParams(location.search).get('tela')) || 1
  const [tela, setTela] = useState(supabase ? 1 : telaUrl)
  const [sessao, setSessao] = useState(null)
  const [chamados, setChamados] = useState(supabase ? [] : CHAMADOS_MOCK)
  const [carregando, setCarregando] = useState(!!supabase)
  const [erro, setErro] = useState('')

  // Sessão do Supabase: restaura ao abrir e reage a login/logout.
  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => {
      setSessao(data.session)
      setTela(data.session ? 2 : 1)
      setCarregando(false)
    })
    const { data } = supabase.auth.onAuthStateChange((_evento, s) => {
      setSessao(s)
      setTela(s ? 2 : 1)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const carregar = useCallback(async () => {
    if (!supabase) return
    setCarregando(true)
    setErro('')
    const { data, error } = await supabase
      .from('chamados_prediais')
      .select('id, sala_bloco, descricao, foto_base64, resolvido')
      .order('resolvido', { ascending: true })
      .order('id', { ascending: false })
    setCarregando(false)
    if (error) return setErro(error.message)
    setChamados(data)
  }, [])

  useEffect(() => {
    if (sessao) carregar()
  }, [sessao, carregar])

  async function criar(novo) {
    if (!supabase) {
      setChamados((l) => [{ id: String(Date.now()), resolvido: false, ...novo }, ...l])
      setTela(2)
      return null
    }
    const { error } = await supabase.from('chamados_prediais').insert({ ...novo, user_id: sessao.user.id })
    if (error) return error.message
    await carregar()
    setTela(2)
    return null
  }

  async function alternar(c) {
    if (!supabase) return setChamados((l) => l.map((x) => (x.id === c.id ? { ...x, resolvido: !x.resolvido } : x)))
    const { error } = await supabase.from('chamados_prediais').update({ resolvido: !c.resolvido }).eq('id', c.id)
    if (error) return setErro(error.message)
    carregar()
  }

  async function excluir(c) {
    if (!confirm('Excluir este chamado?')) return
    if (!supabase) return setChamados((l) => l.filter((x) => x.id !== c.id))
    const { error } = await supabase.from('chamados_prediais').delete().eq('id', c.id)
    if (error) return setErro(error.message)
    carregar()
  }

  async function sair() {
    if (supabase) await supabase.auth.signOut()
    else setTela(1)
  }

  return (
    <div className="flex min-h-full items-center justify-center p-4">
      <div className="relative flex h-[780px] max-h-[96vh] w-[390px] max-w-full flex-col overflow-hidden rounded-[2rem] border-8 border-slate-900 bg-white shadow-2xl">
        {tela === 1 && <TelaLogin onEntrar={() => setTela(2)} />}
        {tela === 2 && (
          <TelaLista
            chamados={chamados}
            carregando={carregando}
            erro={erro}
            onNovo={() => setTela(3)}
            onSair={sair}
            onAlternar={alternar}
            onExcluir={excluir}
          />
        )}
        {tela === 3 && <TelaNovo onVoltar={() => setTela(2)} onSalvar={criar} />}
      </div>
    </div>
  )
}
