export default class Consulta {
  #id;
  #especialidade;
  #profissional;
  #dataHora;
  #local;
  #status;

  constructor({ id, especialidade, profissional, dataHora, local = "", status = "Agendada" } = {}) {
    if (!especialidade?.trim() || !profissional?.trim() || !dataHora) {
      throw new Error("Informe especialidade, profissional e data da consulta.");
    }
    this.#id = id || crypto.randomUUID();
    this.#especialidade = especialidade.trim();
    this.#profissional = profissional.trim();
    this.#dataHora = dataHora;
    this.#local = local.trim();
    this.#status = status;
  }

  get id() { return this.#id; }
  get especialidade() { return this.#especialidade; }
  get profissional() { return this.#profissional; }
  get dataHora() { return this.#dataHora; }
  get local() { return this.#local; }
  get status() { return this.#status; }

  confirmarConsulta() { this.#status = "Confirmada"; }
  reagendarConsulta(novaDataHora) {
    if (!novaDataHora) throw new Error("Informe a nova data da consulta.");
    this.#dataHora = novaDataHora;
    this.#status = "Reagendada";
  }

  toJSON() {
    return { id: this.#id, especialidade: this.#especialidade, profissional: this.#profissional, dataHora: this.#dataHora, local: this.#local, status: this.#status };
  }
}
