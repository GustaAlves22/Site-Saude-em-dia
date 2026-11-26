import Usuario from "./Usuario.js";
import Idoso from "./Idoso.js";
import Cuidador from "./Cuidador.js";
import Medicamento from "./Medicamento.js";
import Consulta from "./Consulta.js";
import Vacina from "./Vacina.js";
import Lembrete from "./Lembrete.js";
import Notificacao from "./Notificacao.js";

const STORAGE_KEY = "saudeEmDiaPOO_v1";
const THEME_KEY = "saudeEmDiaTheme";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

function dataHoraLocalComDeslocamento(horas) {
  const data = new Date(Date.now() + horas * 60 * 60 * 1000);
  const pad = (valor) => String(valor).padStart(2, "0");
  return `${data.getFullYear()}-${pad(data.getMonth() + 1)}-${pad(data.getDate())}T${pad(data.getHours())}:${pad(data.getMinutes())}`;
}

function dataLocalComDeslocamento(dias) {
  const data = new Date();
  data.setDate(data.getDate() + dias);
  const pad = (valor) => String(valor).padStart(2, "0");
  return `${data.getFullYear()}-${pad(data.getMonth() + 1)}-${pad(data.getDate())}`;
}

function escaparHTML(valor = "") {
  return String(valor).replace(/[&<>"']/g, (caractere) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[caractere]);
}

function formatarData(valor, incluirHora = false) {
  if (!valor) return "Não informado";
  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return escaparHTML(valor);
  return new Intl.DateTimeFormat("pt-BR", incluirHora
    ? { dateStyle: "short", timeStyle: "short" }
    : { dateStyle: "short" }).format(data);
}

function formatarDataPorExtenso() {
  return new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());
}

function criarDadosIniciais() {
  const medicamento = new Medicamento({
    nome: "Medicamento de exemplo A", dosagem: "Conforme prescrição", horario: "08:00",
    observacoes: "Registro fictício para demonstração do protótipo."
  });
  const consulta = new Consulta({
    especialidade: "Clínica geral", profissional: "Profissional de exemplo",
    dataHora: dataHoraLocalComDeslocamento(42), local: "Unidade de saúde de exemplo", status: "Agendada"
  });
  const vacina = new Vacina({
    nome: "Vacina de exemplo", dose: "Registro demonstrativo", dataAplicacao: dataLocalComDeslocamento(-40),
    proximaDose: "Consultar orientação da unidade de saúde"
  });

  const lembretes = [
    new Lembrete({
      descricao: `Lembrete de demonstração: ${medicamento.nome}`,
      dataHora: dataHoraLocalComDeslocamento(2), tipo: "medicamento", referenciaId: medicamento.id
    }),
    new Lembrete({
      descricao: `Preparar-se para consulta: ${consulta.especialidade}`,
      dataHora: dataHoraLocalComDeslocamento(40), tipo: "consulta", referenciaId: consulta.id
    })
  ];

  const idoso = new Idoso({
    nome: "Helena Oliveira", email: "helena@exemplo.com", dataNascimento: "1948-06-14",
    medicamentos: [medicamento], consultas: [consulta], vacinas: [vacina], lembretes
  });
  const cuidador = new Cuidador({
    nome: "Marcos Oliveira", email: "marcos@exemplo.com", telefone: "(27) 99999-0000"
  });
  cuidador.acompanharIdoso(idoso);

  return { idoso, cuidador, notificacoes: [] };
}

function carregarEstado() {
  try {
    const salvo = localStorage.getItem(STORAGE_KEY);
    if (!salvo) return criarDadosIniciais();
    const dados = JSON.parse(salvo);
    const idoso = new Idoso(dados.idoso);
    const cuidador = new Cuidador({ ...dados.cuidador, idosos: [] });
    cuidador.acompanharIdoso(idoso);
    const notificacoes = (dados.notificacoes || []).map(item => new Notificacao(item));
    return { idoso, cuidador, notificacoes };
  } catch (erro) {
    console.error("Não foi possível recuperar os dados salvos:", erro);
    return criarDadosIniciais();
  }
}

let estado = carregarEstado();
let perfilAtual = localStorage.getItem(`${STORAGE_KEY}_perfil`) || "idoso";
let tipoModalAtual = null;
let toastTimer = null;

function salvarEstado() {
  const dados = {
    idoso: estado.idoso.toJSON(),
    cuidador: estado.cuidador.toJSON(),
    notificacoes: estado.notificacoes.map(item => item.toJSON())
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(dados));
}

function usuarioAtual() {
  return perfilAtual === "cuidador" ? estado.cuidador : estado.idoso;
}

function mostrarToast(mensagem) {
  const toast = $("#toast");
  toast.textContent = mensagem;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 3000);
}

