import React, { useMemo, useState } from "react";
import {
  BarChart3,
  Bell,
  ChevronRight,
  CircleDollarSign,
  CreditCard,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Repeat,
  Search,
  ShieldCheck,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  PiggyBank,
  TrendingUp,
  X,
} from "lucide-react";

const money = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

type ModalType = "account" | "transaction" | "category" | "transfer" | null;

const mockUser = {
  name: "Ricardo",
  email: "ricardo@email.com",
};

const mockAccounts = [
  { id: 1, name: "Conta principal", type: "Corrente", balance: 8450.78 },
  { id: 2, name: "Carteira digital", type: "Digital", balance: 1320.4 },
  { id: 3, name: "Reserva", type: "Poupança", balance: 20850.0 },
];

const mockTransactions = [
  { id: 1, title: "Salário", type: "income", category: "Renda", amount: 6200, date: "2026-03-05", account: "Conta principal" },
  { id: 2, title: "Aluguel", type: "expense", category: "Moradia", amount: 1450, date: "2026-03-07", account: "Conta principal" },
  { id: 3, title: "Mercado", type: "expense", category: "Alimentação", amount: 389.9, date: "2026-03-08", account: "Carteira digital" },
  { id: 4, title: "Freelance", type: "income", category: "Renda extra", amount: 1800, date: "2026-03-10", account: "Conta principal" },
  { id: 5, title: "Transferência reserva", type: "transfer", category: "Transferência", amount: 1200, date: "2026-03-12", account: "Reserva" },
];

const mockCategories = ["Renda", "Moradia", "Alimentação", "Transporte", "Lazer", "Investimento", "Saúde"];

function StatCard({ icon: Icon, label, value, hint, accent = "from-slate-900 to-slate-700" }: { icon: React.ElementType; label: string; value: string; hint: string; accent?: string; }) {
  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <h3 className="mt-2 text-2xl font-semibold text-slate-900">{value}</h3>
          <p className="mt-2 text-sm text-slate-500">{hint}</p>
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${accent} text-white shadow-lg`}>
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
        {subtitle ? <p className="mt-1 text-sm text-slate-500">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}

function Badge({ children, tone = "slate" }: { children: React.ReactNode; tone?: "slate" | "green" | "red" | "blue" | "amber" }) {
  const tones = {
    slate: "bg-slate-100 text-slate-700 ring-slate-200",
    green: "bg-emerald-100 text-emerald-700 ring-emerald-200",
    red: "bg-rose-100 text-rose-700 ring-rose-200",
    blue: "bg-sky-100 text-sky-700 ring-sky-200",
    amber: "bg-amber-100 text-amber-700 ring-amber-200",
  };
  return <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ring-1 ${tones[tone]}`}>{children}</span>;
}

