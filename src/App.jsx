import { useState } from 'react'
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera'
import { supabase } from './lib/supabase'

// Dados fictícios usados no protótipo (sem Supabase configurado).
const CHAMADOS_MOCK = [
  { id: '1', sala_bloco: 'Bloco A • Sala 102', descricao: 'Projetor não liga, cabo HDMI solto.', resolvido: false, foto: true },
  { id: '2', sala_bloco: 'Bloco B • Sala 205', descricao: '3 cadeiras com o encosto quebrado.', resolvido: false, foto: true },
  { id: '3', sala_bloco: 'Bloco A • Laboratório 3', descricao: 'Tomada da bancada 4 sem energia.', resolvido: true, foto: false },
  { id: '4', sala_bloco: 'Bloco C • Sala 301', descricao: 'Ar-condicionado pingando no chão.', resolvido: false, foto: false },
]

function Header({ titulo, onSair }) {
  return (
    <header className="bg-slate-900 text-white px-5 pt-6 pb-4 border-b-4 border-red-600 flex items-center justify-between">
      <h1 className="text-lg font-extrabold tracking-tight">{titulo}</h1>
      {onSair && (
        <button onClick={onSair} className="text-xs text-slate-300 underline">
          Sair
        </button>
      )}
    </header>
  )
}

// TELA 01 — Login / Cadastro
function TelaLogin({ onEntrar }) {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [cadastro, setCadastro] = useState(false)

  async function enviar(e) {
    e.preventDefault()
    if (supabase) {
      const fn = cadastro ? supabase.auth.signUp : supabase.auth.signInWithPassword
      const { error } = await fn.call(supabase.auth, { email, password: senha })
      if (error) return alert(error.message)
    }
    onEntrar()
  }

  return (
    <div className="flex-1 flex flex-col bg-slate-50">
      <div className="bg-slate-900 text-white px-6 pt-16 pb-10 border-b-4 border-red-600">
        <p className="text-[10px] font-mono tracking-widest text-red-400">SENAI • PATRIMÔNIO</p>
        <h1 className="text-3xl font-extrabold mt-2">Zeladoria Patrimônio</h1>
        <p className="text-sm text-slate-300 mt-2">Registre com foto o que está danificado na escola.</p>
      </div>
      <form onSubmit={enviar} className="p-6 flex flex-col gap-4">
        <label className="text-xs font-semibold text-slate-600">
          E-mail
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="aluno@senai.com"
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm"
          />
        </label>
        <label className="text-xs font-semibold text-slate-600">
          Senha
          <input
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder="••••••••"
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm"
          />
        </label>
        <button className="rounded-xl bg-red-600 py-3 font-bold text-white">
          {cadastro ? 'Criar conta' : 'Entrar'}
        </button>
        <button type="button" onClick={() => setCadastro(!cadastro)} className="text-sm text-slate-600 underline">
          {cadastro ? 'Já tenho conta' : 'Ainda não tenho conta — cadastrar'}
        </button>
      </form>
    </div>
  )
}