function processarLembretesAtrasados() {
  let houveAlteracao = false;
  estado.idoso.lembretes.forEach((lembrete) => {
    if (lembrete.verificarAtraso()) {
      const notificacao = new Notificacao({
        mensagem: `O lembrete “${lembrete.descricao}” passou do horário e ainda não foi confirmado. Verifique com o idoso.`,
        destinatarioId: estado.cuidador.id,
        lembreteId: lembrete.id
      });
      estado.notificacoes.push(notificacao);
      lembrete.marcarAlertaEnviado();
      houveAlteracao = true;
    }
  });
  if (houveAlteracao) salvarEstado();
}

function statusHTML(status) {
  const classe = status === "Confirmado" ? "done" : status === "Atrasado" ? "late" : "pending";
  return `<span class="status ${classe}">${escaparHTML(status)}</span>`;
}

function iconeLembrete(tipo) {
  return ({ medicamento: "✚", consulta: "▦", vacina: "♡" })[tipo] || "◷";
}

function renderizarItemLembrete(lembrete, mostrarAcao = true) {
  const acao = mostrarAcao && lembrete.status !== "Confirmado"
    ? `<button class="button button-primary button-small" data-action="confirm-reminder" data-id="${escaparHTML(lembrete.id)}">Confirmar</button>` : "";
  return `
    <div class="reminder-row">
      <span class="reminder-symbol">${iconeLembrete(lembrete.tipo)}</span>
      <div class="reminder-info"><strong>${escaparHTML(lembrete.descricao)}</strong><small>${formatarData(lembrete.dataHora, true)}</small></div>
      <div class="reminder-side">${statusHTML(lembrete.status)}${acao}</div>
    </div>`;
}

function renderizarEstadoVazio(icone, titulo, texto, tipo) {
  const label = tipo === "medicamento" ? "Cadastrar medicamento" : tipo === "consulta" ? "Agendar consulta" : tipo === "vacina" ? "Registrar vacina" : "";
  const botao = tipo ? `<button class="button button-primary" data-open-modal="${tipo}">${label}</button>` : "";
  return `<div class="empty-state"><span>${icone}</span><h3>${titulo}</h3><p>${texto}</p>${botao}</div>`;
}