function Modal({
  open,
  title,
  description,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  description: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-[2rem] bg-white p-6 shadow-2xl shadow-black/30">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h3 className="text-2xl font-semibold text-slate-900">{title}</h3>
            <p className="mt-1 text-sm text-slate-500">{description}</p>
          </div>
          <button onClick={onClose} className="rounded-2xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-50">
            <X size={18} />
          </button>
        </div>
        <div className="pt-5">{children}</div>
      </div>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loggedIn, setLoggedIn] = useState(true);
  const [txType, setTxType] = useState("all");
  const [search, setSearch] = useState("");
  const [activeModal, setActiveModal] = useState<ModalType>(null);

  const incomes = mockTransactions.filter((t) => t.type === "income").reduce((acc, t) => acc + t.amount, 0);
  const expenses = mockTransactions.filter((t) => t.type === "expense").reduce((acc, t) => acc + t.amount, 0);
  const balance = mockAccounts.reduce((acc, a) => acc + a.balance, 0);
  const goalProgress = Math.min((expenses / 2500) * 100, 100);

  const filteredTransactions = useMemo(() => {
    return mockTransactions.filter((t) => {
      const matchesType = txType === "all" ? true : t.type === txType;
      const matchesSearch = [t.title, t.category, t.account, t.date].some((field) => field.toLowerCase().includes(search.toLowerCase()));
      return matchesType && matchesSearch;
    });
  }, [search, txType]);

  const menu = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "accounts", label: "Contas", icon: Wallet },
    { id: "transactions", label: "Transações", icon: CreditCard },
    { id: "categories", label: "Categorias", icon: FolderKanban },
    { id: "transfer", label: "Transferência", icon: Repeat },
    { id: "reports", label: "Relatórios", icon: BarChart3 },
    { id: "security", label: "Segurança", icon: ShieldCheck },
  ];

  if (!loggedIn) {
    return (
      <div className="min-h-screen bg-slate-950 px-4 py-10 text-slate-100">
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-2">
          <div className="rounded-[2rem] bg-white/5 p-8 ring-1 ring-white/10 backdrop-blur">
            <div className="flex items-center gap-3 text-white">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-900">
                <CircleDollarSign size={24} />
              </div>
              <div>
                <h1 className="text-2xl font-semibold">Finance App</h1>
                <p className="text-sm text-slate-300">Controle financeiro pessoal e empresarial</p>
              </div>
            </div>

            <div className="mt-10 space-y-4">
              <div className="rounded-2xl bg-white/8 p-4 ring-1 ring-white/10">
                <p className="text-sm text-slate-300">Login com JWT</p>
                <p className="mt-1 text-lg font-medium">Autenticação, proteção de rotas e dados por usuário</p>
              </div>
              <div className="rounded-2xl bg-white/8 p-4 ring-1 ring-white/10">
                <p className="text-sm text-slate-300">Rotas principais</p>
                <p className="mt-1 text-lg font-medium">Contas, transações, categorias, transferências e relatórios</p>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] bg-white p-8 text-slate-900 shadow-2xl shadow-black/20">
            <h2 className="text-3xl font-semibold">Entrar</h2>
            <p className="mt-2 text-sm text-slate-500">Tela pronta para conectar no endpoint /auth/login.</p>

            <div className="mt-8 space-y-4">
              <input className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none ring-0 focus:border-slate-400" placeholder="E-mail" defaultValue={mockUser.email} />
              <input className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none ring-0 focus:border-slate-400" placeholder="Senha" type="password" defaultValue="123456" />
              <button onClick={() => setLoggedIn(true)} className="w-full rounded-2xl bg-slate-900 px-4 py-3 font-medium text-white transition hover:bg-slate-800">
                Entrar no sistema
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen">
        <aside className={`${sidebarOpen ? "w-72" : "w-20"} hidden border-r border-slate-200 bg-white transition-all duration-300 lg:flex lg:flex-col`}>
          <div className="flex h-20 items-center gap-3 border-b border-slate-200 px-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-white">
              <CircleDollarSign size={22} />
            </div>
            {sidebarOpen && (
              <div>
                <h1 className="text-lg font-semibold">Finance App</h1>
                <p className="text-xs text-slate-500">Gestão financeira</p>
              </div>
            )}
          </div>

          <nav className="flex-1 space-y-1 p-3">
            {menu.map((item) => {
              const active = screen === item.id;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setScreen(item.id)}
                  className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition ${active ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"}`}
                >
                  <Icon size={18} />
                  {sidebarOpen && <span className="font-medium">{item.label}</span>}
                </button>
              );
            })}
          </nav>

          <div className="border-t border-slate-200 p-4">
            <button onClick={() => setLoggedIn(false)} className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-slate-600 hover:bg-slate-100">
              <LogOut size={18} />
              {sidebarOpen && <span>Sair</span>}
            </button>
          </div>
        </aside>

        <main className="flex-1">
          <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
            <div className="flex h-20 items-center justify-between gap-4 px-4 lg:px-8">
              <div className="flex items-center gap-3">
                <button onClick={() => setSidebarOpen((v) => !v)} className="rounded-2xl border border-slate-200 p-2 hover:bg-slate-50">
                  <Menu size={18} />
                </button>
                <div>
                  <h2 className="text-lg font-semibold capitalize">{screen}</h2>
                  <p className="text-sm text-slate-500">Bem-vindo, {mockUser.name}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 md:flex">
                  <Search size={16} className="text-slate-400" />
                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar..." className="w-56 bg-transparent text-sm outline-none" />
                </div>
                <button className="rounded-2xl border border-slate-200 p-2 hover:bg-slate-50">
                  <Bell size={18} />
                </button>
                <div className="flex items-center gap-3 rounded-2xl border border-slate-200 px-3 py-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">R</div>
                  <div className="hidden sm:block">
                    <p className="text-sm font-medium leading-none">{mockUser.name}</p>
                    <p className="text-xs text-slate-500">Plano Free</p>
                  </div>
                </div>
              </div>
            </div>
          </header>

          <div className="p-4 lg:p-8">
            {screen === "dashboard" && (
              <div className="space-y-8">
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                  <StatCard icon={Wallet} label="Saldo total" value={money.format(balance)} hint="Soma de todas as contas" accent="from-slate-900 to-slate-700" />
                  <StatCard icon={ArrowUpRight} label="Receitas do mês" value={money.format(incomes)} hint="Entradas registradas" accent="from-emerald-600 to-emerald-500" />
                  <StatCard icon={ArrowDownRight} label="Despesas do mês" value={money.format(expenses)} hint="Saídas registradas" accent="from-rose-600 to-rose-500" />
                  <StatCard icon={PiggyBank} label="Meta mensal" value={`${Math.round(goalProgress)}%`} hint="Gasto máximo de R$ 2.500" accent="from-amber-600 to-amber-500" />
                </div>

                <div className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
                  <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                    <SectionTitle title="Visão geral" subtitle="Resumo visual da performance financeira" action={<Badge tone="green">Atualizado agora</Badge>} />
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="rounded-2xl bg-slate-50 p-4">
                        <p className="text-sm text-slate-500">Saldo mensal</p>
                        <p className="mt-2 text-3xl font-semibold">{money.format(incomes - expenses)}</p>
                        <p className="mt-2 text-sm text-slate-500">Receitas menos despesas.</p>
                      </div>
                      <div className="rounded-2xl bg-slate-50 p-4">
                        <p className="text-sm text-slate-500">Maior gasto do mês</p>
                        <p className="mt-2 text-3xl font-semibold">{money.format(1450)}</p>
                        <p className="mt-2 text-sm text-slate-500">Categoria: Moradia.</p>
                      </div>
                    </div>
                    <div className="mt-6 rounded-2xl border border-dashed border-slate-200 p-8 text-center text-slate-500">
                      Área ideal para gráfico de barras/linha com Recharts.
                    </div>
                  </div>

                  <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                    <SectionTitle title="Ações rápidas" subtitle="Principais fluxos do sistema" />
                    <div className="space-y-3">
                      {[
                        { label: "Nova conta", icon: Wallet, modal: "account" as const },
                        { label: "Nova transação", icon: Plus, modal: "transaction" as const },
                        { label: "Nova categoria", icon: FolderKanban, modal: "category" as const },
                        { label: "Transferir entre contas", icon: Repeat, modal: "transfer" as const },
                      ].map((item) => {
                        const Icon = item.icon;
                        return (
                          <button key={item.label} onClick={() => setActiveModal(item.modal)} className="flex w-full items-center justify-between rounded-2xl border border-slate-200 px-4 py-3 text-left hover:bg-slate-50">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100">
                                <Icon size={18} />
                              </div>
                              <span className="font-medium">{item.label}</span>
                            </div>
                            <ChevronRight size={18} className="text-slate-400" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {screen === "accounts" && (
              <div className="space-y-6">
                <SectionTitle
                  title="Contas"
                  subtitle="Cada conta pertence a um usuário e pode receber transações e transferências."
                  action={<button onClick={() => setActiveModal("account")} className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">+ Nova conta</button>}
                />
                <div className="grid gap-4 lg:grid-cols-3">
                  {mockAccounts.map((account) => (
                    <div key={account.id} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-sm text-slate-500">{account.type}</p>
                          <h3 className="mt-1 text-xl font-semibold">{account.name}</h3>
                        </div>
                        <Badge tone="blue">Ativa</Badge>
                      </div>
                      <p className="mt-6 text-sm text-slate-500">Saldo atual</p>
                      <p className="mt-1 text-3xl font-semibold">{money.format(account.balance)}</p>
                      <button className="mt-5 flex items-center gap-2 text-sm font-medium text-slate-700">
                        Ver detalhes <ChevronRight size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {screen === "transactions" && (
              <div className="space-y-6">
                <SectionTitle
                  title="Transações"
                  subtitle="Entrada, saída, filtros por tipo e busca por período."
                  action={<button onClick={() => setActiveModal("transaction")} className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">+ Nova transação</button>}
                />

                <div className="flex flex-wrap gap-2">
                  {[
                    ["all", "Todas"],
                    ["income", "Entradas"],
                    ["expense", "Saídas"],
                    ["transfer", "Transferências"],
                  ].map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => setTxType(key)}
                      className={`rounded-full px-4 py-2 text-sm font-medium ${txType === key ? "bg-slate-900 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200">
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-left">
                      <thead className="bg-slate-50 text-sm text-slate-500">
                        <tr>
                          <th className="px-6 py-4 font-medium">Descrição</th>
                          <th className="px-6 py-4 font-medium">Categoria</th>
                          <th className="px-6 py-4 font-medium">Conta</th>
                          <th className="px-6 py-4 font-medium">Data</th>
                          <th className="px-6 py-4 font-medium">Valor</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {filteredTransactions.map((t) => {
                          const tone = t.type === "income" ? "green" : t.type === "expense" ? "red" : "amber";
                          return (
                            <tr key={t.id}>
                              <td className="px-6 py-4">
                                <div className="font-medium text-slate-900">{t.title}</div>
                                <div className="text-sm text-slate-500">{t.type}</div>
                              </td>
                              <td className="px-6 py-4 text-slate-600">{t.category}</td>
                              <td className="px-6 py-4 text-slate-600">{t.account}</td>
                              <td className="px-6 py-4 text-slate-600">{t.date}</td>
                              <td className="px-6 py-4">
                                <Badge tone={tone}>{money.format(t.amount)}</Badge>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {screen === "categories" && (
              <div className="space-y-6">
                <SectionTitle
                  title="Categorias"
                  subtitle="Relacionadas às transações para relatórios e análise por grupo."
                  action={<button onClick={() => setActiveModal("category")} className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">+ Nova categoria</button>}
                />
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {mockCategories.map((cat) => (
                    <div key={cat} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-lg font-semibold">{cat}</p>
                          <p className="text-sm text-slate-500">Usada em lançamentos e relatórios</p>
                        </div>
                        <FolderKanban className="text-slate-400" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {screen === "transfer" && (
              <div className="grid gap-6 xl:grid-cols-[1fr_0.8fr]">
                <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                  <SectionTitle title="Transferência entre contas" subtitle="Fluxo com atomicidade no backend e duas transações automáticas." />
                  <div className="grid gap-4 md:grid-cols-2">
                    <input className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-slate-400" placeholder="Conta de origem" />
                    <input className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-slate-400" placeholder="Conta de destino" />
                    <input className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-slate-400 md:col-span-2" placeholder="Valor" />
                    <button onClick={() => setActiveModal("transfer")} className="rounded-2xl bg-slate-900 px-4 py-3 font-medium text-white hover:bg-slate-800 md:col-span-2">
                      Abrir modal de transferência
                    </button>
                  </div>
                </div>

                <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                  <SectionTitle title="Regras aplicadas" subtitle="O front já está preparado para validar no fluxo." />
                  <div className="space-y-3 text-sm text-slate-600">
                    <div className="rounded-2xl bg-slate-50 p-4">Bloquear saldo negativo</div>
                    <div className="rounded-2xl bg-slate-50 p-4">Validar dono da conta</div>
                    <div className="rounded-2xl bg-slate-50 p-4">Não permitir valor negativo</div>
                    <div className="rounded-2xl bg-slate-50 p-4">Gerar 2 transações automaticamente</div>
                  </div>
                </div>
              </div>
            )}

            {screen === "reports" && (
              <div className="space-y-6">
                <SectionTitle title="Relatórios" subtitle="Área para comparar mês atual x anterior, saldo mensal e gastos por categoria." />
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                  <StatCard icon={TrendingUp} label="Crescimento" value="+12,4%" hint="Gastos vs mês anterior" accent="from-sky-600 to-sky-500" />
                  <StatCard icon={ArrowUpRight} label="Maior receita" value={money.format(6200)} hint="Salário" accent="from-emerald-600 to-emerald-500" />
                  <StatCard icon={ArrowDownRight} label="Maior despesa" value={money.format(1450)} hint="Moradia" accent="from-rose-600 to-rose-500" />
                  <StatCard icon={BarChart3} label="Categorias ativas" value="7" hint="Usadas em lançamentos" accent="from-amber-600 to-amber-500" />
                </div>
                <div className="grid gap-6 xl:grid-cols-2">
                  <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                    <h3 className="text-lg font-semibold">Gastos por categoria</h3>
                    <div className="mt-6 space-y-4">
                      {[
                        ["Moradia", 1450],
                        ["Alimentação", 389.9],
                        ["Transporte", 220],
                        ["Lazer", 180],
                      ].map(([label, value]) => (
                        <div key={String(label)}>
                          <div className="mb-2 flex items-center justify-between text-sm">
                            <span className="font-medium text-slate-700">{label}</span>
                            <span className="text-slate-500">{money.format(Number(value))}</span>
                          </div>
                          <div className="h-3 rounded-full bg-slate-100">
                            <div className="h-3 rounded-full bg-slate-900" style={{ width: `${Math.min((Number(value) / 1500) * 100, 100)}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                    <h3 className="text-lg font-semibold">Resumo mensal</h3>
                    <div className="mt-6 space-y-3 text-sm text-slate-600">
                      <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3"><span>Receitas</span><strong>{money.format(incomes)}</strong></div>
                      <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3"><span>Despesas</span><strong>{money.format(expenses)}</strong></div>
                      <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3"><span>Saldo</span><strong>{money.format(incomes - expenses)}</strong></div>
                      <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3"><span>Meta</span><strong>R$ 2.500</strong></div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {screen === "security" && (
              <div className="space-y-6">
                <SectionTitle title="Segurança e controle de acesso" subtitle="Proteção por usuário, rotas privadas e base para auditoria." />
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {[
                    ["JWT", "Token de autenticação no front e backend"],
                    ["Rotas protegidas", "Acesso apenas para usuário logado"],
                    ["Conta por usuário", "Cada conta pertence ao dono autenticado"],
                    ["DTOs", "Evitar expor entidade diretamente"],
                    ["Erros padronizados", "Resposta amigável para validações"],
                    ["Auditoria", "Registro de operações importantes"],
                  ].map(([title, desc]) => (
                    <div key={String(title)} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100"><ShieldCheck size={18} /></div>
                        <div>
                          <h3 className="font-semibold">{title}</h3>
                          <p className="text-sm text-slate-500">{desc}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      <Modal open={activeModal === "account"} title="Nova conta" description="Crie uma conta vinculada ao usuário logado." onClose={() => setActiveModal(null)}>
        <div className="grid gap-4 md:grid-cols-2">
          <input className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-slate-400 md:col-span-2" placeholder="Nome da conta" />
          <select className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-slate-400">
            <option>Corrente</option>
            <option>Poupança</option>
            <option>Digital</option>
            <option>Investimento</option>
          </select>
          <input className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-slate-400" placeholder="Saldo inicial" />
          <input className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-slate-400 md:col-span-2" placeholder="Descrição opcional" />
          <button onClick={() => setActiveModal(null)} className="rounded-2xl bg-slate-900 px-4 py-3 font-medium text-white hover:bg-slate-800 md:col-span-2">
            Salvar conta
          </button>
        </div>
      </Modal>

      <Modal open={activeModal === "transaction"} title="Nova transação" description="Lançamento de entrada, saída ou operação futura do sistema." onClose={() => setActiveModal(null)}>
        <div className="grid gap-4 md:grid-cols-2">
          <input className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-slate-400 md:col-span-2" placeholder="Descrição" />
          <select className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-slate-400">
            <option>income</option>
            <option>expense</option>
          </select>
          <input className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-slate-400" placeholder="Valor" />
          <select className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-slate-400">
            <option>Conta principal</option>
            <option>Carteira digital</option>
            <option>Reserva</option>
          </select>
          <select className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-slate-400">
            <option>Categoria</option>
            <option>Renda</option>
            <option>Moradia</option>
            <option>Alimentação</option>
          </select>
          <input type="date" className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-slate-400" />
          <button onClick={() => setActiveModal(null)} className="rounded-2xl bg-slate-900 px-4 py-3 font-medium text-white hover:bg-slate-800 md:col-span-2">
            Salvar transação
          </button>
        </div>
      </Modal>

      <Modal open={activeModal === "category"} title="Nova categoria" description="Organize os lançamentos e os relatórios do sistema." onClose={() => setActiveModal(null)}>
        <div className="grid gap-4">
          <input className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-slate-400" placeholder="Nome da categoria" />
          <input className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-slate-400" placeholder="Cor / ícone opcional" />
          <button onClick={() => setActiveModal(null)} className="rounded-2xl bg-slate-900 px-4 py-3 font-medium text-white hover:bg-slate-800">
            Salvar categoria
          </button>
        </div>
      </Modal>

      <Modal open={activeModal === "transfer"} title="Transferência entre contas" description="Cria duas transações automaticamente no backend com atomicidade." onClose={() => setActiveModal(null)}>
        <div className="grid gap-4 md:grid-cols-2">
          <select className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-slate-400">
            <option>Conta de origem</option>
            <option>Conta principal</option>
            <option>Carteira digital</option>
            <option>Reserva</option>
          </select>
          <select className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-slate-400">
            <option>Conta de destino</option>
            <option>Conta principal</option>
            <option>Carteira digital</option>
            <option>Reserva</option>
          </select>
          <input className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-slate-400" placeholder="Valor" />
          <input type="date" className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-slate-400" />
          <button onClick={() => setActiveModal(null)} className="rounded-2xl bg-slate-900 px-4 py-3 font-medium text-white hover:bg-slate-800 md:col-span-2">
            Confirmar transferência
          </button>
        </div>
      </Modal>
    </div>
  );
}