// TELA 02 — Lista de Pendências (CRUD: ler, resolver, excluir)
function TelaLista({ chamados, onNovo, onAlternar, onExcluir, onSair }) {
  const pendentes = chamados.filter((c) => !c.resolvido).length
  return (
    <div className="flex-1 flex flex-col bg-slate-50 min-h-0">
      <Header titulo="Lista de Pendências" onSair={onSair} />
      <div className="px-5 py-3 text-xs text-slate-600">
        <b className="text-red-600">{pendentes}</b> chamados pendentes
      </div>
      <ul className="flex-1 overflow-y-auto px-4 pb-24 flex flex-col gap-3">
        {chamados.map((c) => (
          <li key={c.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <p className="text-[11px] font-mono font-bold text-red-600">{c.sala_bloco}</p>
              <span
                className={`text-[10px] font-bold rounded-full px-2 py-0.5 ${
                  c.resolvido ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                }`}
              >
                {c.resolvido ? 'Resolvido' : 'Pendente'}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-800">{c.descricao}</p>
            <div className="mt-3 flex items-center gap-3 text-xs">
              {c.foto && <span className="rounded-md bg-slate-100 px-2 py-1 text-slate-600">📷 foto anexada</span>}
              <button onClick={() => onAlternar(c.id)} className="ml-auto font-semibold text-slate-700 underline">
                {c.resolvido ? 'Reabrir' : 'Marcar resolvido'}
              </button>
              <button onClick={() => onExcluir(c.id)} className="font-semibold text-red-600 underline">
                Excluir
              </button>
            </div>
          </li>
        ))}
      </ul>
      <button
        onClick={onNovo}
        className="absolute bottom-5 right-5 rounded-full bg-red-600 px-5 py-3 text-sm font-bold text-white shadow-lg"
      >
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

  async function tirarFoto() {
    try {
      const img = await Camera.getPhoto({
        quality: 60,
        width: 800,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera,
      })
      setFoto(img.dataUrl)
    } catch {
      // Usuário cancelou ou câmera indisponível no navegador.
    }
  }

  async function salvar(e) {
    e.preventDefault()
    if (!sala || !descricao) return alert('Preencha sala/bloco e descrição.')
    if (supabase) {
      const { error } = await supabase
        .from('chamados_prediais')
        .insert({ sala_bloco: sala, descricao, foto_base64: foto })
      if (error) return alert(error.message)
    }
    onSalvar({ id: String(Date.now()), sala_bloco: sala, descricao, resolvido: false, foto: !!foto })
  }

  return (
    <div className="flex-1 flex flex-col bg-slate-50 min-h-0">
      <Header titulo="Abrir Chamado" />
      <form onSubmit={salvar} className="p-5 flex flex-col gap-4 overflow-y-auto">
        <label className="text-xs font-semibold text-slate-600">
          Sala / Bloco
          <input
            value={sala}
            onChange={(e) => setSala(e.target.value)}
            placeholder="Ex.: Bloco A • Sala 102"
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm"
          />
        </label>
        <label className="text-xs font-semibold text-slate-600">
          Descrição do problema
          <textarea
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            rows={3}
            placeholder="Ex.: projetor não liga"
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm"
          />
        </label>
        <div>
          <p className="text-xs font-semibold text-slate-600 mb-1">Foto do dano</p>
          <button
            type="button"
            onClick={tirarFoto}
            className="flex h-36 w-full items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-slate-300 bg-white text-sm text-slate-500"
          >
            {foto ? <img src={foto} alt="Foto do dano" className="h-full w-full object-cover" /> : '📷 Tirar foto com a câmera'}
          </button>
        </div>
        <button className="rounded-xl bg-red-600 py-3 font-bold text-white">Enviar chamado</button>
        <button type="button" onClick={onVoltar} className="text-sm text-slate-600 underline">
          Cancelar
        </button>
      </form>
    </div>
  )
}

export default function App() {
  // ?tela=1|2|3 abre direto numa tela (útil para os prints do protótipo).
  const inicial = Number(new URLSearchParams(location.search).get('tela')) || 1
  const [tela, setTela] = useState(inicial)
  const [chamados, setChamados] = useState(CHAMADOS_MOCK)

  return (
    <div className="flex min-h-full items-center justify-center p-4">
      <div className="relative flex h-[780px] max-h-[96vh] w-[390px] max-w-full flex-col overflow-hidden rounded-[2rem] border-8 border-slate-900 bg-white shadow-2xl">
        {tela === 1 && <TelaLogin onEntrar={() => setTela(2)} />}
        {tela === 2 && (
          <TelaLista
            chamados={chamados}
            onNovo={() => setTela(3)}
            onSair={() => setTela(1)}
            onAlternar={(id) => setChamados((l) => l.map((c) => (c.id === id ? { ...c, resolvido: !c.resolvido } : c)))}
            onExcluir={(id) => setChamados((l) => l.filter((c) => c.id !== id))}
          />
        )}
        {tela === 3 && (
          <TelaNovo
            onVoltar={() => setTela(2)}
            onSalvar={(novo) => {
              setChamados((l) => [novo, ...l])
              setTela(2)
            }}
          />
        )}
      </div>
    </div>
  )
}
