export default class Notificacao {
  #id;
  #mensagem;
  #dataEnvio;
  #lida;
  #destinatarioId;
  #lembreteId;

  constructor({ id, mensagem, dataEnvio = new Date().toISOString(), lida = false, destinatarioId, lembreteId = null } = {}) {
    if (!mensagem?.trim() || !destinatarioId) throw new Error("Mensagem e destinatário são obrigatórios.");
    this.#id = id || crypto.randomUUID();
    this.#mensagem = mensagem.trim();
    this.#dataEnvio = dataEnvio;
    this.#lida = Boolean(lida);
    this.#destinatarioId = destinatarioId;
    this.#lembreteId = lembreteId;
  }

  get id() { return this.#id; }
  get mensagem() { return this.#mensagem; }
  get dataEnvio() { return this.#dataEnvio; }
  get lida() { return this.#lida; }
  get destinatarioId() { return this.#destinatarioId; }
  get lembreteId() { return this.#lembreteId; }

  enviarNotificacao() { return { destinatarioId: this.#destinatarioId, mensagem: this.#mensagem }; }
  marcarComoLida() { this.#lida = true; }

  toJSON() {
    return { id: this.#id, mensagem: this.#mensagem, dataEnvio: this.#dataEnvio, lida: this.#lida, destinatarioId: this.#destinatarioId, lembreteId: this.#lembreteId };
  }
}
