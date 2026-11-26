export default class Vacina {
  #id;
  #nome;
  #dose;
  #dataAplicacao;
  #proximaDose;

  constructor({ id, nome, dose, dataAplicacao, proximaDose = "" } = {}) {
    if (!nome?.trim() || !dose?.trim() || !dataAplicacao) {
      throw new Error("Informe o nome da vacina, a dose e a data de aplicação.");
    }
    this.#id = id || crypto.randomUUID();
    this.#nome = nome.trim();
    this.#dose = dose.trim();
    this.#dataAplicacao = dataAplicacao;
    this.#proximaDose = proximaDose;
  }

  get id() { return this.#id; }
  get nome() { return this.#nome; }
  get dose() { return this.#dose; }
  get dataAplicacao() { return this.#dataAplicacao; }
  get proximaDose() { return this.#proximaDose; }

  registrarAplicacao(data = this.#dataAplicacao) {
    this.#dataAplicacao = data;
  }

  verificarProximaDose() {
    return this.#proximaDose || "Não informada";
  }

  toJSON() {
    return { id: this.#id, nome: this.#nome, dose: this.#dose, dataAplicacao: this.#dataAplicacao, proximaDose: this.#proximaDose };
  }
}
