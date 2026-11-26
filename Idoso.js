import Usuario from "./Usuario.js";
import Medicamento from "./Medicamento.js";
import Consulta from "./Consulta.js";
import Vacina from "./Vacina.js";
import Lembrete from "./Lembrete.js";

export default class Idoso extends Usuario {
  #dataNascimento;
  #medicamentos;
  #consultas;
  #vacinas;
  #lembretes;

  constructor({ dataNascimento = "", medicamentos = [], consultas = [], vacinas = [], lembretes = [], ...dadosUsuario } = {}) {
    super(dadosUsuario);
    this.#dataNascimento = dataNascimento;
    this.#medicamentos = medicamentos.map(item => item instanceof Medicamento ? item : new Medicamento(item));
    this.#consultas = consultas.map(item => item instanceof Consulta ? item : new Consulta(item));
    this.#vacinas = vacinas.map(item => item instanceof Vacina ? item : new Vacina(item));
    this.#lembretes = lembretes.map(item => item instanceof Lembrete ? item : new Lembrete(item));
  }

  get dataNascimento() { return this.#dataNascimento; }
  get medicamentos() { return [...this.#medicamentos]; }
  get consultas() { return [...this.#consultas]; }
  get vacinas() { return [...this.#vacinas]; }
  get lembretes() { return [...this.#lembretes]; }

  getTipoUsuario() { return "Idoso"; }
  consultarAgenda() { return [...this.#lembretes].sort((a, b) => new Date(a.dataHora) - new Date(b.dataHora)); }
  confirmarLembrete(id) {
    const lembrete = this.#lembretes.find(item => item.id === id);
    if (!lembrete) throw new Error("Lembrete não encontrado.");
    lembrete.confirmar();
  }

  adicionarMedicamento(medicamento) {
    if (!(medicamento instanceof Medicamento)) throw new TypeError("É necessário informar um objeto Medicamento.");
    this.#medicamentos.push(medicamento);
  }
  removerMedicamento(id) { this.#medicamentos = this.#medicamentos.filter(item => item.id !== id); }

  adicionarConsulta(consulta) {
    if (!(consulta instanceof Consulta)) throw new TypeError("É necessário informar um objeto Consulta.");
    this.#consultas.push(consulta);
  }
  removerConsulta(id) { this.#consultas = this.#consultas.filter(item => item.id !== id); }

  adicionarVacina(vacina) {
    if (!(vacina instanceof Vacina)) throw new TypeError("É necessário informar um objeto Vacina.");
    this.#vacinas.push(vacina);
  }
  removerVacina(id) { this.#vacinas = this.#vacinas.filter(item => item.id !== id); }

  adicionarLembrete(lembrete) {
    if (!(lembrete instanceof Lembrete)) throw new TypeError("É necessário informar um objeto Lembrete.");
    this.#lembretes.push(lembrete);
  }
  removerLembretesPorReferencia(tipo, referenciaId) {
    this.#lembretes = this.#lembretes.filter(item => !(item.tipo === tipo && item.referenciaId === referenciaId));
  }

  toJSON() {
    return {
      ...this.dadosBase(), tipo: this.getTipoUsuario(), dataNascimento: this.#dataNascimento,
      medicamentos: this.#medicamentos.map(item => item.toJSON()),
      consultas: this.#consultas.map(item => item.toJSON()),
      vacinas: this.#vacinas.map(item => item.toJSON()),
      lembretes: this.#lembretes.map(item => item.toJSON())
    };
  }
}
