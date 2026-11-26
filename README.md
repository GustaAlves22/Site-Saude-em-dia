# Saúde em Dia — ODS 3 | Protótipo com POO

Projeto acadêmico desenvolvido em HTML, CSS e JavaScript puro (sem frameworks), utilizando conceitos fundamentais de Programação Orientada a Objetos.

## Como executar

1. Extraia a pasta `saude-em-dia`.
2. Abra essa pasta no Visual Studio Code.
3. Instale a extensão **Live Server**, caso ainda não tenha.
4. Clique com o botão direito em `index.html` e selecione **Open with Live Server**.
5. O site abrirá no navegador.

> O projeto utiliza módulos JavaScript (`import`/`export`). Por isso, abra pelo Live Server ou por outro servidor local. Não abra o `index.html` diretamente pelo caminho `file://`.

## Funcionalidades

- Painel de visão geral dos registros de saúde.
- Alternância entre os perfis de demonstração Idoso e Cuidador.
- Cadastro e remoção de medicamentos.
- Cadastro e remoção de consultas.
- Registro e remoção de vacinas.
- Criação de lembretes vinculados aos registros.
- Confirmação de lembretes.
- Geração de notificação interna ao cuidador quando um lembrete fica atrasado sem confirmação.
- Marcação de notificações como lidas.
- Tema claro/escuro.
- Armazenamento local pelo `localStorage`.

## Perfis fictícios para demonstração

- **Idosa:** Helena Oliveira.
- **Cuidador:** Marcos Oliveira.

O site inicia com registros fictícios para facilitar a demonstração. Os dados podem ser removidos ou alterados durante os testes. Use a opção **Visualizando como** no topo para alternar entre os perfis.

Para demonstrar o alerta de cuidador:

1. Abra a opção **Lembretes**.
2. Clique em **Simular lembrete não confirmado**.
3. Altere o perfil para **Cuidador**.
4. Abra **Notificações** e veja o aviso criado pelo sistema.

## Estrutura de arquivos

```text
saude-em-dia/
├── index.html
├── README.md
├── css/
│   └── style.css
└── js/
    ├── Usuario.js
    ├── Idoso.js
    ├── Cuidador.js
    ├── Medicamento.js
    ├── Consulta.js
    ├── Vacina.js
    ├── Lembrete.js
    ├── Notificacao.js
    └── app.js
```

## Conceitos de POO demonstrados

- **Abstração:** `Usuario` é uma classe abstrata e não pode ser instanciada diretamente.
- **Herança:** `Idoso` e `Cuidador` herdam de `Usuario`.
- **Polimorfismo:** as classes filhas sobrescrevem `getTipoUsuario()` e retornam identificações diferentes.
- **Encapsulamento:** atributos das classes são privados (`#`) e acessados por getters e métodos públicos.
- **Associação:** `Cuidador` acompanha um ou mais objetos `Idoso`; `Notificacao` possui o identificador do usuário destinatário.
- **Composição:** o objeto `Idoso` mantém seus registros de medicamentos, consultas, vacinas e lembretes.

## Observações e limitações

- Este é um protótipo acadêmico local, não um sistema médico ou serviço de saúde.
- Os registros são armazenados no `localStorage` do navegador utilizado; não existe sincronização entre dispositivos ou usuários diferentes.
- Os alertas são internos ao site e dependem de o site estar aberto para verificar os horários. Não são enviados SMS, e-mails ou notificações push.
- Os perfis e os registros iniciais são fictícios. Não utilize informações reais ou sensíveis de saúde.
- O sistema organiza informações digitadas pelo usuário ou cuidador. Não recomenda medicamentos, doses, calendários de vacinação ou condutas médicas e não substitui orientação profissional.

## Relação com o ODS 3

O projeto busca apoiar a organização de rotinas de cuidado e o acompanhamento de idosos por familiares e cuidadores, alinhando-se ao tema Saúde e Bem-Estar (ODS 3).
