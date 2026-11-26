import Usuario from "./Usuario.js";

export default class Cuidador extends Usuario {
  #telefone;
  #idosos;

  constructor({ telefone = "", idosos = [], ...dadosUsuario } = {}) {
    super(dadosUsuario);
    this.#telefone = telefone;
    this.#idosos = [...idosos];
  }

  get telefone() { return this.#telefone; }
  get idosos() { return [...this.#idosos]; }

  getTipoUsuario() { return "Cuidador"; }

  acompanharIdoso(idoso) {
    if (!idoso || idoso.getTipoUsuario?.() !== "Idoso") {
      throw new TypeError("O cuidador deve acompanhar um objeto da classe Idoso.");
    }
    if (!this.#idosos.some(item => item.id === idoso.id)) this.#idosos.push(idoso);
  }

  cadastrarDadosSaude(idoso, tipo, registro) {
    if (!this.#idosos.some(item => item.id === idoso.id)) {
      throw new Error("Este idoso não está vinculado ao cuidador.");
    }
    const metodos = { medicamento: "adicionarMedicamento", consulta: "adicionarConsulta", vacina: "adicionarVacina" };
    const metodo = metodos[tipo];
    if (!metodo || typeof idoso[metodo] !== "function") throw new Error("Tipo de registro inválido.");
    idoso[metodo](registro);
  }

  toJSON() {
    return { ...this.dadosBase(), tipo: this.getTipoUsuario(), telefone: this.#telefone, idosoIds: this.#idosos.map(item => item.id) };
  }
}