function renderizarDashboard() {
  const idoso = estado.idoso;
  const pendentes = idoso.lembretes.filter(item => item.status === "Pendente" || item.status === "Atrasado").sort((a, b) => new Date(a.dataHora) - new Date(b.dataHora));
  const consultasFuturas = idoso.consultas.filter(item => new Date(item.dataHora) >= new Date() && item.status !== "Cancelada");
  const naoLidas = estado.notificacoes.filter(item => item.destinatarioId === usuarioAtual().id && !item.lida).length;
  const saudacao = perfilAtual === "cuidador" ? `Olá, ${estado.cuidador.nome.split(" ")[0]}!` : `Olá, ${idoso.nome.split(" ")[0]}!`;
  const textoPerfil = perfilAtual === "cuidador"
    ? `Você está acompanhando os registros de ${escaparHTML(idoso.nome)}. Confira os lembretes e os alertas de acompanhamento.`
    : "Aqui você encontra seus medicamentos, consultas, vacinas e lembretes organizados em um só lugar.";

  $("#dashboardContent").innerHTML = `
    <section class="welcome-banner">
      <div class="welcome-copy">
        <span class="welcome-tag">✦ ORGANIZAÇÃO E CUIDADO</span>
        <h2>${saudacao} Vamos manter os cuidados em dia.</h2>
        <p>${textoPerfil}</p>
        <div class="welcome-actions">
          <button class="button button-light" data-open-modal="medicamento">＋ Novo medicamento</button>
          <button class="button button-outline-light" data-open-modal="consulta">Agendar consulta</button>
        </div>
      </div>
      <div class="welcome-art" aria-hidden="true">💚</div>
    </section>

    <div class="section-heading"><div><span class="section-kicker">RESUMO DOS CUIDADOS</span><h2>Informações de ${escaparHTML(idoso.nome)}</h2></div><p>Resumo dos registros cadastrados no protótipo.</p></div>
    <div class="stats-grid">
      <article class="stat-card"><div class="stat-top"><span>Medicamentos</span><span class="stat-icon">✚</span></div><strong class="stat-value">${idoso.medicamentos.length}</strong><small class="stat-caption">Registros cadastrados</small></article>
      <article class="stat-card"><div class="stat-top"><span>Consultas futuras</span><span class="stat-icon">▦</span></div><strong class="stat-value">${consultasFuturas.length}</strong><small class="stat-caption">Agendamentos a acompanhar</small></article>
      <article class="stat-card"><div class="stat-top"><span>Lembretes pendentes</span><span class="stat-icon">◷</span></div><strong class="stat-value">${pendentes.length}</strong><small class="stat-caption">Aguardando confirmação</small></article>
      <article class="stat-card"><div class="stat-top"><span>Notificações não lidas</span><span class="stat-icon">♧</span></div><strong class="stat-value">${naoLidas}</strong><small class="stat-caption">Para o perfil atual</small></article>
    </div>

    <div class="dashboard-grid">
      <section class="panel">
        <div class="panel-heading"><div><h3>Próximos lembretes</h3><p>Atividades que precisam de atenção</p></div><button class="inline-link" data-navigate="lembretes">Ver todos →</button></div>
        <div class="reminder-list">${pendentes.length ? pendentes.slice(0, 4).map(item => renderizarItemLembrete(item)).join("") : `<p class="muted-copy">Não há lembretes pendentes no momento.</p>`}</div>
      </section>
      <section class="panel caregiver-card">
        <div class="panel-heading"><div><h3>Rede de cuidado</h3><p>Perfil vinculado ao acompanhamento</p></div><span class="stat-icon">♧</span></div>
        <div class="caregiver-person"><span class="person-avatar">${escaparHTML(estado.cuidador.nome.charAt(0).toUpperCase())}</span><div><strong>${escaparHTML(estado.cuidador.nome)}</strong><small>Cuidador responsável · ${escaparHTML(estado.cuidador.telefone || "Telefone não informado")}</small></div></div>
        <p>O cuidador recebe uma notificação dentro do sistema quando um lembrete passa do horário sem confirmação.</p>
        <button class="button button-primary button-small" data-navigate="notificacoes">Ver notificações (${estado.notificacoes.filter(item => item.destinatarioId === estado.cuidador.id && !item.lida).length})</button>
      </section>
    </div>

    <div class="section-heading"><div><span class="section-kicker">ACESSO RÁPIDO</span><h2>O que você deseja fazer?</h2></div></div>
    <div class="quick-actions">
      <button class="quick-action" data-open-modal="medicamento"><span>✚</span><strong>Cadastrar medicamento</strong><small>Adicionar um horário de cuidado</small></button>
      <button class="quick-action" data-open-modal="consulta"><span>▦</span><strong>Agendar consulta</strong><small>Registrar uma próxima consulta</small></button>
      <button class="quick-action" data-open-modal="vacina"><span>♡</span><strong>Registrar vacina</strong><small>Atualizar o histórico de vacinação</small></button>
    </div>
    <div class="info-banner"><span>ℹ️</span><p><strong>Sobre os lembretes:</strong> este protótipo gera alertas dentro do próprio site enquanto ele está aberto. Não envia SMS, e-mail ou notificações do celular.</p></div>
  `;
}

