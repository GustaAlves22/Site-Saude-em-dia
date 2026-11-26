export default class Medicamento {
  #id;
  #nome;
  #dosagem;
  #horario;
  #observacoes;

  constructor({ id, nome, dosagem, horario, observacoes = "" } = {}) {
    if (!nome?.trim() || !dosagem?.trim() || !horario?.trim()) {
      throw new Error("Informe nome, dosagem e horário do medicamento.");
    }
    this.#id = id || crypto.randomUUID();
    this.#nome = nome.trim();
    this.#dosagem = dosagem.trim();
    this.#horario = horario.trim();
    this.#observacoes = observacoes.trim();
  }

  get id() { return this.#id; }
  get nome() { return this.#nome; }
  get dosagem() { return this.#dosagem; }
  get horario() { return this.#horario; }
  get observacoes() { return this.#observacoes; }

  consultarMedicamento() {
    return `${this.#nome} — ${this.#dosagem}, às ${this.#horario}`;
  }

  atualizarHorario(novoHorario) {
    if (!novoHorario?.trim()) throw new Error("O horário não pode ficar vazio.");
    this.#horario = novoHorario.trim();
  }

  toJSON() {
    return { id: this.#id, nome: this.#nome, dosagem: this.#dosagem, horario: this.#horario, observacoes: this.#observacoes };
  }
}
