/*
 * Validações e máscaras dos formulários.
 * São as mesmas regras do projeto original (Zod + src/utils/formatter), escritas sem bibliotecas.
 */

const Validacao = {
  apenasDigitos(texto) {
    return String(texto).replace(/\D/g, "");
  },

  /** Confere os dois dígitos verificadores do CPF. */
  cpfValido(cpf) {
    const d = this.apenasDigitos(cpf);
    if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
    const digito = (ate) => {
      let soma = 0;
      for (let i = 0; i < ate; i++) soma += Number(d[i]) * (ate + 1 - i);
      const resto = (soma * 10) % 11;
      return resto === 10 ? 0 : resto;
    };
    return digito(9) === Number(d[9]) && digito(10) === Number(d[10]);
  },

  /** Algoritmo de Luhn, usado pelas bandeiras de cartão. */
  cartaoValido(numero) {
    const d = this.apenasDigitos(numero);
    if (d.length < 13 || d.length > 19) return false;
    let soma = 0;
    for (let i = 0; i < d.length; i++) {
      let n = Number(d[d.length - 1 - i]);
      if (i % 2 === 1) {
        n *= 2;
        if (n > 9) n -= 9;
      }
      soma += n;
    }
    return soma % 10 === 0;
  },

  /** MM/AA, com o mês ainda não vencido. */
  validadeValida(validade, agora = new Date()) {
    const m = /^(\d{2})\/(\d{2})$/.exec(validade);
    if (!m) return false;
    const mes = Number(m[1]);
    const ano = 2000 + Number(m[2]);
    if (mes < 1 || mes > 12) return false;
    return ano > agora.getFullYear() || (ano === agora.getFullYear() && mes >= agora.getMonth() + 1);
  },

  emailValido(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email).trim());
  },

  mascaraCpf(valor) {
    const d = this.apenasDigitos(valor).slice(0, 11);
    return d
      .replace(/^(\d{3})(\d)/, "$1.$2")
      .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
      .replace(/\.(\d{3})(\d{1,2})$/, ".$1-$2");
  },

  mascaraCartao(valor) {
    return this.apenasDigitos(valor).slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 ");
  },

  mascaraValidade(valor) {
    const d = this.apenasDigitos(valor).slice(0, 4);
    return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
  },
};