function renderizarMedicamentos() {
  const lista = estado.idoso.medicamentos;
  $("#medicamentosContent").innerHTML = `
    <div class="page-intro"><div><span class="section-kicker">ROTINA DE CUIDADOS</span><h2>Medicamentos</h2><p>Organize os medicamentos e os horários informados pelo usuário ou cuidador, seguindo sempre a orientação profissional recebida.</p></div><button class="button button-primary" data-open-modal="medicamento">＋ Cadastrar medicamento</button></div>
    ${lista.length ? `<div class="record-grid">${lista.map(item => `
      <article class="record-card"><div class="record-card-top"><div class="record-title"><span class="record-icon">✚</span><div><h3>${escaparHTML(item.nome)}</h3><p>${escaparHTML(item.dosagem)}</p></div></div><span class="status done">Cadastrado</span></div>
      <div class="record-details"><div><span class="detail-label">Horário informado</span><span class="detail-value">${escaparHTML(item.horario)}</span></div><div><span class="detail-label">Observações</span><span class="detail-value">${escaparHTML(item.observacoes || "Nenhuma")}</span></div></div>
      <div class="record-actions"><button class="text-danger" data-action="remove-medication" data-id="${escaparHTML(item.id)}">Remover registro</button></div></article>`).join("")}</div>` : renderizarEstadoVazio("✚", "Nenhum medicamento cadastrado", "Adicione um registro para organizar os horários de cuidado.", "medicamento")}
    <div class="info-banner"><span>⚕️</span><p>O Saúde em Dia não recomenda medicamentos nem calcula dosagens. Cadastre somente as informações de uma prescrição ou orientação já recebida.</p></div>
  `;
}

function renderizarConsultas() {
  const lista = [...estado.idoso.consultas].sort((a, b) => new Date(a.dataHora) - new Date(b.dataHora));
  $("#consultasContent").innerHTML = `
    <div class="page-intro"><div><span class="section-kicker">AGENDA DE SAÚDE</span><h2>Consultas</h2><p>Registre consultas, profissionais, locais e datas para facilitar o acompanhamento.</p></div><button class="button button-primary" data-open-modal="consulta">＋ Agendar consulta</button></div>
    ${lista.length ? `<div class="table-list">${lista.map(item => `<article class="table-row"><span class="record-icon">▦</span><div class="table-row-main"><strong>${escaparHTML(item.especialidade)}</strong><p>${escaparHTML(item.profissional)} · ${escaparHTML(item.local || "Local não informado")}</p></div><div class="table-row-meta"><div><span class="detail-label">Data e horário</span><span class="detail-value">${formatarData(item.dataHora, true)}</span></div>${statusHTML(item.status)}<button class="text-danger" data-action="remove-consultation" data-id="${escaparHTML(item.id)}">Remover</button></div></article>`).join("")}</div>` : renderizarEstadoVazio("▦", "Nenhuma consulta cadastrada", "Adicione uma consulta para organizar os próximos compromissos.", "consulta")}
  `;
}

