export default class Lembrete {
  #id;
  #descricao;
  #dataHora;
  #tipo;
  #status;
  #referenciaId;
  #alertaEnviado;

  constructor({ id, descricao, dataHora, tipo = "geral", status = "Pendente", referenciaId = null, alertaEnviado = false } = {}) {
    if (!descricao?.trim() || !dataHora) throw new Error("Informe a descrição e a data do lembrete.");
    this.#id = id || crypto.randomUUID();
    this.#descricao = descricao.trim();
    this.#dataHora = dataHora;
    this.#tipo = tipo;
    this.#status = status;
    this.#referenciaId = referenciaId;
    this.#alertaEnviado = Boolean(alertaEnviado);
  }

  get id() { return this.#id; }
  get descricao() { return this.#descricao; }
  get dataHora() { return this.#dataHora; }
  get tipo() { return this.#tipo; }
  get status() { return this.#status; }
  get referenciaId() { return this.#referenciaId; }
  get alertaEnviado() { return this.#alertaEnviado; }

  enviarLembrete() { return this.#status === "Pendente"; }

  confirmar() {
    this.#status = "Confirmado";
  }

  verificarAtraso(agora = new Date()) {
    if (this.#status !== "Pendente") return false;
    const dataLembrete = new Date(this.#dataHora);
    if (Number.isNaN(dataLembrete.getTime()) || dataLembrete > agora) return false;
    this.#status = "Atrasado";
    return true;
  }

  marcarAlertaEnviado() { this.#alertaEnviado = true; }

  toJSON() {
    return { id: this.#id, descricao: this.#descricao, dataHora: this.#dataHora, tipo: this.#tipo, status: this.#status, referenciaId: this.#referenciaId, alertaEnviado: this.#alertaEnviado };
  }
}
