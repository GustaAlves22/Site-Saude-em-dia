/**
 * Classe abstrata que reúne os dados comuns aos usuários do sistema.
 * Os atributos privados são protegidos pelo encapsulamento do JavaScript.
 */
export default class Usuario {
  #id;
  #nome;
  #email;
  #senha;

  constructor({ id, nome, email, senha = "" } = {}) {
    if (new.target === Usuario) {
      throw new Error("Usuario é uma classe abstrata e não pode ser instanciada diretamente.");
    }
    if (!nome?.trim() || !email?.trim()) {
      throw new Error("Nome e e-mail são obrigatórios para cadastrar um usuário.");
    }

    this.#id = id || crypto.randomUUID();
    this.#nome = nome.trim();
    this.#email = email.trim();
    this.#senha = senha;
  }

  get id() { return this.#id; }
  get nome() { return this.#nome; }
  get email() { return this.#email; }

  cadastrar() {
    return { id: this.#id, nome: this.#nome, email: this.#email };
  }

  atualizarCadastro({ nome, email } = {}) {
    if (nome?.trim()) this.#nome = nome.trim();
    if (email?.trim()) this.#email = email.trim();
  }

  getTipoUsuario() {
    throw new Error("O método getTipoUsuario() deve ser implementado pela classe filha.");
  }

  dadosBase() {
    // A senha não é exportada para o armazenamento local.
    return { id: this.#id, nome: this.#nome, email: this.#email };
  }
}