function renderizarVacinas() {
  const lista = [...estado.idoso.vacinas].sort((a, b) => new Date(b.dataAplicacao) - new Date(a.dataAplicacao));
  $("#vacinasContent").innerHTML = `
    <div class="page-intro"><div><span class="section-kicker">HISTÓRICO DE VACINAÇÃO</span><h2>Vacinas</h2><p>Registre as doses aplicadas e, quando houver orientação, a data prevista para a próxima etapa.</p></div><button class="button button-primary" data-open-modal="vacina">＋ Registrar vacina</button></div>
    ${lista.length ? `<div class="record-grid">${lista.map(item => `<article class="record-card"><div class="record-card-top"><div class="record-title"><span class="record-icon">♡</span><div><h3>${escaparHTML(item.nome)}</h3><p>${escaparHTML(item.dose)}</p></div></div><span class="status done">Registrada</span></div><div class="record-details"><div><span class="detail-label">Data de aplicação</span><span class="detail-value">${formatarData(item.dataAplicacao)}</span></div><div><span class="detail-label">Próxima dose</span><span class="detail-value">${escaparHTML(item.verificarProximaDose())}</span></div></div><div class="record-actions"><button class="text-danger" data-action="remove-vaccine" data-id="${escaparHTML(item.id)}">Remover registro</button></div></article>`).join("")}</div>` : renderizarEstadoVazio("♡", "Nenhuma vacina registrada", "Adicione uma dose ao histórico de vacinação.", "vacina")}
    <div class="info-banner"><span>💉</span><p>Confira o calendário e as orientações oficiais com a unidade de saúde. O sistema apenas organiza datas informadas; não define quais vacinas devem ser tomadas.</p></div>
  `;
}

function renderizarLembretes() {
  const lista = [...estado.idoso.consultarAgenda()];
  $("#lembretesContent").innerHTML = `
    <div class="page-intro"><div><span class="section-kicker">ACOMPANHAMENTO</span><h2>Lembretes</h2><p>Confirme uma atividade quando ela tiver sido realizada. Lembretes não confirmados após o horário podem gerar um alerta para o cuidador.</p></div><button class="button button-ghost" data-action="simulate-alert">Simular lembrete não confirmado</button></div>
    ${lista.length ? `<div class="table-list">${lista.map(item => `<article class="table-row"><span class="record-icon">${iconeLembrete(item.tipo)}</span><div class="table-row-main"><strong>${escaparHTML(item.descricao)}</strong><p>${formatarData(item.dataHora, true)} · ${escaparHTML(item.tipo)}</p></div><div class="table-row-meta">${statusHTML(item.status)}${item.status !== "Confirmado" ? `<button class="button button-primary button-small" data-action="confirm-reminder" data-id="${escaparHTML(item.id)}">Confirmar</button>` : `<span class="status done">Concluído</span>`}</div></article>`).join("")}</div>` : renderizarEstadoVazio("◷", "Nenhum lembrete cadastrado", "Cadastre um medicamento, consulta ou próxima dose para criar lembretes.")}
    <div class="info-banner"><span>🔔</span><p><strong>Demonstração acadêmica:</strong> o botão “Simular lembrete não confirmado” cria um lembrete fictício no passado para demonstrar a geração de uma notificação ao cuidador.</p></div>
  `;
}

function renderizarNotificacoes() {
  const usuario = usuarioAtual();
  const lista = estado.notificacoes.filter(item => item.destinatarioId === usuario.id).sort((a, b) => new Date(b.dataEnvio) - new Date(a.dataEnvio));
  $("#notificacoesContent").innerHTML = `
    <div class="page-intro"><div><span class="section-kicker">CENTRAL DE AVISOS</span><h2>Notificações</h2><p>Alertas enviados ao perfil atual (${escaparHTML(usuario.getTipoUsuario())}).</p></div>${lista.some(item => !item.lida) ? `<button class="button button-ghost" data-action="mark-all-read">Marcar todas como lidas</button>` : ""}</div>
    ${lista.length ? `<div class="notification-list">${lista.map(item => `<article class="notification-card ${item.lida ? "" : "unread"}"><span class="notification-icon">${item.lida ? "✓" : "🔔"}</span><div class="notification-content"><p>${escaparHTML(item.mensagem)}</p><small>${formatarData(item.dataEnvio, true)} · ${item.lida ? "Lida" : "Não lida"}</small></div><div class="notification-actions">${!item.lida ? `<button class="button button-primary button-small" data-action="mark-notification" data-id="${escaparHTML(item.id)}">Marcar como lida</button>` : ""}</div></article>`).join("")}</div>` : renderizarEstadoVazio("♧", "Nenhuma notificação", "Quando um lembrete passar do horário sem confirmação, o cuidador receberá um aviso nesta área.")}
  `;
}

const renderizadores = {
  dashboard: renderizarDashboard,
  medicamentos: renderizarMedicamentos,
  consultas: renderizarConsultas,
  vacinas: renderizarVacinas,
  lembretes: renderizarLembretes,
  notificacoes: renderizarNotificacoes
};

const titulos = {
  dashboard: "Visão geral", medicamentos: "Medicamentos", consultas: "Consultas",
  vacinas: "Vacinação", lembretes: "Lembretes", notificacoes: "Notificações"
};

let paginaAtual = "dashboard";
function navegarPara(pagina) {
  if (!renderizadores[pagina]) return;
  paginaAtual = pagina;
  $$(".page-view").forEach(secao => secao.classList.toggle("active", secao.id === `view-${pagina}`));
  $$(".nav-item").forEach(botao => botao.classList.toggle("active", botao.dataset.view === pagina));
  $("#pageTitle").textContent = titulos[pagina];
  renderizarPaginaAtual();
  fecharMenuMobile();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderizarPaginaAtual() {
  processarLembretesAtrasados();
  renderizadores[paginaAtual]();
  atualizarCabecalho();
}

function atualizarCabecalho() {
  const usuario = usuarioAtual();
  $("#currentDate").textContent = formatarDataPorExtenso().toLocaleUpperCase("pt-BR");
  $("#roleSelect").value = perfilAtual;
  $("#userAvatar").textContent = usuario.nome.charAt(0).toUpperCase();
  const naoLidas = estado.notificacoes.filter(item => item.destinatarioId === usuario.id && !item.lida).length;
  $("#navNotificationCount").textContent = naoLidas ? String(naoLidas) : "";
}

function mostrarModal(tipo) {
  tipoModalAtual = tipo;
  const configuracoes = {
    medicamento: {
      titulo: "Cadastrar medicamento", nota: "Informe os dados conforme a prescrição ou orientação profissional.",
      campos: [
        ["nome", "Nome do medicamento", "text", true, "Ex.: Medicamento A"],
        ["dosagem", "Dosagem informada", "text", true, "Conforme prescrição"],
        ["horario", "Horário habitual", "time", true, ""],
        ["dataHora", "Próximo lembrete", "datetime-local", true, ""],
        ["observacoes", "Observações", "text", false, "Opcional"]
      ]
    },
    consulta: {
      titulo: "Agendar consulta", nota: "Use a data e as informações fornecidas pelo serviço ou profissional de saúde.",
      campos: [
        ["especialidade", "Especialidade", "text", true, "Ex.: Clínica geral"],
        ["profissional", "Profissional", "text", true, "Nome do profissional"],
        ["dataHora", "Data e horário", "datetime-local", true, ""],
        ["local", "Local", "text", false, "Unidade ou endereço"]
      ]
    },
    vacina: {
      titulo: "Registrar vacina", nota: "A próxima dose é opcional. Preencha somente se a data tiver sido informada pelo serviço de saúde.",
      campos: [
        ["nome", "Nome da vacina", "text", true, "Nome informado na caderneta"],
        ["dose", "Dose", "text", true, "Ex.: 1ª dose, reforço"],
        ["dataAplicacao", "Data de aplicação", "date", true, ""],
        ["proximaDose", "Próxima dose (opcional)", "date", false, ""]
      ]
    }
  };
  const config = configuracoes[tipo];
  if (!config) return;
  $("#modalTitle").textContent = config.titulo;
  $("#modalNote").textContent = config.nota;
  $("#modalFields").innerHTML = config.campos.map(([nome, rotulo, tipoCampo, obrigatorio, placeholder]) => `
    <div class="form-field ${nome === "observacoes" || nome === "dataHora" && tipo === "medicamento" ? "full" : ""}">
      <label for="field-${nome}">${rotulo}${obrigatorio ? " *" : ""}</label>
      <input id="field-${nome}" name="${nome}" type="${tipoCampo}" ${obrigatorio ? "required" : ""} ${placeholder && tipoCampo !== "date" && tipoCampo !== "time" && tipoCampo !== "datetime-local" ? `placeholder="${escaparHTML(placeholder)}"` : ""}>
    </div>`).join("");
  $("#itemDialog").showModal();
}

function fecharModal() {
  $("#itemDialog").close();
  $("#itemForm").reset();
  tipoModalAtual = null;
}

function adicionarRegistroAoIdoso(tipo, registro) {
  if (perfilAtual === "cuidador") {
    estado.cuidador.cadastrarDadosSaude(estado.idoso, tipo, registro);
  } else {
    const metodos = { medicamento: "adicionarMedicamento", consulta: "adicionarConsulta", vacina: "adicionarVacina" };
    estado.idoso[metodos[tipo]](registro);
  }
}

function salvarFormulario(evento) {
  evento.preventDefault();
  const dados = Object.fromEntries(new FormData(evento.currentTarget).entries());
  try {
    if (tipoModalAtual === "medicamento") {
      const registro = new Medicamento(dados);
      adicionarRegistroAoIdoso("medicamento", registro);
      estado.idoso.adicionarLembrete(new Lembrete({
        descricao: `Horário de cuidado: ${registro.nome}`,
        dataHora: dados.dataHora, tipo: "medicamento", referenciaId: registro.id
      }));
      mostrarToast("Medicamento e lembrete cadastrados.");
    } else if (tipoModalAtual === "consulta") {
      const registro = new Consulta(dados);
      adicionarRegistroAoIdoso("consulta", registro);
      const dataDoLembrete = new Date(new Date(registro.dataHora).getTime() - 60 * 60 * 1000);
      const dataMinima = new Date(Date.now() + 60 * 1000);
      estado.idoso.adicionarLembrete(new Lembrete({
        descricao: `Lembrete de consulta: ${registro.especialidade}`,
        dataHora: dataDoLembrete > dataMinima ? dataHoraInput(dataDoLembrete) : dataHoraInput(dataMinima),
        tipo: "consulta", referenciaId: registro.id
      }));
      mostrarToast("Consulta e lembrete cadastrados.");
    } else if (tipoModalAtual === "vacina") {
      const registro = new Vacina(dados);
      adicionarRegistroAoIdoso("vacina", registro);
      if (dados.proximaDose) {
        estado.idoso.adicionarLembrete(new Lembrete({
          descricao: `Verificar próxima dose: ${registro.nome}`,
          dataHora: `${dados.proximaDose}T09:00`, tipo: "vacina", referenciaId: registro.id
        }));
      }
      mostrarToast("Vacina registrada no histórico.");
    }
    salvarEstado();
    fecharModal();
    renderizarPaginaAtual();
  } catch (erro) {
    mostrarToast(erro.message || "Não foi possível salvar o registro.");
  }
}

function dataHoraInput(data) {
  const pad = valor => String(valor).padStart(2, "0");
  return `${data.getFullYear()}-${pad(data.getMonth() + 1)}-${pad(data.getDate())}T${pad(data.getHours())}:${pad(data.getMinutes())}`;
}

function executarAcao(acao, id) {
  if (acao === "confirm-reminder") {
    estado.idoso.confirmarLembrete(id);
    mostrarToast("Lembrete confirmado.");
  } else if (acao === "remove-medication") {
    estado.idoso.removerMedicamento(id);
    estado.idoso.removerLembretesPorReferencia("medicamento", id);
    mostrarToast("Registro de medicamento removido.");
  } else if (acao === "remove-consultation") {
    estado.idoso.removerConsulta(id);
    estado.idoso.removerLembretesPorReferencia("consulta", id);
    mostrarToast("Consulta removida.");
  } else if (acao === "remove-vaccine") {
    estado.idoso.removerVacina(id);
    estado.idoso.removerLembretesPorReferencia("vacina", id);
    mostrarToast("Registro de vacina removido.");
  } else if (acao === "mark-notification") {
    const notificacao = estado.notificacoes.find(item => item.id === id);
    if (notificacao) notificacao.marcarComoLida();
    mostrarToast("Notificação marcada como lida.");
  } else if (acao === "mark-all-read") {
    estado.notificacoes.filter(item => item.destinatarioId === usuarioAtual().id).forEach(item => item.marcarComoLida());
    mostrarToast("Todas as notificações foram marcadas como lidas.");
  } else if (acao === "simulate-alert") {
    const lembrete = new Lembrete({
      descricao: "Demonstração: atividade de saúde sem confirmação",
      dataHora: dataHoraLocalComDeslocamento(-10), tipo: "geral"
    });
    estado.idoso.adicionarLembrete(lembrete);
    processarLembretesAtrasados();
    mostrarToast("Alerta demonstrativo enviado ao perfil do cuidador.");
  }
  salvarEstado();
  renderizarPaginaAtual();
}

function fecharMenuMobile() {
  $("#sidebar").classList.remove("open");
  $("#mobileOverlay").classList.remove("show");
}

function configurarEventos() {
  $$(".nav-item").forEach(botao => botao.addEventListener("click", () => navegarPara(botao.dataset.view)));

  document.addEventListener("click", evento => {
    const botaoModal = evento.target.closest("[data-open-modal]");
    if (botaoModal) mostrarModal(botaoModal.dataset.openModal);

    const botaoNavegacao = evento.target.closest("[data-navigate]");
    if (botaoNavegacao) navegarPara(botaoNavegacao.dataset.navigate);

    const botaoAcao = evento.target.closest("[data-action]");
    if (botaoAcao) executarAcao(botaoAcao.dataset.action, botaoAcao.dataset.id);
  });

  $("#roleSelect").addEventListener("change", evento => {
    perfilAtual = evento.target.value;
    localStorage.setItem(`${STORAGE_KEY}_perfil`, perfilAtual);
    renderizarPaginaAtual();
    mostrarToast(`Perfil alterado para ${usuarioAtual().getTipoUsuario()}.`);
  });

  $("#themeButton").addEventListener("click", () => {
    const escuro = document.documentElement.getAttribute("data-theme") === "dark";
    if (escuro) {
      document.documentElement.removeAttribute("data-theme");
      localStorage.setItem(THEME_KEY, "light");
      $("#themeButton").textContent = "☾";
    } else {
      document.documentElement.setAttribute("data-theme", "dark");
      localStorage.setItem(THEME_KEY, "dark");
      $("#themeButton").textContent = "☀";
    }
  });

  $("#mobileMenuButton").addEventListener("click", () => {
    $("#sidebar").classList.toggle("open");
    $("#mobileOverlay").classList.toggle("show");
  });
  $("#mobileOverlay").addEventListener("click", fecharMenuMobile);
  $("#itemForm").addEventListener("submit", salvarFormulario);
  $("#closeModalButton").addEventListener("click", fecharModal);
  $("#cancelModalButton").addEventListener("click", fecharModal);
  $("#itemDialog").addEventListener("click", evento => {
    if (evento.target === $("#itemDialog")) fecharModal();
  });
}

function iniciar() {
  if (localStorage.getItem(THEME_KEY) === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
    $("#themeButton").textContent = "☀";
  }
  configurarEventos();
  processarLembretesAtrasados();
  renderizarPaginaAtual();
  salvarEstado();
  // Enquanto o site estiver aberto, verifica periodicamente se algum lembrete venceu.
  window.setInterval(() => {
    processarLembretesAtrasados();
    atualizarCabecalho();
    if (paginaAtual === "lembretes" || paginaAtual === "notificacoes" || paginaAtual === "dashboard") renderizarPaginaAtual();
  }, 30000);
}

// Instanciação das classes principais e uso de polimorfismo no sistema.
console.info("Usuário atual:", usuarioAtual().getTipoUsuario());
iniciar();
