// SaveChat — inpage/app.js
// Versão 1.7.3 (2026-12-03): versão do app (APP_VERSION) 1.7.3; comando "estado", que informa ao popup
// reaberto se há uma exportação em andamento, o último progresso e as últimas 80 linhas do registro.
// Histórico completo das versões: CHANGELOG.md no repositório.
//
// Executado no contexto principal (MAIN world) da página do WhatsApp Web, por
// meio do WPP (wa-js). Localiza mídias e links de uma conversa, baixa os
// arquivos e os entrega à extensão (background.js), que os salva com
// chrome.downloads.
(function () {
  // Atualizada sempre que o formato das mensagens popup <-> página muda. O popup
  // compara este valor com o seu; assim, uma aba aberta antes de uma atualização
  // da extensão não continua usando um app.js antigo com um popup novo.
  const APP_VERSION = '1.7.3';

  // Textos no idioma do usuário (inpage/i18n.js). O popup envia o idioma em cada
  // comando; sem ele, o idioma é o do próprio navegador.
  const I18N = window.WAMD_I18N;
  const preferenciasIdioma = () => (typeof navigator !== 'undefined' && Array.isArray(navigator.languages) && navigator.languages.length)
    ? navigator.languages
    : [typeof navigator !== 'undefined' ? navigator.language : ''];
  let idioma = I18N ? I18N.idiomaDoUsuario(preferenciasIdioma()) : 'en-US';
  let T = I18N ? I18N.criarTradutor(idioma) : (chave) => chave;
  function definirIdioma(valor) {
    // Durante uma exportação o idioma não muda: o índice e os textos ficariam misturados.
    if (downloadInProgress) return;
    if (I18N && I18N.IDIOMAS.includes(valor) && valor !== idioma) {
      idioma = valor;
      T = I18N.criarTradutor(valor);
    }
  }

  // Evita a injeção dupla do script.
  if (window.__WAMD_APP_LOADED__) {
    window.postMessage({ __from: 'wamd:inpage', type: 'wa:log', message: T('app.jaCarregado') }, '*');
    return;
  }
  window.__WAMD_APP_LOADED__ = true;
  window.__WAMD_APP_VERSION__ = APP_VERSION;

  const busSend = (type, payload) => window.postMessage({ __from: 'wamd:inpage', type, ...payload }, '*');
  // Últimas linhas do registro, com o horário, para que o popup reaberto durante uma
  // exportação mostre o que já aconteceu (o popup fechado não recebe as mensagens).
  const REGISTRO_RECENTE_MAX = 80;
  const registroRecente = [];
  const log = (m) => {
    const message = String(m);
    registroRecente.push({ t: Date.now(), m: message });
    if (registroRecente.length > REGISTRO_RECENTE_MAX) registroRecente.splice(0, registroRecente.length - REGISTRO_RECENTE_MAX);
    busSend('wa:log', { message });
  };

  function withTimeout(promise, ms, label) {
    let t;
    const timeout = new Promise((_, reject) => {
      t = setTimeout(() => reject(new Error(T('app.tempoLimite', { ms, rotulo: label }))), ms);
    });
    return Promise.race([promise, timeout]).finally(() => clearTimeout(t));
  }

  function getTimeoutForMedia(m) {
    const kind = (m.type || m.mediaType || '').toLowerCase();
    // O WhatsApp descriptografa e busca cada arquivo novamente no servidor; um vídeo
    // longo em conexão lenta pode levar muito mais de 20 s. Interromper antes do
    // tempo perderia mídias que chegariam normalmente.
    if (kind === 'video') return 45000;
    if (kind === 'document') return 20000;
    return 10000; // imagens e áudios
  }

  function getMediaStage(m) {
    const md = m?.mediaData || m?._mediaData;
    return (
      md?.__x_mediaStage ??
      md?.mediaStage ??
      md?.stage ??
      m?.__x_mediaStage ??
      m?.mediaStage ??
      m?.stage ??
      null
    );
  }

  // Verificação rápida para ignorar mensagens que sabidamente não podem ser
  // baixadas, evitando uma tentativa fadada ao erro (e o seu tempo limite).
  function isProbablyUnavailableByMessage(m) {
    const kind = (m.type || m.mediaType || '').toLowerCase();
    const md = m?.mediaData || m?._mediaData || null;

    const stage = getMediaStage(m);
    const stageUp = stage ? String(stage).toUpperCase() : '';
    if (stageUp && ['REUPLOADING', 'ERROR', 'WAITING', 'PROCESSING'].includes(stageUp)) {
      return true;
    }

    const hasKey = !!(m.mediaKey || md?.mediaKey || md?.key || md?.__x_mediaKey || md?.__x_key);
    const hasPathOrUrl = !!(
      m.directPath || md?.directPath || md?.__x_directPath ||
      m.clientUrl || md?.clientUrl || md?.url || md?.__x_clientUrl || md?.__x_url ||
      m.deprecatedMms3Url || md?.deprecatedMms3Url || md?.__x_deprecatedMms3Url
    );

    if ((kind === 'image' || kind === 'video' || kind === 'document') && (!hasKey || !hasPathOrUrl)) {
      return true;
    }

    return false;
  }

  function sanitizeFilename(s) {
    // Mantém o Unicode (inclusive acentos) intacto. A normalização NFC evita que
    // caracteres visualmente idênticos sejam gravados como sequências diferentes.
    // Caracteres de controle são removidos porque o Windows não os aceita em nomes.
    const clean = String(s || '')
      .normalize('NFC')
      // eslint-disable-next-line no-control-regex -- remover caracteres de controle é o objetivo.
      .replace(/[\u0000-\u001F\u007F]/g, '')
      .replace(/\s+/gu, ' ')
      .replace(/[\\/:*?"<>|]+/g, '_')
      .trim();
    return finalizeFilenamePart(clean, 120);
  }

  // Corta por code point (nunca parte um emoji/par substituto ao meio), remove
  // pontos/espaços finais (proibidos no Windows) e evita nomes reservados.
  function safeSlice(str, max) {
    const chars = caracteresVisiveis(String(str || ''));
    return chars.length <= max ? chars.join('') : chars.slice(0, max).join('');
  }

  function finalizeFilenamePart(str, max) {
    let out = safeSlice(str, max).replace(/[\s.]+$/u, '').trim();
    if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i.test(out)) out = `_${out}`;
    return out;
  }

  // Quantidade de bytes UTF-8 de um texto, contada por ponto de código (sem codificar
  // o texto inteiro novamente).
  function bytesUtf8(texto) {
    let total = 0;
    for (const caractere of String(texto || '')) {
      const cp = caractere.codePointAt(0);
      total += cp < 0x80 ? 1 : cp < 0x800 ? 2 : cp < 0x10000 ? 3 : 4;
    }
    return total;
  }

  // Quebra o texto em caracteres visíveis (grafemas): emojis formados por vários pontos
  // de código (bandeiras, sequências com ZWJ) e letras com acentos combinados ficam inteiros.
  function caracteresVisiveis(texto) {
    if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
      return Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(texto), (s) => s.segment);
    }
    return Array.from(texto);
  }

  // Corta o texto no máximo de bytes UTF-8 informado, sem partir um caractere visível
  // (letra acentuada, emoji ou bandeira entram inteiros). Remove espaços e pontos do fim.
  function cortarPorBytes(texto, maxBytes) {
    let usados = 0;
    let saida = '';
    for (const caractere of caracteresVisiveis(String(texto || ''))) {
      const tamanho = bytesUtf8(caractere);
      if (usados + tamanho > maxBytes) break;
      saida += caractere;
      usados += tamanho;
    }
    return saida.replace(/[\s.]+$/u, '');
  }

  // Limita um nome de arquivo a maxBytes (255 bytes é o limite comum dos sistemas de
  // arquivos). A extensão é preservada e o início, com o número do item, é mantido.
  function limitarNomeArquivo(nome, maxBytes = 200) {
    const texto = String(nome || '');
    if (bytesUtf8(texto) <= maxBytes) return texto;
    const extensao = (texto.match(/\.[A-Za-z0-9]{1,10}$/) || [''])[0];
    const raiz = texto.slice(0, texto.length - extensao.length);
    return cortarPorBytes(raiz, maxBytes - bytesUtf8(extensao)) + extensao;
  }

  // Nome da conversa usado nos arquivos, limitado em bytes para caber no nome final.
  function nomeDaConversa(nome) {
    return cortarPorBytes(sanitizeFilename(nome || 'Chat'), 100) || 'Chat';
  }

  const senderNameCache = new Map();

  function widToString(wid) {
    if (!wid) return '';
    if (typeof wid === 'string') return wid;
    return wid._serialized || wid.serialized || wid.user || wid.id || '';
  }

  function cleanSenderFallback(value) {
    const raw = widToString(value);
    if (!raw) return '';
    const user = raw.split('@')[0].split(':')[0];
    return sanitizeFilename(user);
  }

  async function resolveSenderName(message) {
    if (!message) return '';
    if (message.fromMe || message.id?.fromMe) return T('app.remetenteProprio');

    const embedded = [
      message.senderObj?.formattedName,
      message.senderObj?.pushname,
      message.senderObj?.name,
      message.authorObj?.formattedName,
      message.authorObj?.pushname,
      message.authorObj?.name,
      message.contact?.formattedName,
      message.contact?.pushname,
      message.contact?.name,
      message.notifyName,
      message.pushname,
      message.senderName
    ].find(v => typeof v === 'string' && v.trim());
    if (embedded) return sanitizeFilename(embedded);

    const senderWid = message.author || message.sender || message.from || message.id?.participant || message.id?.remote;
    const senderId = widToString(senderWid);
    if (!senderId) return '';
    if (senderNameCache.has(senderId)) return senderNameCache.get(senderId);

    let resolved = '';
    try {
      const contactApi = window.WPP?.contact;
      let contact = null;
      if (typeof contactApi?.get === 'function') contact = await contactApi.get(senderId);
      else if (typeof contactApi?.getContact === 'function') contact = await contactApi.getContact(senderId);

      resolved = sanitizeFilename(
        contact?.formattedName || contact?.pushname || contact?.name || contact?.shortName || ''
      );
    } catch (e) {
      log(T('app.falhaContato', { id: senderId, erro: e?.message || e }));
    }

    if (!resolved) resolved = cleanSenderFallback(senderId);
    senderNameCache.set(senderId, resolved);
    return resolved;
  }

  function baseNameNoExt(name) {
    if (!name) return '';
    const base = String(name).split(/[\\/]/).pop();
    return base.replace(/\.[a-z0-9]{1,10}$/i, '');
  }

  function extFromFilename(name) {
    if (!name) return '';
    const m = String(name).match(/\.([a-z0-9]{1,10})$/i);
    return m ? m[1].toLowerCase() : '';
  }

  function extFromMime(mime) {
    const m = (mime || '').toLowerCase();
    if (!m) return '';
    if (m.includes('jpeg')) return 'jpg';
    if (m.includes('png')) return 'png';
    if (m.includes('gif')) return 'gif';
    if (m.includes('webp')) return 'webp';
    if (m.includes('mp4')) return 'mp4';
    if (m.includes('ogg') || m.includes('opus')) return 'ogg';
    if (m.includes('mpeg') && m.includes('audio')) return 'mp3';
    if (m.includes('pdf')) return 'pdf';
    if (m.includes('zip')) return 'zip';
    if (m.includes('rar')) return 'rar';
    if (m.includes('7z')) return '7z';
    if (m.includes('csv')) return 'csv';
    if (m.includes('plain')) return 'txt';
    if (m.includes('json')) return 'json';
    if (m.includes('msword')) return 'doc';
    if (m.includes('vnd.openxmlformats-officedocument.wordprocessingml')) return 'docx';
    if (m.includes('vnd.ms-excel')) return 'xls';
    if (m.includes('vnd.openxmlformats-officedocument.spreadsheetml')) return 'xlsx';
    if (m.includes('vnd.ms-powerpoint')) return 'ppt';
    if (m.includes('vnd.openxmlformats-officedocument.presentationml')) return 'pptx';
    return '';
  }

  /** Melhor extensão disponível: nome original > tipo MIME > tipo da mensagem. */
  function resolveExt({ message, mime, kind }) {
    const origName = message?.filename || message?.fileName || message?.title || message?.name || '';
    let ext = extFromFilename(origName);
    if (ext) return ext;

    ext = extFromMime(mime);
    if (ext) return ext;

    if ((kind === 'ptt' || kind === 'audio') && (!mime || /opus|ogg/.test(mime || ''))) return 'ogg';
    if (kind === 'document') return 'bin';

    return '';
  }

  function makeFilename({ chatName, senderName, ts, index, mime, caption, extHint, naming, message, kind }) {
    const pad = (n) => String(n).padStart(2, '0');
    let datePart = '';
    if (naming?.useDate) {
      const d = new Date((ts || Math.floor(Date.now() / 1000)) * 1000);
      const YYYY = String(d.getFullYear());
      const YY = YYYY.slice(-2);
      const MM = pad(d.getMonth() + 1);
      const DD = pad(d.getDate());
      const HH = pad(d.getHours());
      const mm = pad(d.getMinutes());
      const ss = pad(d.getSeconds());
      const formats = {
        'YYYY-MM-DD_HH-mm-ss': `${YYYY}-${MM}-${DD}_${HH}-${mm}-${ss}`,
        'YYYY-MM-DD': `${YYYY}-${MM}-${DD}`,
        'DD-MM-YYYY_HH-mm-ss': `${DD}-${MM}-${YYYY}_${HH}-${mm}-${ss}`,
        'DD-MM-YYYY': `${DD}-${MM}-${YYYY}`,
        'YYYYMMDD_HHmmss': `${YYYY}${MM}${DD}_${HH}${mm}${ss}`,
        'YYYYMMDD': `${YYYY}${MM}${DD}`,
        'YYMMDD_HHmmss': `${YY}${MM}${DD}_${HH}${mm}${ss}`
      };
      datePart = `_${formats[naming?.dateFormat] || formats['YYYY-MM-DD_HH-mm-ss']}`;
    }

    let suffix = '';
    if (naming?.captionSuffix && caption) {
      const cap = sanitizeFilename(caption);
      if (cap) suffix += `_${cap}`;
    }

    if (naming?.appendOrigNameAll) {
      const orig = message?.filename || message?.fileName || message?.title || message?.name || '';
      const baseOrig = cortarPorBytes(sanitizeFilename(baseNameNoExt(orig)), 80);
      if (baseOrig && !suffix.includes(baseOrig)) suffix += `_${baseOrig}`;
    }

    let senderPart = '';
    if (naming?.includeSenderName && senderName) {
      const safeSender = cortarPorBytes(sanitizeFilename(senderName), 60);
      if (safeSender) senderPart = `_${safeSender}`;
    }

    const numberPart = String(index).padStart(4, '0');
    // O número sequencial vem primeiro para que o Explorador do Windows ordene os
    // arquivos exatamente na ordem da conversa, sem classificação personalizada.
    const base = `${numberPart}_${nomeDaConversa(chatName)}${senderPart}${datePart}${suffix}`;
    const ext = extHint || resolveExt({ message, mime, kind });
    return limitarNomeArquivo(base + (ext ? '.' + ext : ''));
  }

  // --- Prontidão, baseada nas APIs efetivamente usadas ---
  // Em algumas versões do wa-js, WPP.webpack.isReady() continua falso mesmo com
  // WPP.chat totalmente utilizável, o que acrescentava 8 s a cada comando. Por
  // isso, a verificação consulta diretamente as APIs necessárias.
  let wppReadyConfirmed = false;

  async function ensureReady(timeoutMs = 2500) {
    const hasRequiredApis = () => {
      const W = window.WPP;
      return !!(W && W.chat && typeof W.chat.list === 'function' && typeof W.chat.getMessages === 'function');
    };

    if (wppReadyConfirmed && hasRequiredApis()) return true;

    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      if (hasRequiredApis()) {
        wppReadyConfirmed = true;
        return true;
      }
      await new Promise(r => setTimeout(r, 100));
    }

    log(T('app.apisIndisponiveis'));
    return false;
  }

  async function listChats() {
    await ensureReady();
    try {
      const list = await window.WPP.chat.list();
      return (list || []).map(c => ({
        id: c?.id?._serialized || c?.id || '',
        name: c?.formattedTitle || c?.contact?.pushname || c?.contact?.name || c?.name || c?.id?.user || 'Chat'
      }));
    } catch (e) {
      log(T('app.erroListar', { erro: e?.message || e }));
      return [];
    }
  }

  function msgChatSerialized(m) {
    const r = m?.id?.remote || m?.id?._remote;
    const rs = r?._serialized || (typeof r === 'string' ? r : '');
    return rs || m?.chatId || m?.chat?.id?._serialized || m?.chat?.id || '';
  }

  // Diz se o id de conversa de uma mensagem é a conversa pedida. O WhatsApp Web pode
  // identificar a mesma conversa em formatos diferentes (por exemplo, @c.us e @lid); por
  // isso, além do texto igual, vale o mesmo número e o mesmo objeto no armazenamento.
  const usuarioDoId = (id) => String(id || '').split('@')[0];
  function mesmaConversa(idMensagem, chatId) {
    if (!idMensagem || idMensagem === chatId) return true;
    if (usuarioDoId(idMensagem) && usuarioDoId(idMensagem) === usuarioDoId(chatId)) return true;
    try {
      const loja = window.WPP?.whatsapp?.ChatStore;
      const a = loja?.get?.(idMensagem);
      return !!a && a === loja?.get?.(chatId);
    } catch (_) {
      return false;
    }
  }

  // Espera, sem abrir a conversa, até o wa-js devolver mensagens dela. Abrir a conversa
  // no WhatsApp Web marca as mensagens como lidas; por isso a abertura fica como último
  // recurso, usada só quando as leituras continuam trazendo mensagens de outra conversa.
  // minimoProprio é a fração de mensagens próprias que basta para considerar a conversa
  // carregada: o mesmo critério que a leitura usa para decidir abri-la (40% nas
  // estatísticas e 20% na busca de mídias). Retorna logo quando o armazenamento já tem
  // mensagens da conversa; senão, faz uma checagem curta (0,6 s), porque esperar mais
  // raramente resolve e só atrasa a abertura.
  async function aguardarConversaCarregada(chatId, { limiteMs = 600, intervaloMs = 200, minimoProprio = 0.4 } = {}) {
    if (medirMensagensCarregadas(chatId).quantidade > 0) return;
    const inicio = Date.now();
    for (;;) {
      let lote = null;
      try {
        lote = await window.WPP.chat.getMessages(chatId, { count: 20 });
      } catch (_) {
        return;
      }
      if (!lote || !lote.length) return;
      const proprias = lote.filter((m) => {
        const c = msgChatSerialized(m);
        return mesmaConversa(c, chatId);
      }).length;
      if (proprias >= Math.max(1, Math.ceil(lote.length * minimoProprio))) return;
      if (Date.now() - inicio >= limiteMs) return;
      await esperar(intervaloMs);
    }
  }

  async function getChatStats(chatId, opcoesEspera = {}) {
    await ensureReady();
    try {
      await aguardarConversaCarregada(chatId, opcoesEspera);
      let msgs = null;
      try {
        msgs = await window.WPP.chat.getMessages(chatId, { count: 10000 });
      } catch (e1) {
        log(T('app.retentativa10000', { erro: e1?.message || e1 }));
        try {
          msgs = await window.WPP.chat.getMessages(chatId, { count: 3000 });
        } catch (e2) {
          log(T('app.retentativa3000', { erro: e2?.message || e2 }));
          msgs = await window.WPP.chat.getMessages(chatId);
        }
      }

      if (msgs && msgs.length) {
        const mismatched = msgs.filter(m => {
          const c = msgChatSerialized(m);
          return !mesmaConversa(c, chatId);
        });

        // Se o wa-js ainda não inicializou esta conversa, pode devolver mensagens de
        // outra; a conversa é aberta uma vez e a leitura é repetida. Abrir é o último
        // recurso, pois marca as mensagens como lidas no WhatsApp Web.
        if (mismatched.length && mismatched.length > Math.floor(msgs.length * 0.6)) {
          try {
            if (window.WPP?.chat?.openChatBottom) await window.WPP.chat.openChatBottom(chatId);
            else if (window.WPP?.chat?.openChatAt) await window.WPP.chat.openChatAt(chatId);
            await new Promise(r => setTimeout(r, 250));
            msgs = await window.WPP.chat.getMessages(chatId, { count: 5000 });
          } catch (e3) {
            log(T('app.retentativaAbrir', { erro: e3?.message || e3 }));
          }
        }

        msgs = msgs.filter(m => {
          const c = msgChatSerialized(m);
          return mesmaConversa(c, chatId);
        });
      }

      // A contagem de links usa o mesmo histórico da conversa selecionada usado na
      // exportação, sem depender da consulta media='url' do wa-js, que é
      // inconsistente entre versões do WhatsApp Web.

      if (!msgs || msgs.length === 0) {
        return { dateRange: T('app.semMensagens'), totalMedia: 0, links: 0, totalItems: 0, images: 0, videos: 0, audio: 0, documents: 0 };
      }

      // Registra os links da conversa exibida antes de classificar as mensagens.
      collectDomLinkCache(true);

      const mediaMessages = msgs.filter(m => {
        const kind = (m.type || m.mediaType || '').toLowerCase();
        return m.isMedia || m.isMMS || !!m.mediaKey || !!m.mediaData ||
          ['image', 'video', 'ptt', 'audio', 'document', 'sticker'].includes(kind);
      });
      const linkMessages = msgs.filter(isLinkMessage);

      let images = 0, videos = 0, audio = 0, documents = 0;
      mediaMessages.forEach(m => {
        const kind = (m.type || m.mediaType || '').toLowerCase();
        if (kind === 'image') images++;
        else if (kind === 'video') videos++;
        else if (kind === 'ptt' || kind === 'audio') audio++;
        else if (kind === 'document') documents++;
      });

      let oldestDate = null, newestDate = null;
      msgs.forEach(m => {
        const ts = m.t || m.timestamp || 0;
        if (ts > 0) {
          if (!oldestDate || ts < oldestDate) oldestDate = ts;
          if (!newestDate || ts > newestDate) newestDate = ts;
        }
      });

      let dateRange = T('app.desconhecido');
      if (oldestDate && newestDate) {
        const formatDate = (ts) => new Date(ts * 1000).toLocaleDateString(idioma);
        dateRange = `${formatDate(oldestDate)} - ${formatDate(newestDate)}`;
      }

      return { dateRange, totalMedia: mediaMessages.length, links: linkMessages.length, totalItems: mediaMessages.length + linkMessages.length, images, videos, audio, documents };
    } catch (e) {
      log(T('app.erroStats', { erro: e?.message || e }));
      return { dateRange: T('app.erroEstatisticas'), totalMedia: 0, links: 0, totalItems: 0, images: 0, videos: 0, audio: 0, documents: 0 };
    }
  }

  // --- Carregamento de mensagens antigas ("Carregar mais mensagens") ---------
  // O wa-js (getMessages) só lê o que já está no armazenamento local. Para trazer
  // mensagens anteriores, são usadas três estratégias, em ordem, e cada uma é
  // medida antes e depois:
  //   1) a função interna do WhatsApp Web que carrega mensagens anteriores;
  //   2) a rolagem do painel da conversa (#main) até o topo, nunca da lista
  //      lateral de conversas;
  //   3) o botão de obter mensagens antigas do celular, reconhecido apenas pelo
  //      texto (nunca por formato ou posição, para não clicar em avisos como o
  //      de criptografia).
  const esperar = (ms) => new Promise(r => setTimeout(r, ms));

  // Lista de mensagens carregadas na memória para a conversa, com o horário da
  // mais antiga. Se a estrutura interna não estiver disponível, retorna zeros.
  function medirMensagensCarregadas(chatId) {
    try {
      const chat = window.WPP?.whatsapp?.ChatStore?.get?.(chatId);
      const colecao = chat?.msgs;
      let lista = [];
      if (typeof colecao?.getModelsArray === 'function') lista = colecao.getModelsArray() || [];
      else if (Array.isArray(colecao?.models)) lista = colecao.models;
      else if (Array.isArray(colecao?._models)) lista = colecao._models;
      let maisAntiga = 0;
      for (const m of lista) {
        const t = messageTimestamp(m);
        if (t && (!maisAntiga || t < maisAntiga)) maisAntiga = t;
      }
      const semMaisAntigas = colecao?.msgLoadState?.noEarlierMsgs === true;
      return { quantidade: lista.length, maisAntiga, semMaisAntigas };
    } catch (_) {
      return { quantidade: 0, maisAntiga: 0, semMaisAntigas: false };
    }
  }

  // Módulo interno com loadEarlierMsgs. Só o resultado positivo fica em cache,
  // para que uma busca feita antes de o WhatsApp terminar de carregar possa ser
  // repetida depois.
  let moduloMensagensAntigas = null;
  function obterModuloMensagensAntigas() {
    if (moduloMensagensAntigas) return moduloMensagensAntigas;
    try {
      const busca = window.WPP?.webpack?.search;
      if (typeof busca !== 'function') return null;
      const modulo = busca(m => typeof m?.loadEarlierMsgs === 'function');
      if (modulo) moduloMensagensAntigas = modulo;
    } catch (_) {}
    return moduloMensagensAntigas;
  }

  // Estratégia 1: chama a função interna em laço enquanto a contagem crescer
  // (no máximo 5 chamadas por variante e 15 s no total).
  async function carregarPorApi(chat, contar) {
    const variantes = [];
    const modulo = obterModuloMensagensAntigas();
    if (modulo) variantes.push(() => modulo.loadEarlierMsgs(chat, chat?.msgs));
    if (typeof chat?.loadEarlierMsgs === 'function') variantes.push(() => chat.loadEarlierMsgs());
    if (typeof chat?.msgs?.loadEarlierMsgs === 'function') variantes.push(() => chat.msgs.loadEarlierMsgs());
    if (!variantes.length) return false;

    const inicio = Date.now();
    let cresceu = false;
    for (const chamar of variantes) {
      for (let i = 0; i < 5 && Date.now() - inicio < 15000 && !interromperAtividades; i++) {
        const antes = contar();
        let retorno;
        try {
          retorno = await withTimeout(Promise.resolve().then(chamar), 8000, 'loadEarlierMsgs');
        } catch (e) {
          log(T('app.cargaInternaIndisponivel', { erro: e?.message || e }));
          break;
        }
        await esperar(300);
        const recebeuLista = Array.isArray(retorno) && retorno.length > 0;
        if (contar() > antes || recebeuLista) { cresceu = true; continue; }
        break;
      }
      if (cresceu) return true;
    }
    return false;
  }

  function ehRolavel(el) {
    try {
      const estilo = window.getComputedStyle(el);
      return /(auto|scroll|overlay)/.test(estilo.overflowY) && el.scrollHeight > el.clientHeight + 1;
    } catch (_) {
      return false;
    }
  }

  // Painel rolável da conversa aberta: sobe a partir de uma linha de mensagem
  // ([data-id]) dentro de #main até o primeiro ancestral rolável. Como
  // alternativa, usa o maior elemento rolável dentro de #main. A lista lateral
  // de conversas nunca é considerada.
  function localizarListaMensagens() {
    const main = document.querySelector('#main');
    if (!main) return null;
    const linha = main.querySelector('[data-id]');
    for (let el = linha?.parentElement; el && el !== main.parentElement; el = el.parentElement) {
      if (ehRolavel(el)) return el;
    }
    let melhor = null;
    for (const el of main.querySelectorAll('div')) {
      if (ehRolavel(el) && (!melhor || el.scrollHeight > melhor.scrollHeight)) melhor = el;
    }
    return melhor;
  }

  // Estratégia 2: leva o painel ao topo repetidamente até a altura parar de
  // crescer (3 tentativas seguidas sem crescimento ou 20 s no total).
  async function carregarPorRolagem(lista, limiteMs = 20000) {
    const inicio = Date.now();
    let alturaAnterior = lista.scrollHeight;
    let semCrescer = 0;
    let cresceu = false;
    while (Date.now() - inicio < limiteMs && semCrescer < 3 && !interromperAtividades) {
      if (!document.contains(lista)) break; // A conversa foi trocada ou fechada.
      lista.scrollTop = 0;
      // Espera até 1,2 s, mas segue assim que o WhatsApp acrescenta mensagens.
      const limitePasso = Date.now() + 1200;
      while (Date.now() < limitePasso && lista.scrollHeight <= alturaAnterior + 2) await esperar(150);
      const altura = lista.scrollHeight;
      if (altura > alturaAnterior + 2) {
        alturaAnterior = altura;
        cresceu = true;
        semCrescer = 0;
      } else {
        semCrescer++;
      }
    }
    return cresceu;
  }

  // Reconhece, em português, inglês e espanhol, o botão que pede ao celular as
  // mensagens antigas. Recusa avisos de criptografia, chamadas e pesquisa.
  function ehBotaoMensagensAntigas(texto) {
    const t = String(texto || '')
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/\s+/g, ' ').trim().toLowerCase();
    if (!t || t.length > 200) return false;
    if (/(criptograf|encrypt|cifrad|ligac|llamad|\bcall\b|pesquis|search|buscar)/.test(t)) return false;
    return /(mensagens|mensajes)\s+(mais\s+|mas\s+)?(antigas|antiguos|anteriores)|(older|earlier|previous)\s+messages/.test(t);
  }

  // O botão do histórico do celular nem sempre é um <button> ou tem role="button": em
  // algumas versões do WhatsApp Web é um <div> ou <span> clicável. Procura o elemento
  // mais interno de #main cujo texto seja o do botão e clica no ancestral clicável mais
  // próximo (ou no próprio elemento). Textos longos (mensagens da conversa) são ignorados
  // pelo limite de 200 caracteres de ehBotaoMensagensAntigas.
  function localizarBotaoMensagensAntigas() {
    const main = document.querySelector('#main');
    if (!main) return null;
    for (const el of main.querySelectorAll('button, [role="button"]')) {
      if (ehBotaoMensagensAntigas(el.textContent)) return el;
    }
    let maisInterno = null;
    for (const el of main.querySelectorAll('div, span')) {
      if (el.closest('[data-id]')) continue; // Nunca dentro de uma mensagem da conversa.
      if (!ehBotaoMensagensAntigas(el.textContent)) continue;
      if (!maisInterno || maisInterno.contains(el)) maisInterno = el;
    }
    if (!maisInterno) return null;
    return maisInterno.closest('button, [role="button"]') || maisInterno;
  }

  // O botão do celular só aparece no topo da conversa, depois que o histórico local
  // termina. Leva o painel ao topo e espera até 1,5 s para o WhatsApp desenhá-lo.
  async function procurarBotaoNoTopo() {
    let botao = localizarBotaoMensagensAntigas();
    if (botao) return botao;
    const lista = localizarListaMensagens();
    if (lista && document.contains(lista)) lista.scrollTop = 0;
    const limite = Date.now() + 1500;
    while (Date.now() < limite && !interromperAtividades) {
      await esperar(250);
      botao = localizarBotaoMensagensAntigas();
      if (botao) return botao;
    }
    return null;
  }

  async function aguardarCrescimento(contar, antes, limiteMs = 10000) {
    const inicio = Date.now();
    while (Date.now() - inicio < limiteMs) {
      await esperar(500);
      if (contar() > antes) return true;
    }
    return false;
  }

  // Diz se a conversa pedida é a que está aberta na tela: true, false ou null (quando o
  // wa-js não informa). Compara o próprio objeto da conversa e, na falta dele, o id.
  function conversaEstaAtiva(chatId) {
    try {
      const ativa = window.WPP?.chat?.getActiveChat?.();
      if (!ativa) return typeof window.WPP?.chat?.getActiveChat === 'function' ? false : null;
      const modelo = window.WPP?.whatsapp?.ChatStore?.get?.(chatId);
      if (modelo && ativa === modelo) return true;
      const id = ativa?.id?._serialized || ativa?.id;
      return typeof id === 'string' ? mesmaConversa(id, chatId) : null;
    } catch (_) {
      return null;
    }
  }

  // Logo depois de abrir a conversa, o painel ainda pode mostrar a conversa anterior ou
  // estar vazio, e as estratégias falhariam (era por isso que o primeiro clique em
  // "Carregar mais mensagens" às vezes não trazia nada). Espera a conversa ficar pronta:
  // ativa (quando o wa-js informa), com o painel de mensagens desenhado e com a contagem
  // estável por duas medições seguidas. Medições a cada 200 ms, por no máximo 3 s.
  async function aguardarConversaAberta(chatId, contar, limiteMs = 3000) {
    const inicio = Date.now();
    let anterior = -1;
    let estaveis = 0;
    while (Date.now() - inicio < limiteMs && !interromperAtividades) {
      const ativa = conversaEstaAtiva(chatId);
      const painel = !!document.querySelector('#main [data-id]');
      const n = contar();
      const pronta = ativa !== false && painel && (ativa === true || n > 0);
      if (pronta && n === anterior) {
        if (++estaveis >= 2) return true;
      } else {
        estaveis = 0;
      }
      anterior = n;
      await esperar(200);
    }
    return false;
  }

  async function loadMoreMessages(chatId) {
    await ensureReady();
    carregandoMais = true;
    try {
      // A conversa precisa estar aberta para a rolagem e para o botão. Se ela já é a
      // conversa aberta na tela, não é aberta novamente nem há espera.
      if (!(conversaEstaAtiva(chatId) === true && document.querySelector('#main [data-id]'))) {
        try {
          await window.WPP.chat.openChatBottom(chatId);
        } catch (_) {
          try { await window.WPP.chat.openChatAt(chatId); } catch (_) {}
        }
        await aguardarConversaAberta(chatId, () => medirMensagensCarregadas(chatId).quantidade);
      }

      const chat = window.WPP?.whatsapp?.ChatStore?.get?.(chatId) || null;
      if (!chat && !document.querySelector('#main')) {
        return { ok: false, error: T('app.abrirConversa') };
      }

      const contar = () => medirMensagensCarregadas(chatId).quantidade;
      const antes = medirMensagensCarregadas(chatId);
      let metodo = '';

      if (chat && !interromperAtividades && await carregarPorApi(chat, contar)) metodo = 'api';

      if (!metodo && !interromperAtividades) {
        const lista = localizarListaMensagens();
        if (lista && await carregarPorRolagem(lista)) metodo = 'rolagem';
      }

      // Histórico do celular: quando nada novo veio do armazenamento local, ou quando o
      // WhatsApp indica que o histórico local acabou (noEarlierMsgs), ainda pode existir
      // o botão "obter mensagens mais antigas do seu celular" no topo da conversa. Antes,
      // noEarlierMsgs era tratado como o fim do histórico e o botão nunca era clicado.
      const parcial = medirMensagensCarregadas(chatId);
      const nadaNovo = parcial.quantidade <= antes.quantidade;
      let botaoCelular = null;
      if ((nadaNovo || parcial.semMaisAntigas) && !interromperAtividades) {
        botaoCelular = await procurarBotaoNoTopo();
        if (botaoCelular && document.contains(botaoCelular)) {
          botaoCelular.click();
          // Se as outras estratégias não trouxeram mensagens, o mérito é do celular.
          if (nadaNovo) metodo = 'celular';
          await aguardarCrescimento(contar, contar(), 15000);
        }
      }

      const depois = medirMensagensCarregadas(chatId);
      const carregadas = Math.max(0, depois.quantidade - antes.quantidade);
      const recuou = !!(depois.maisAntiga && antes.maisAntiga && depois.maisAntiga < antes.maisAntiga);
      // Só é o fim quando não há botão do celular e o WhatsApp informa que não existem
      // mensagens anteriores, ou quando nenhuma estratégia trouxe nada.
      const fim = !botaoCelular && (depois.semMaisAntigas || (!metodo && carregadas === 0 && !recuou));
      return {
        ok: true,
        carregadas,
        antes: antes.quantidade,
        depois: depois.quantidade,
        maisAntiga: depois.maisAntiga || 0,
        metodo: metodo || 'nenhum',
        celular: !!botaoCelular,
        fim
      };
    } catch (e) {
      log(T('app.erroCarregarMais', { erro: e?.message || e }));
      return { ok: false, error: String(e?.message || e) };
    } finally {
      carregandoMais = false;
    }
  }

  function withinRange(ts, from, to) {
    if (from != null && ts < from) return false;
    if (to != null && ts > to) return false;
    return true;
  }

  function dayRangeToEpochSeconds(dateStr) {
    if (!dateStr) return { start: undefined, end: undefined };
    const [y, m, d] = String(dateStr).split('-').map(Number);
    // Data malformada não pode resultar em NaN (o filtro deixaria tudo passar).
    if (![y, m, d].every(Number.isFinite) || m < 1 || m > 12 || d < 1 || d > 31) {
      return { start: undefined, end: undefined };
    }
    const start = Math.floor(new Date(y, m - 1, d, 0, 0, 0, 0).getTime() / 1000);
    const end = Math.floor(new Date(y, m - 1, d, 23, 59, 59, 999).getTime() / 1000);
    return { start, end };
  }

  // Converte o intervalo do popup em segundos. Datas invertidas são trocadas,
  // para que "De" posterior a "Até" não resulte em exportação vazia.
  function intervaloDatas(dateFrom, dateTo) {
    let from = dateFrom ? dayRangeToEpochSeconds(dateFrom).start : undefined;
    let to = dateTo ? dayRangeToEpochSeconds(dateTo).end : undefined;
    if (from != null && to != null && from > to) {
      const inicio = dayRangeToEpochSeconds(dateTo).start;
      const fim = dayRangeToEpochSeconds(dateFrom).end;
      from = inicio;
      to = fim;
    }
    return { from, to };
  }

  // --- Recuperação de legendas ------------------------------------------------
  // Fontes de legenda, em ordem de prioridade:
  //   1) legenda/corpo já presentes na própria mensagem de mídia;
  //   2) uma resposta de texto cuja referência de citação aponta exatamente para
  //      esta mídia;
  //   3) a única mensagem imediatamente seguinte na ordem da conversa, apenas quando
  //      os metadados de ordem comprovam a adjacência.
  //
  // Importante: a regra da mensagem seguinte NÃO procura mensagens posteriores e
  // não se baseia apenas no horário, que pode ser idêntico ou impreciso demais
  // para comprovar adjacência. Sem um critério confiável de desempate (ordem na
  // tela, sequence ou rowId), nenhuma legenda é atribuída. A precisão tem
  // prioridade sobre suposições.
  const STANDALONE_CAPTION_MAX_GAP_SECONDS = 15;

  function safeRead(obj, key) {
    try { return obj?.[key]; } catch (_) { return undefined; }
  }

  function candidateString(value) {
    if (typeof value === 'string') return value.trim();
    if (typeof value === 'number') return String(value);
    if (!value || typeof value !== 'object') return '';
    const directKeys = ['_serialized', 'serialized', 'id', 'stanzaId', 'stanzaID', 'messageId', 'msgId'];
    for (const key of directKeys) {
      const v = safeRead(value, key);
      if (typeof v === 'string' && v.trim()) return v.trim();
    }
    return '';
  }

  function extractReplyTargetIds(message) {
    const ids = new Set();
    if (!message) return [];

    // Lê apenas campos que identificam semanticamente a mensagem citada. Todo
    // acesso é protegido, porque algumas versões do WhatsApp lançam erro ao
    // inspecionar uma mensagem que não é resposta.
    const scalarKeys = [
      'quotedStanzaID', 'quotedStanzaId',
      '__x_quotedStanzaID', '__x_quotedStanzaId'
    ];
    for (const key of scalarKeys) {
      const value = candidateString(safeRead(message, key));
      if (value) ids.add(value);
    }

    for (const keyName of ['quotedMsgId', 'quotedMessageId', 'replyToMsgId', 'replyToMessageId', 'quotedMsgKey', 'quotedMessageKey']) {
      const raw = safeRead(message, keyName);
      const direct = candidateString(raw);
      if (direct) ids.add(direct);
      if (raw && typeof raw === 'object') {
        for (const k of ['id', '_serialized', 'serialized', 'stanzaId', 'stanzaID', 'messageId', 'msgId']) {
          const v = candidateString(safeRead(raw, k));
          if (v) ids.add(v);
        }
      }
    }

    // quotedMsg é lido com safeRead; nunca se chama um método como
    // getQuotedMsg(), que pode lançar o erro "does not have a reply".
    const quoted = safeRead(message, 'quotedMsg');
    if (quoted) {
      const direct = candidateString(quoted);
      if (direct) ids.add(direct);
      if (typeof quoted === 'object') {
        for (const k of ['id', '_serialized', 'serialized', 'stanzaId', 'stanzaID', 'messageId', 'msgId']) {
          const v = candidateString(safeRead(quoted, k));
          if (v) ids.add(v);
        }
      }
    }

    // Algumas versões expõem a chave citada bruta em quotedMsgPayload.
    const payload = safeRead(message, 'quotedMsgPayload');
    if (typeof payload === 'string' && payload.trim()) {
      try {
        const parsed = JSON.parse(payload);
        const stack = [parsed];
        const visited = new Set();
        let steps = 0;
        while (stack.length && steps++ < 100) {
          const node = stack.pop();
          if (!node || typeof node !== 'object' || visited.has(node)) continue;
          visited.add(node);
          for (const k of ['quotedStanzaID', 'quotedStanzaId', 'quotedMsgId', 'quotedMessageId']) {
            const v = candidateString(safeRead(node, k));
            if (v) ids.add(v);
          }
          for (const k of ['quotedMsgKey', 'quotedMessageKey']) {
            const child = safeRead(node, k);
            if (!child) continue;
            const v = candidateString(child);
            if (v) ids.add(v);
            if (typeof child === 'object') {
              for (const ck of ['id', '_serialized', 'serialized', 'stanzaId', 'stanzaID', 'messageId', 'msgId']) {
                const cv = candidateString(safeRead(child, ck));
                if (cv) ids.add(cv);
              }
            }
          }
          // Desce apenas por objetos que provavelmente fazem parte da chave citada.
          for (const k of ['quotedMsg', 'quotedMessage', 'messageKey', 'key']) {
            const child = safeRead(node, k);
            if (child && typeof child === 'object') stack.push(child);
          }
        }
      } catch (_) {}
    }

    return [...ids];
  }

  function messageStanzaId(message) {
    if (!message) return '';
    const id = safeRead(message, 'id');

    // O wa-js normalmente expõe o id puro da mensagem em id.id. Ele é preferido
    // porque o id serializado de grupo pode terminar com o id do participante,
    // que NÃO é o id da mensagem.
    const innerId = candidateString(id && typeof id === 'object' ? safeRead(id, 'id') : '');
    if (innerId) return innerId;

    const serialized = candidateString(id);
    if (!serialized) return '';

    // Formatos serializados comuns:
    //   false_<remoto>_<idDaMensagem>
    //   false_<remoto>_<idDaMensagem>_<participante>
    //   true_<remoto>_<idDaMensagem>
    // Em todos eles, o id da mensagem é o terceiro componente.
    const parts = serialized.split('_').filter(Boolean);
    if (parts.length >= 3) return parts[2];
    return serialized;
  }

  function exactKeyVariants(value) {
    // Nunca divide um id completo de mensagem em variantes pelo sublinhado: isso
    // poderia transformar o id de um participante em falsa correspondência com
    // uma resposta sem relação. Apenas o valor exato é mantido.
    const keys = new Set();
    const direct = candidateString(value);
    if (direct) keys.add(direct);
    return keys;
  }

  function mediaReplyTargetKeys(mediaMessage) {
    const keys = new Set();
    for (const v of [
      msgSerializedId(mediaMessage),
      safeRead(mediaMessage, 'id'),
      messageStanzaId(mediaMessage)
    ]) {
      for (const key of exactKeyVariants(v)) keys.add(key);
    }
    const idObj = safeRead(mediaMessage, 'id');
    if (idObj && typeof idObj === 'object') {
      for (const k of ['id', '_serialized', 'serialized', 'stanzaId', 'stanzaID', 'messageId', 'msgId']) {
        for (const key of exactKeyVariants(safeRead(idObj, k))) keys.add(key);
      }
    }
    return keys;
  }

  function replyTargetsMedia(replyMessage, mediaMessage) {
    const mediaKeys = mediaReplyTargetKeys(mediaMessage);
    if (!mediaKeys.size) return false;
    for (const target of extractReplyTargetIds(replyMessage)) {
      const variants = exactKeyVariants(target);
      for (const variant of variants) {
        if (mediaKeys.has(variant)) return true;
      }
    }
    return false;
  }

  function msgSerializedId(m) {
    if (!m) return '';
    const v = safeRead(m, 'id');
    if (typeof v === 'string') return v;
    return candidateString(v) || '';
  }

  // Em imagens, vídeos e figurinhas sem legenda, o WhatsApp Web guarda a miniatura
  // da mídia em `body`, codificada em base64 (ex.: "/9j/4AAQSkZJRg..." de um JPEG).
  // Esse conteúdo nunca é uma legenda: usá-lo gerava nomes de arquivo enormes como
  // "0001_Conversa_9j_4AAQSkZJRgABAQ...jpg". Um texto longo, sem espaços e formado
  // somente por caracteres de base64 é tratado como dado binário, e não como texto.
  // URLs não são afetadas, porque contêm ":" e ".", que não fazem parte do base64.
  function pareceDadosBase64(valor) {
    if (typeof valor !== 'string') return false;
    const texto = valor.trim();
    if (texto.length < 64 || /\s/.test(texto)) return false;
    return /^[A-Za-z0-9+/_-]+={0,2}$/.test(texto);
  }

  function messageText(m) {
    const values = [safeRead(m, 'caption'), safeRead(m, 'body'), safeRead(m, 'text')];
    for (const value of values) {
      if (typeof value === 'string' && value.trim() && !pareceDadosBase64(value)) return value.trim();
    }
    return '';
  }

  function normalizedCompareText(value) {
    return String(value || '')
      .normalize('NFKC')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  function mediaFilenameCandidates(m) {
    if (!m) return [];
    const values = [];
    const push = (v) => {
      if (typeof v === 'string' && v.trim()) values.push(v.trim());
    };
    for (const key of ['filename', 'fileName', 'title', 'name', 'displayName', 'documentName']) {
      push(safeRead(m, key));
    }
    for (const carrierKey of ['mediaData', '_mediaData', 'document', 'documentInfo', '_data']) {
      const obj = safeRead(m, carrierKey);
      if (!obj || typeof obj !== 'object') continue;
      for (const key of ['filename', 'fileName', 'title', 'name', 'displayName', 'documentName']) {
        push(safeRead(obj, key));
      }
    }
    return [...new Set(values)];
  }

  function normalizeFilenameForCompare(value) {
    let s = String(value || '').normalize('NFKC').trim().replace(/\\/g, '/').split('/').pop().toLowerCase();
    // Algumas versões do WhatsApp Web repetem a extensão do documento entre
    // `body`, `title` e `filename`. Extensões repetidas conhecidas são unificadas
    // para que o nome do arquivo continue sendo reconhecido.
    for (let i = 0; i < 3; i++) {
      const before = s;
      s = s.replace(/\.(pdf|docx?|xlsx?|pptx?|zip|rar|7z|csv)(?:\.(?:pdf|docx?|xlsx?|pptx?|zip|rar|7z|csv))+$/i, '.$1');
      if (s === before) break;
    }
    return s;
  }

  function isDocumentFilenameMetadata(text, m, _kind) {
    if (typeof text !== 'string' || !text.trim()) return false;
    const candidates = mediaFilenameCandidates(m);
    if (!candidates.length) return false;
    const bodyNorm = normalizeFilenameForCompare(text);
    return candidates.some(v => normalizeFilenameForCompare(v) === bodyNorm);
  }

  // IMPORTANTE: em documentos, o WhatsApp pode expor o nome do arquivo em
  // `caption` OU em `body`, mesmo sem legenda escrita pelo usuário. Esse nome
  // nunca pode ser usado como sufixo de legenda. Somente conta uma legenda explícita que
  // seja diferente de todos os metadados de nome de arquivo.
  function getOwnMediaCaption(m) {
    if (!m || !isMediaMessage(m)) return '';

    const kind = String(safeRead(m, 'type') || safeRead(m, 'mediaType') || '').toLowerCase();
    const filenameCandidates = mediaFilenameCandidates(m);

    // Campos explícitos de legenda têm prioridade, exceto quando o WhatsApp os
    // preencheu com o próprio nome do documento.
    for (const key of ['caption', '__x_caption', 'mediaCaption', '__x_mediaCaption']) {
      const value = safeRead(m, key);
      if (typeof value !== 'string' || !value.trim() || pareceDadosBase64(value)) continue;
      const clean = value.trim();
      if (isDocumentFilenameMetadata(clean, m, kind)) continue;
      // Em documentos, também rejeita uma legenda com formato de nome de arquivo
      // idêntica ao título/nome conhecido, mesmo vinda de outro campo.
      if (kind === 'document' && filenameCandidates.length && filenameCandidates.some(v => normalizeFilenameForCompare(v) === normalizeFilenameForCompare(clean))) continue;
      return clean;
    }

    const body = safeRead(m, 'body');
    if (typeof body !== 'string' || !body.trim()) return '';
    const cleanBody = body.trim();

    // Miniatura em base64 guardada no corpo de uma mídia sem legenda: não é legenda.
    if (pareceDadosBase64(cleanBody)) return '';

    // Se o corpo é o nome do documento, trata-se de metadado, e não de legenda.
    if (filenameCandidates.some(v => normalizedCompareText(v) === normalizedCompareText(cleanBody))) return '';
    if (isDocumentFilenameMetadata(cleanBody, m, kind)) return '';

    // Em documentos, não usa um corpo com formato de nome de arquivo quando o
    // WhatsApp não forneceu um campo de legenda confiável. Uma legenda como
    // "Documentos do mês" continua aceita; o nome do arquivo, não.
    if (kind === 'document' && /\.[a-z0-9]{1,8}$/i.test(cleanBody)) return '';

    // Em imagens, vídeos, áudios e figurinhas, algumas versões guardam a legenda real em body.
    return cleanBody;
  }

  function isMediaMessage(m) {
    if (!m) return false;
    const kind = String(safeRead(m, 'type') || safeRead(m, 'mediaType') || '').toLowerCase();
    return !!safeRead(m, 'isMedia') || !!safeRead(m, 'isMMS') || !!safeRead(m, 'mediaKey') || !!safeRead(m, 'mediaData') ||
      ['image', 'video', 'ptt', 'audio', 'document', 'sticker'].includes(kind);
  }

  function isPlainTextMessage(m) {
    if (!m || isMediaMessage(m)) return false;
    const kind = String(safeRead(m, 'type') || safeRead(m, 'mediaType') || '').toLowerCase();
    if (safeRead(m, 'isNotification') || safeRead(m, 'isEvent') || safeRead(m, 'isNotificationMessage')) return false;

    // O WhatsApp/wa-js usou vários nomes para mensagens de texto comuns (chat,
    // extendedTextMessage, conversation etc.). Em vez de limitar a recuperação a
    // alguns nomes históricos, são rejeitadas as classes de sistema conhecidas e
    // exige-se texto real.
    const systemType = /(notification|protocol|revoked|ciphertext|call[_-]?log|e2e|group[_-]?notification|reaction|status|live[_-]?location)/i;
    if (kind && systemType.test(kind)) return false;
    return !!messageText(m);
  }

  // --- Suporte a mensagens com links -------------------------------------------
  // Um item de link é uma mensagem sem mídia que contém um ou mais endereços.
  // É exportado como arquivo .txt em UTF-8; o primeiro endereço também entra no
  // nome do arquivo, em forma legível e compatível com o Windows.
  const URL_RE = /https?:\/\/[^\s<>"'`]+|www\.[^\s<>"'`]+/gi;

  function normalizeLinkCandidate(raw) {
    if (typeof raw !== 'string') return '';
    let value = raw.trim();
    if (!value) return '';
    // Remove a pontuação que costuma acompanhar um endereço em textos comuns.
    value = value.replace(/[.,!?;:]+$/g, '');
    while (/[)\]}]$/.test(value)) {
      const last = value[value.length - 1];
      const opens = last === ')' ? '(' : last === ']' ? '[' : '{';
      const body = value.slice(0, -1);
      const balance = (body.match(new RegExp('\\' + opens, 'g')) || []).length;
      const closes = (body.match(new RegExp('\\' + (last), 'g')) || []).length;
      if (closes >= balance) value = body; else break;
    }
    return value;
  }

  function addUrlsFromText(text, out) {
    if (typeof text !== 'string' || !text.trim()) return;
    const matches = text.match(URL_RE) || [];
    for (const raw of matches) {
      const normalized = normalizeLinkCandidate(raw);
      if (!normalized) continue;
      const url = /^www\./i.test(normalized) ? `https://${normalized}` : normalized;
      if (!out.includes(url)) out.push(url);
    }
  }

  function addUrlsFromObject(value, out, depth = 0, seen = new Set()) {
    if (!value || depth > 4 || seen.has(value)) return;
    if (typeof value === 'string') { addUrlsFromText(value, out); return; }
    if (typeof value !== 'object') return;
    seen.add(value);
    if (Array.isArray(value)) {
      for (const item of value.slice(0, 20)) addUrlsFromObject(item, out, depth + 1, seen);
      return;
    }
    const candidateKeys = [
      'url', 'canonicalUrl', 'matchedText', 'href', 'link', 'sourceUrl',
      'urlText', 'urlNumber', 'canonical_url', 'matched_text', 'externalAdReply',
      'linkPreview', 'linkPreviewObj', 'links', 'quotedAd',
      '__x_url', '__x_urlText', '__x_canonicalUrl', '__x_matchedText', '__x_linkPreview'
    ];
    for (const key of candidateKeys) {
      const child = safeRead(value, key);
      if (typeof child === 'string') addUrlsFromText(child, out);
      else if (child && typeof child === 'object') addUrlsFromObject(child, out, depth + 1, seen);
    }
  }

  // Cache de links do DOM: algumas versões do WhatsApp Web exibem um link
  // clicável no balão, mas não o expõem no objeto de mensagem do wa-js. Os
  // links encontrados no DOM são guardados pelo id serializado exato da
  // mensagem; como esse id inclui a conversa, não há mistura entre conversas.
  const DOM_LINK_CACHE = new Map();

  function domMessageIdsFromNode(node) {
    const ids = new Set();
    let cur = node;
    let hops = 0;
    while (cur && hops++ < 8) {
      try {
        const raw = cur.getAttribute?.('data-id');
        if (raw) ids.add(raw);
        const alt = cur.getAttribute?.('data-message-id');
        if (alt) ids.add(alt);
      } catch (_) {}
      cur = cur.parentElement;
    }
    return [...ids];
  }

  // Varrer o DOM inteiro é caro; sem `force`, no máximo uma varredura por
  // segundo (antes era uma por mensagem sem link → bloqueava em conversas grandes).
  let domLinkCacheAt = 0;
  function collectDomLinkCache(force = false) {
    if (typeof document === 'undefined') return 0;
    const now = Date.now();
    if (!force && now - domLinkCacheAt < 1000) return 0;
    domLinkCacheAt = now;
    let added = 0;
    try {
      const anchors = document.querySelectorAll('a[href], a[role="link"], [data-id] a');
      for (const a of anchors) {
        const hrefRaw = a?.getAttribute?.('href') || a?.href || '';
        const text = a?.textContent || '';
        const urls = [];
        addUrlsFromText(hrefRaw, urls);
        addUrlsFromText(text, urls);
        if (!urls.length) continue;

        for (const rawId of domMessageIdsFromNode(a)) {
          if (!rawId) continue;
          const keySet = new Set([rawId]);
          const stanza = messageStanzaId({ id: rawId });
          if (stanza) keySet.add(`stanza:${stanza}`);
          for (const key of keySet) {
            const bucket = DOM_LINK_CACHE.get(key) || new Set();
            const before = bucket.size;
            for (const u of urls) bucket.add(u);
            DOM_LINK_CACHE.set(key, bucket);
            added += bucket.size - before;
          }
        }
      }
    } catch (e) {
      log(T('app.erroCacheLinks', { erro: e?.message || e }));
    }
    return added;
  }

  function getCachedDomLinksForMessage(m, out) {
    if (!m || !out) return;
    const candidates = [
      msgSerializedId(m),
      messageStanzaId(m) ? `stanza:${messageStanzaId(m)}` : ''
    ].filter(Boolean);
    for (const key of candidates) {
      const bucket = DOM_LINK_CACHE.get(key);
      if (!bucket) continue;
      for (const url of bucket) if (!out.includes(url)) out.push(url);
    }
  }

  let domNodeIndex = null;
  let domNodeIndexAt = 0;
  function getDomNodeIndex() {
    const now = Date.now();
    if (domNodeIndex && now - domNodeIndexAt < 1000) return domNodeIndex;
    const bySerialized = new Map();
    const byStanza = new Map();
    for (const node of document.querySelectorAll('[data-id]')) {
      const raw = node?.getAttribute?.('data-id') || '';
      if (!raw) continue;
      if (!bySerialized.has(raw)) bySerialized.set(raw, node);
      const st = messageStanzaId({ id: raw });
      if (st && !byStanza.has(st)) byStanza.set(st, node);
    }
    domNodeIndex = { bySerialized, byStanza };
    domNodeIndexAt = now;
    return domNodeIndex;
  }

  function extractDomLinksForMessage(m, out) {
    if (!m || typeof document === 'undefined' || !out) return;
    try {
      const serialized = msgSerializedId(m);
      const stanza = messageStanzaId(m);
      if (!serialized && !stanza) return;

      const index = getDomNodeIndex();
      const found = (serialized && index.bySerialized.get(serialized)) || (stanza && index.byStanza.get(stanza)) || null;
      for (const node of found ? [found] : []) {

        // O WhatsApp pode exibir o endereço como link real mesmo quando o modelo da
        // mensagem não expõe os campos body/urlText/linkPreview.
        const anchors = node.querySelectorAll ? node.querySelectorAll('a[href]') : [];
        for (const a of anchors) {
          const href = a?.getAttribute?.('href') || a?.href || '';
          if (!/^https?:\/\//i.test(href)) continue;
          try {
            const parsed = new URL(href, location.href);
            if (/^https?:$/i.test(parsed.protocol) && !/^(?:web\.)?whatsapp\.com$/i.test(parsed.hostname)) {
              addUrlsFromText(parsed.href, out);
            }
          } catch (_) {
            addUrlsFromText(href, out);
          }
        }

        // Algumas prévias de link exibem o endereço como texto, sem elemento <a>.
        addUrlsFromText(node.textContent || '', out);
        break;
      }
    } catch (e) {
      log(T('app.erroLinkDom', { erro: e?.message || e }));
    }
  }

  function extractMessageLinks(m) {
    const out = [];
    addUrlsFromText(messageText(m), out);
    // O cache do DOM é preenchido a partir dos balões exibidos e sobrevive à
    // rolagem da lista virtualizada, mantendo a associação dos links.
    getCachedDomLinksForMessage(m, out);
    const scalarKeys = [
      'urlText', 'url', 'canonicalUrl', 'matchedText', 'href', 'link', 'sourceUrl',
      '__x_urlText', '__x_url', '__x_canonicalUrl', '__x_matchedText'
    ];
    for (const key of scalarKeys) addUrlsFromText(safeRead(m, key), out);
    for (const key of [
      'linkPreview', 'linkPreviewObj', 'links', 'externalAdReply',
      '__x_linkPreview', '__x_linkPreviewObj'
    ]) {
      addUrlsFromObject(safeRead(m, key), out);
    }

    // Alternativa para versões do WhatsApp Web em que o link aparece (clicável)
    // na conversa, mas o objeto de mensagem do WPP não expõe nenhum campo de URL.
    if (!out.length) {
      collectDomLinkCache();
      getCachedDomLinksForMessage(m, out);
      if (!out.length) extractDomLinksForMessage(m, out);
    }
    return out;
  }

  function isLinkMessage(m) {
    if (!m) return false;
    if (safeRead(m, 'isNotification') || safeRead(m, 'isEvent') || safeRead(m, 'isNotificationMessage')) return false;
    const kind = String(safeRead(m, 'type') || safeRead(m, 'mediaType') || '').toLowerCase();
    // Uma mídia baixável continua sendo mídia mesmo que a legenda contenha um
    // endereço. Itens de link são mensagens de texto ou de prévia de link, e não
    // imagens, vídeos, áudios, documentos ou figurinhas.
    const mediaKinds = ['image', 'video', 'ptt', 'audio', 'document', 'sticker'];
    if (mediaKinds.includes(kind)) return false;
    const urls = extractMessageLinks(m);
    return urls.length > 0;
  }

  function linkFilenamePart(url) {
    if (!url) return 'link';
    // Preserva a ideia do endereço completo, trocando os caracteres proibidos no
    // Windows por sublinhados. Mantém caminho e parâmetros suficientes para
    // distinguir links diferentes, mas limita o tamanho no nome do arquivo.
    return cortarPorBytes(sanitizeFilename(url), 140) || 'link';
  }

  function hasDirectReplyTarget(m) {
    return extractReplyTargetIds(m).length > 0;
  }

  function messageSenderKey(m) {
    if (!m) return '';
    if (safeRead(m, 'fromMe') || safeRead(safeRead(m, 'id'), 'fromMe')) return 'me';
    return widToString(safeRead(m, 'author') || safeRead(m, 'sender') || safeRead(m, 'from') || safeRead(safeRead(m, 'id'), 'participant') || '');
  }

  function numericOrderValue(m, key) {
    const value = safeRead(m, key);
    const n = Number(value);
    return Number.isFinite(n) && n > 0 ? n : null;
  }

  function numericRowId(m) { return numericOrderValue(m, 'rowId'); }
  function numericSequence(m) { return numericOrderValue(m, 'sequence'); }

  function messageChatKey(m) {
    return msgChatSerialized(m) || '';
  }

  function normalizeEpochSeconds(value) {
    const n = Number(value);
    if (!Number.isFinite(n) || n <= 0) return 0;
    // O wa-js normalmente usa segundos, mas alguns objetos usam milissegundos.
    // Ambos são normalizados para que a ordenação e as datas nos nomes usem a
    // mesma linha do tempo.
    return n > 100000000000 ? Math.floor(n / 1000) : Math.floor(n);
  }

  function messageTimestamp(m) {
    const t = normalizeEpochSeconds(safeRead(m, 't'));
    const timestamp = normalizeEpochSeconds(safeRead(m, 'timestamp'));
    // Prefere o campo nativo `t` do WhatsApp quando ele é uma data plausível.
    if (t >= 946684800 && t <= 4102444800) return t;
    if (timestamp >= 946684800 && timestamp <= 4102444800) return timestamp;
    return t || timestamp || 0;
  }

  function assignDomOrder(messages) {
    if (!Array.isArray(messages) || !messages.length || typeof document === 'undefined') return;
    try {
      const nodes = document.querySelectorAll('[data-id]');
      const domMap = new Map();
      let pos = 0;
      for (const node of nodes) {
        const raw = node?.getAttribute?.('data-id');
        if (!raw || domMap.has(raw)) continue;
        domMap.set(raw, pos++);
      }
      if (!domMap.size) return;

      const suffixMap = new Map();
      for (const [id, p] of domMap.entries()) {
        const bare = messageStanzaId({ id });
        if (bare && !suffixMap.has(bare)) suffixMap.set(bare, p);
      }
      for (const m of messages) {
        const sid = msgSerializedId(m);
        const stanza = messageStanzaId(m);
        const p = (sid && domMap.has(sid)) ? domMap.get(sid) : (stanza && suffixMap.has(stanza) ? suffixMap.get(stanza) : null);
        if (p != null) {
          try { Object.defineProperty(m, '__wamdDomOrder', { value: p, configurable: true }); }
          catch (_) { try { m.__wamdDomOrder = p; } catch (_) {} }
        }
      }
    } catch (e) {
      log(T('app.erroOrdem', { erro: e?.message || e }));
    }
  }

  function compareMessages(a, b) {
    // A ordem cronológica usa primeiro o horário real da mensagem. rowId e
    // sequence podem refletir detalhes de armazenamento que não correspondem à
    // data exibida; por isso, nunca colocam uma mensagem de julho depois de uma
    // de agosto apenas por terem números maiores.
    const at = messageTimestamp(a), bt = messageTimestamp(b);
    if (at !== bt) return at - bt;

    // Quando duas mensagens têm o mesmo segundo, prefere a ordem exibida na
    // conversa, se ambas estiverem no DOM do WhatsApp. Isso resolve o caso comum
    // de uma mídia e o texto seguinte mostrarem o mesmo horário.
    const ad = Number(safeRead(a, '__wamdDomOrder'));
    const bd = Number(safeRead(b, '__wamdDomOrder'));
    if (Number.isFinite(ad) && Number.isFinite(bd) && ad !== bd) return ad - bd;

    // Em seguida, usa os metadados de ordem do wa-js como desempate.
    const as = numericSequence(a), bs = numericSequence(b);
    if (as != null && bs != null && as !== bs) return as - bs;

    const ar = numericRowId(a), br = numericRowId(b);
    if (ar != null && br != null && ar !== br) return ar - br;

    // Último critério estável: a ordem em que as mensagens entraram na varredura.
    // Os ids de mensagem nunca são comparados como texto.
    const ao = Number(safeRead(a, '__wamdContextOrdinal'));
    const bo = Number(safeRead(b, '__wamdContextOrdinal'));
    if (Number.isFinite(ao) && Number.isFinite(bo) && ao !== bo) return ao - bo;
    return 0;
  }

  function isStrictlyNextMessage(media, next, ordered, mediaIndex) {
    if (!isPlainTextMessage(next)) return false;
    if (hasDirectReplyTarget(next)) return false;

    const mediaChat = messageChatKey(media);
    const nextChat = messageChatKey(next);
    if (!mediaChat || !nextChat || mediaChat !== nextChat) return false;

    const mediaSender = messageSenderKey(media);
    const nextSender = messageSenderKey(next);
    if (!mediaSender || mediaSender !== nextSender) return false;

    const mediaTs = messageTimestamp(media);
    const nextTs = messageTimestamp(next);
    if (!mediaTs || !nextTs || nextTs < mediaTs) return false;
    if (nextTs - mediaTs > STANDALONE_CAPTION_MAX_GAP_SECONDS) return false;

    // A candidata precisa ser literalmente o próximo item da sequência
    // cronológica montada com todo o contexto lido. Isso impede que uma mensagem
    // posterior seja anexada apenas porque nenhum horário mais próximo foi
    // encontrado em um lote anterior.
    if (!Array.isArray(ordered) || mediaIndex == null) return false;
    if (ordered[mediaIndex + 1] !== next) return false;

    // Com horários idênticos, exige um desempate confiável: primeiro a ordem na
    // tela do WhatsApp; depois sequence/rowId. Nunca há suposição.
    if (mediaTs === nextTs) {
      const mediaDom = Number(safeRead(media, '__wamdDomOrder'));
      const nextDom = Number(safeRead(next, '__wamdDomOrder'));
      const orderedByDom = Number.isFinite(mediaDom) && Number.isFinite(nextDom) && nextDom > mediaDom;
      const mediaSeq = numericSequence(media);
      const nextSeq = numericSequence(next);
      const mediaRow = numericRowId(media);
      const nextRow = numericRowId(next);
      const orderedBySeq = mediaSeq != null && nextSeq != null && nextSeq > mediaSeq;
      const orderedByRow = mediaRow != null && nextRow != null && nextRow > mediaRow;
      if (!orderedByDom && !orderedBySeq && !orderedByRow) return false;
    }

    return true;
  }

  function attachRecoveredCaptions(mediaMessages, allMessages, from, to, options = {}) {
    if (!mediaMessages?.length || !allMessages?.length) return;
    const captureNext = options.captureNextMessageCaption === true;
    const captureReplies = options.captureReplyCaption === true;

    const unique = new Map();
    let ordinal = 0;
    for (const m of allMessages) {
      const id = msgSerializedId(m);
      if (!id || unique.has(id)) continue;
      try {
        Object.defineProperty(m, '__wamdContextOrdinal', { value: ordinal++, configurable: true });
      } catch (_) {
        try { m.__wamdContextOrdinal = ordinal++; } catch (_) {}
      }
      unique.set(id, m);
    }

    const ordered = [...unique.values()]
      .filter(m => messageTimestamp(m) > 0)
      .sort(compareMessages);

    const indexById = new Map(ordered.map((m, i) => [msgSerializedId(m), i]));
    const usedCaptionMessageIds = new Set();

    // Começa do zero: uma legenda ausente continua ausente e nunca herda texto
    // de outra mídia ou de outro ponto da conversa.
    for (const media of mediaMessages) {
      const inline = getOwnMediaCaption(media);
      if (inline) {
        media.__wamdCaption = inline;
        media.__wamdCaptionSource = 'inline';
      } else {
        delete media.__wamdCaption;
        delete media.__wamdCaptionSource;
        delete media.__wamdCaptionMessageId;
      }
    }

    // Respostas explícitas são evidência mais forte que a proximidade. Só são
    // usadas quando o WhatsApp expõe uma referência exata a esta mídia.
    if (captureReplies) {
      // Índice construído uma única vez: id citado -> respostas de texto puro.
      // Antes, cada mídia percorria o histórico inteiro (O(mídias × mensagens)).
      const repliesByTarget = new Map();
      for (const reply of ordered) {
        if (!isPlainTextMessage(reply)) continue;
        const targets = extractReplyTargetIds(reply);
        if (!targets.length) continue;
        for (const target of targets) {
          const list = repliesByTarget.get(target) || [];
          if (!list.includes(reply)) list.push(reply);
          repliesByTarget.set(target, list);
        }
      }

      for (const media of mediaMessages) {
        if (media.__wamdCaption) continue;
        const mediaChat = messageChatKey(media);
        const mediaTs = messageTimestamp(media);
        const pool = new Set();
        for (const key of mediaReplyTargetKeys(media)) {
          for (const r of repliesByTarget.get(key) || []) pool.add(r);
        }
        if (!pool.size) continue;
        const candidates = [...pool].filter(reply => {
          const replyId = msgSerializedId(reply);
          if (!replyId || usedCaptionMessageIds.has(replyId)) return false;
          if (messageChatKey(reply) !== mediaChat) return false;
          const replyTs = messageTimestamp(reply);
          if (!replyTs || replyTs < mediaTs) return false;
          if (from != null && replyTs < from) return false;
          if (to != null && replyTs > to) return false;
          return replyTargetsMedia(reply, media);
        });

        if (!candidates.length) continue;
        candidates.sort(compareMessages);
        const reply = candidates[0];
        const text = messageText(reply);
        const replyId = msgSerializedId(reply);
        if (!text || !replyId) continue;

        media.__wamdCaption = text;
        media.__wamdCaptionSource = 'reply';
        media.__wamdCaptionMessageId = replyId;
        usedCaptionMessageIds.add(replyId);
        log(T('app.legendaResposta', { id: msgSerializedId(media) }));
      }
    }

    // Depois, considera a mensagem literalmente seguinte na ordem cronológica.
    // A candidata precisa estar no índice + 1; nunca se procura adiante.
    if (captureNext) {
      for (const media of mediaMessages) {
        if (media.__wamdCaption) continue;
        const mediaIndex = indexById.get(msgSerializedId(media));
        if (mediaIndex == null) continue;

        const next = ordered[mediaIndex + 1];
        if (!next) continue;
        const nextId = msgSerializedId(next);
        if (!nextId || usedCaptionMessageIds.has(nextId)) continue;
        const text = messageText(next);
        if (!text) continue;
        // Uma mensagem de texto avulsa só é aceita como texto livre. Se repetir o
        // nome do arquivo da mídia, não é anexada.
        if (isDocumentFilenameMetadata(text, media, String(safeRead(media, 'type') || safeRead(media, 'mediaType') || '').toLowerCase())) continue;

        if (!isStrictlyNextMessage(media, next, ordered, mediaIndex)) continue;
        if (!withinRange(messageTimestamp(next), from, to)) continue;

        media.__wamdCaption = text;
        media.__wamdCaptionSource = 'standalone-next';
        media.__wamdCaptionMessageId = nextId;
        usedCaptionMessageIds.add(nextId);
        log(T('app.legendaSeguinte', { id: msgSerializedId(media) }));
      }
    }
  }


  // As mensagens com links vêm do mesmo histórico paginado das mídias, o que
  // mantém o mesmo recorte de conversa e de datas para todos os tipos e evita
  // versões do wa-js em que media:'url' retorna vazio ou inconsistente.

  // Percorre o histórico da conversa de trás para frente, reunindo as mensagens
  // que atendem aos tipos e ao intervalo de datas pedidos.
  async function fetchMediaMessages({ chatId, types, from, to, captureNextMessageCaption = false, captureReplyCaption = false, estimatedBatch = 200, maxBatches = 20, filtros = {} }) {
    const contextMessages = [];
    const seenIds = new Set();
    const wanted = new Set(types || []);
    let anchorId = '';
    let batchNo = 0;
    let noNewRepeats = 0;
    let sameAnchorRepeats = 0;
    let didOpenChat = false;

    log(T('app.analisando'));
    // Espera a conversa carregar, sem abri-la (abrir marca as mensagens como lidas).
    await aguardarConversaCarregada(chatId, { minimoProprio: 0.2 });

    const msgId = (m) => {
      if (typeof m === 'string') return m;
      const v = m?.id?._serialized ?? m?.id;
      return typeof v === 'string' ? v : '';
    };
    const msgTs = (m) => messageTimestamp(m);

    // IMPORTANTE: todo o contexto lido é mantido. As mensagens não são filtradas
    // durante a paginação, porque o texto logo após uma mídia pode ser a sua
    // legenda, inclusive quando fica no lote seguinte.
    while (batchNo < maxBatches && !interromperAtividades) {
      batchNo++;

      const anchorSerPrev = typeof anchorId === 'string' ? anchorId : (anchorId?._serialized || '');
      const opts = {
        count: estimatedBatch,
        direction: anchorSerPrev ? 'before' : undefined,
        id: anchorSerPrev || undefined
      };

      let batch = [];
      try {
        batch = await window.WPP.chat.getMessages(chatId, opts);
      } catch (e) {
        log(T('app.erroLote', { n: batchNo, erro: e?.message || e }));
        break;
      }

      const totalRaw = batch?.length || 0;
      if (!totalRaw) break;

      const mismatched = (batch || []).filter(m => {
        const c = msgChatSerialized(m);
        return !mesmaConversa(c, chatId);
      });

      if (mismatched.length) {
        batch = (batch || []).filter(m => {
          const c = msgChatSerialized(m);
          return mesmaConversa(c, chatId);
        });

        if (batchNo === 1 && batch.length < Math.max(1, Math.floor(totalRaw * 0.2)) && !didOpenChat) {
          didOpenChat = true;
          try {
            if (window.WPP?.chat?.openChatBottom) await window.WPP.chat.openChatBottom(chatId);
            else if (window.WPP?.chat?.openChatAt) await window.WPP.chat.openChatAt(chatId);
            await new Promise(r => setTimeout(r, 250));

            anchorId = '';
            batchNo = 0;
            contextMessages.length = 0;
            seenIds.clear();
            noNewRepeats = 0;
            sameAnchorRepeats = 0;
            log(T('app.conversaReaberta'));
            continue;
          } catch (e) {
            log(T('app.falhaAbrirConversa', { erro: e?.message || e }));
          }
        }
      }

      if (anchorSerPrev) {
        batch = (batch || []).filter(m => msgId(m) !== anchorSerPrev);
        if (!batch.length) break;
      }

      contextMessages.push(...batch);
      // A lista virtualizada do WhatsApp troca as linhas do DOM enquanto carrega o
      // histórico. Os links visíveis são registrados a cada lote, para continuarem
      // associados à mensagem original depois que a linha sai da tela.
      collectDomLinkCache(true);

      let newIdsInBatch = 0;
      for (const m of batch) {
        const id = msgId(m);
        if (!id || seenIds.has(id)) continue;
        newIdsInBatch++;
        seenIds.add(id);
      }

      // A paginação usa sempre o horário mais antigo deste lote, pois a ordem do
      // vetor retornado não é confiável.
      let cursorMsg = batch[0];
      let cursorTs = msgTs(cursorMsg);
      for (const x of batch) {
        const t = msgTs(x);
        if (t && (!cursorTs || t < cursorTs)) { cursorMsg = x; cursorTs = t; }
      }
      if (!cursorTs) {
        cursorMsg = batch[batch.length - 1];
        cursorTs = msgTs(cursorMsg);
      }

      const cursorSer = msgId(cursorMsg);
      if (!cursorSer) break;
      anchorId = cursorSer;

      const maxTs = Math.max(...batch.map(x => msgTs(x) || 0));
      if (from && maxTs < from) break;

      if (!newIdsInBatch) {
        noNewRepeats++;
        if (noNewRepeats >= 2) break;
      } else {
        noNewRepeats = 0;
      }

      if (anchorSerPrev && anchorSerPrev === anchorId) {
        sameAnchorRepeats++;
        if (sameAnchorRepeats >= 2) break;
      } else {
        sameAnchorRepeats = 0;
      }
    }

    // Os links usam o mesmo histórico completo reunido acima e são identificados
    // depois da ordenação canônica, para que filtros e numeração sejam idênticos
    // aos das mídias.

    // Registra os links visíveis na última parte carregada antes de ordenar.
    collectDomLinkCache(true);

    // -------------------- Ordem canônica do chat --------------------
    // Monta UMA linha do tempo ordenada antes de filtrar mídias, associar legendas
    // ou numerar arquivos. Ela é a referência para todo o trabalho seguinte.
    const unique = new Map();
    let contextOrdinal = 0;
    for (const m of contextMessages) {
      const id = msgId(m);
      if (!id || unique.has(id)) continue;
      try {
        Object.defineProperty(m, '__wamdContextOrdinal', { value: contextOrdinal++, configurable: true });
      } catch (_) {
        try { m.__wamdContextOrdinal = contextOrdinal++; } catch (_) {}
      }
      unique.set(id, m);
    }

    const contextArray = [...unique.values()]
      .filter(m => messageTimestamp(m) > 0);
    // A ordem visível no DOM do WhatsApp é o desempate mais forte para mensagens
    // do mesmo segundo, especialmente mídia e legenda exibidas com o mesmo horário.
    assignDomOrder(contextArray);
    const orderedContext = contextArray.sort(compareMessages);

    orderedContext.forEach((m, i) => {
      try {
        Object.defineProperty(m, '__wamdChatOrder', { value: i, configurable: true });
      } catch (_) {
        try { m.__wamdChatOrder = i; } catch (_) {}
      }
    });

    // A lista de exportação é derivada da linha do tempo já ordenada. Nenhum item
    // recebe número antes deste ponto; assim, a numeração não depende dos lotes
    // nem da ordem de término dos downloads.
    let mediaMessages = orderedContext.filter(m => {
      if (!isMediaMessage(m)) return false;
      const ts = messageTimestamp(m);
      if (!withinRange(ts, from, to)) return false;
      const kind = String(safeRead(m, 'type') || safeRead(m, 'mediaType') || '').toLowerCase();
      const norm = kind === 'ptt' ? 'audio' : kind;
      return !(wanted.size && !wanted.has(norm) && !(wanted.has('ptt') && kind === 'ptt'));
    });


    // Filtros aplicados antes da numeração, para que ela não tenha lacunas: tamanho
    // declarado e duplicados (pela impressão digital). Sem declaração de tamanho, o
    // limite é aplicado depois do download (ver prepareEntry).
    const { minBytes = null, maxBytes = null, skipDuplicates = false } = filtros || {};
    if (minBytes != null || maxBytes != null || skipDuplicates) {
      const vistos = new Set();
      let ignoradosTamanho = 0;
      let ignoradosDuplicados = 0;
      mediaMessages = mediaMessages.filter((m) => {
        const declarado = tamanhoDeclarado(m);
        if (declarado !== null && !dentroDoTamanho(declarado, minBytes, maxBytes)) {
          ignoradosTamanho++;
          return false;
        }
        if (skipDuplicates) {
          const impressao = impressaoDoArquivo(m);
          if (impressao) {
            if (vistos.has(impressao)) {
              ignoradosDuplicados++;
              return false;
            }
            vistos.add(impressao);
          }
        }
        return true;
      });
      if (ignoradosDuplicados) log(T('app.duplicadosIgnorados', { n: ignoradosDuplicados }));
      if (ignoradosTamanho) log(T('app.foraDoTamanho', { n: ignoradosTamanho }));
    }

    if (captureNextMessageCaption || captureReplyCaption) {
      attachRecoveredCaptions(mediaMessages, orderedContext, from, to, {
        captureNextMessageCaption,
        captureReplyCaption
      });
    }

    const captionSourceIds = new Set(mediaMessages.map(m => safeRead(m, '__wamdCaptionMessageId')).filter(Boolean));
    const wantLinks = wanted.has('link');
    const linkMessages = !wantLinks ? [] : orderedContext.filter(m => {
      if (!isLinkMessage(m)) return false;
      // Os links precisam pertencer à conversa selecionada. O contexto já veio
      // dela, e o id exato da conversa é conferido mesmo assim.
      if (messageChatKey(m) !== chatId) return false;
      if (captionSourceIds.has(msgSerializedId(m))) return false;
      const ts = messageTimestamp(m);
      if (!withinRange(ts, from, to)) return false;
      return wanted.has('link');
    });

    // Links e mídias compartilham UMA sequência cronológica de exportação; assim,
    // 0001, 0002, 0003... representam a ordem real dos itens na conversa.
    const linkSet = new Set(linkMessages);
    const exportItems = [...mediaMessages, ...linkMessages].sort(compareMessages);
    exportItems.forEach((m, i) => {
      const exportKind = linkSet.has(m) ? 'link' : 'media';
      try { Object.defineProperty(m, '__wamdExportKind', { value: exportKind, configurable: true, writable: true }); }
      catch (_) { try { m.__wamdExportKind = exportKind; } catch (_) {} }
      try { Object.defineProperty(m, '__wamdExportIndex', { value: i + 1, configurable: true, writable: true }); }
      catch (_) { try { m.__wamdExportIndex = i + 1; } catch (_) {} }
    });

    const recovered = mediaMessages.filter(m => !!m.__wamdCaption).length;
    if (recovered) log(T('app.legendasRecuperadas', { n: recovered }));
    log(T('app.resumoAnalise', { m: mediaMessages.length, l: linkMessages.length }));
    return exportItems;
  }

  function patchWppDownloadMedia() {
    const W = window.WPP?.chat;
    if (!W || W.__wamdDownloadPatched) return;

    function getMediaData(msg) {
      return msg?.mediaData || msg?._mediaData || null;
    }

    // Algumas versões do WhatsApp Web têm um forceToBlob() defeituoso, que lança
    // erro em msgChunks em vez de retornar null. Ele é neutralizado para que um
    // único blob com problema não derrube o lote inteiro.
    function neutralizeBrokenBlob(msg) {
      const md = getMediaData(msg);
      if (!md) return;

      if (md.mediaBlob && !md.mediaBlob.__wamdSafePatched) {
        const origForce = typeof md.mediaBlob.forceToBlob === 'function'
          ? md.mediaBlob.forceToBlob.bind(md.mediaBlob)
          : null;

        md.mediaBlob.forceToBlob = function () {
          try {
            return origForce ? origForce() : null;
          } catch (e) {
            const emsg = String(e?.message || e || '');
            if (/msgChunks|forceToBlob|Cannot read properties of undefined/i.test(emsg)) return null;
            throw e;
          }
        };
        md.mediaBlob.__wamdSafePatched = true;
      }

      try { if (md.mediaBlob) md.mediaBlob = null; } catch {}
    }

    const origDownloadMediaMessage = typeof W.downloadMediaMessage === 'function'
      ? W.downloadMediaMessage.bind(W) : null;

    if (origDownloadMediaMessage) {
      W.downloadMediaMessage = async function (msg) {
        neutralizeBrokenBlob(msg);
        try {
          return await origDownloadMediaMessage(msg);
        } catch (e) {
          const emsg = String(e?.message || e || '');
          if (/msgChunks|forceToBlob|Cannot read properties of undefined/i.test(emsg)) {
            neutralizeBrokenBlob(msg);
            return await origDownloadMediaMessage(msg);
          }
          throw e;
        }
      };
    }

    const origDownloadMedia = typeof W.downloadMedia === 'function' ? W.downloadMedia.bind(W) : null;
    if (origDownloadMedia) {
      W.downloadMedia = async function (idOrMsg) {
        return await origDownloadMedia(idOrMsg);
      };
    }

    W.__wamdDownloadPatched = true;
  }

  async function getBlobFromMessageCaches(message, _idForLog) {
    const md = message?.mediaData || message?._mediaData || null;
    if (!md) return null;

    const mimetype = md.mimetype || message?.mimetype || 'application/octet-stream';
    const filehash = md.filehash || message?.filehash || null;

    try {
      const LruMediaStore = window.LruMediaStore || window.Store?.LruMediaStore || window.WPP?.whatsapp?.LruMediaStore;
      if (filehash && LruMediaStore?.get) {
        const cachedBuffer = await LruMediaStore.get(filehash).catch(() => null);
        if (cachedBuffer) {
          const ab = cachedBuffer instanceof ArrayBuffer ? cachedBuffer
            : cachedBuffer?.buffer instanceof ArrayBuffer ? cachedBuffer.buffer : null;
          if (ab) return new Blob([ab], { type: mimetype });
        }
      }
    } catch {}

    try {
      const MediaBlobCache = window.MediaBlobCache || window.Store?.MediaBlobCache || window.WPP?.whatsapp?.MediaBlobCache;
      if (filehash && MediaBlobCache?.has?.(filehash)) {
        const blob = MediaBlobCache.get(filehash);
        if (blob) return blob;
      }
    } catch {}

    try {
      if (md.mediaBlob && typeof md.mediaBlob.forceToBlob === 'function') {
        try {
          const blob = md.mediaBlob.forceToBlob();
          if (blob) return blob;
        } catch (e) {
          const emsg = String(e?.message || e || '');
          if (/msgChunks|forceToBlob|Cannot read properties of undefined/i.test(emsg)) {
            try { md.mediaBlob = null; } catch {}
            return null;
          }
          throw e;
        }
      }
    } catch {}

    return null;
  }

  let dlFnName = null;

  async function downloadAnyMedia(message) {
    patchWppDownloadMedia();

    const W = window.WPP?.chat || {};
    const id = message?.id?._serialized || message?.id || message?._serialized || message;

    if (message && typeof message === 'object' && typeof message.downloadMedia === 'function') {
      const md = message.mediaData || message._mediaData || null;

      try {
        if (md?.mediaBlob && typeof md.mediaBlob.forceToBlob === 'function' && !md.mediaBlob.__wamdSafePatched) {
          const origForce = md.mediaBlob.forceToBlob.bind(md.mediaBlob);
          md.mediaBlob.forceToBlob = function () {
            try {
              return origForce();
            } catch (e) {
              const emsg = String(e?.message || e || '');
              if (/msgChunks|forceToBlob|Cannot read properties of undefined/i.test(emsg)) return null;
              throw e;
            }
          };
          md.mediaBlob.__wamdSafePatched = true;
        }
      } catch {}

      try { if (md?.mediaBlob) md.mediaBlob = null; } catch {}

      // Força uma busca real em vez de usar o que estiver em cache. O WhatsApp Web
      // pode manter na memória uma prévia em baixa resolução antes de obter o
      // original; usar esse blob salvaria imagens e vídeos com qualidade reduzida.
      // Chamar downloadMedia() novamente é barato quando o arquivo já está presente.
      await message.downloadMedia({ downloadEvenIfExpensive: true, rmrReason: 1, isUserInitiated: true });
      await new Promise(r => setTimeout(r, 250));

      let blob = await getBlobFromMessageCaches(message, id);
      if (blob) return blob;

      await new Promise(r => setTimeout(r, 400));
      blob = await getBlobFromMessageCaches(message, id);
      if (blob) return blob;

      throw new Error(T('app.semCache', { id }));
    }

    // Alternativa: a API de nível mais baixo, WPP.chat.
    if (!dlFnName) {
      if (typeof W.downloadMediaMessage === 'function') dlFnName = 'downloadMediaMessage(message)';
      else if (typeof W.downloadMedia === 'function') dlFnName = 'downloadMedia(id)';
      else if (typeof W.downloadMessage === 'function') dlFnName = 'downloadMessage(id)';
      else dlFnName = 'NONE';
    }

    if (dlFnName === 'downloadMediaMessage(message)') return await W.downloadMediaMessage(message);
    if (dlFnName === 'downloadMedia(id)') return await W.downloadMedia(id);
    if (dlFnName === 'downloadMessage(id)') return await W.downloadMessage(id);

    throw new Error(T('app.semApiMidia'));
  }

  async function safeDownloadBlob(m, { timeoutMs = 45000, retries = 1 } = {}) {
    const mid = m?.id?._serialized || m?.id || '';
    const kind = (m.type || m.mediaType || '').toLowerCase();

    for (let attempt = 1; attempt <= retries + 1; attempt++) {
      try {
        const blob = await withTimeout(downloadAnyMedia(m), timeoutMs, `downloadAnyMedia kind=${kind} id=${mid} attempt=${attempt}`);

        if (!blob || typeof blob.arrayBuffer !== 'function') throw new Error(T('app.arquivoInvalido'));
        if (typeof blob.size === 'number' && blob.size === 0) throw new Error(T('app.arquivoVazio'));

        return blob;
      } catch (e) {
        if (attempt > retries) {
          log(T('app.ignorado', { tipo: kind, erro: e?.message || e }));
        }
        if (attempt <= retries) await new Promise(r => setTimeout(r, 400));
      }
    }

    return null;
  }

  // --- Ponte de download pela extensão ---------------------------------------
  // Envia o arquivo pronto para content.js -> background.js, que o salva com
  // chrome.downloads.download(). Salvar pela extensão (e não clicando em um
  // <a download> na página) costuma evitar o aviso do Chrome "este site está tentando
  // baixar vários arquivos", que só vale para downloads iniciados pela página.
  let downloadSeq = 0;
  let downloadInProgress = false;

  // Interrupção ao fechar o popup: o content.js avisa a página quando a conexão com o popup
  // é encerrada. Atividades iniciadas pelo popup (exportação e "Carregar mais mensagens") param, a
  // menos que "Manter atividades" esteja marcado. Exportações iniciadas pelo console da
  // página não são afetadas.
  let manterAtividades = false;
  let atividadeDoPopup = false;
  let carregandoMais = false;
  let interromperAtividades = false;
  // Último progresso informado, para o popup reaberto retomar a barra de onde ela está.
  let ultimoProgresso = null;

  window.addEventListener('message', (ev) => {
    if (ev.source && ev.source !== window) return;
    const data = ev.data;
    if (!data || data.__from !== 'wamd:content' || data.type !== 'popup:fechado') return;
    if (!atividadeDoPopup || manterAtividades || interromperAtividades) return;
    if (!downloadInProgress && !carregandoMais) return;
    interromperAtividades = true;
    log(T('app.atividadeInterrompida'));
  });
  const pendingDownloads = new Map();

  // Exportação única, usada pelo popup (pela página) e pelo console da página. A guarda
  // impede duas execuções sobre as mesmas mídias, que dobrariam a carga nos servidores
  // do WhatsApp e poderiam estourar o tempo limite de vídeos grandes.
  async function executarExportacao(payload, { pelaPopup = false } = {}) {
    const { chatIds, selectedChatId, types, dateFrom, dateTo, naming, pack } = payload || {};
    const ids = Array.isArray(chatIds) ? chatIds.filter(Boolean) : (selectedChatId ? [selectedChatId] : []);
    // A guarda vem antes da validação: uma chamada sem conversas, feita durante outra
    // exportação, não pode ser lida como erro de quem acompanha a barra de progresso.
    if (downloadInProgress) return { ok: false, error: T('app.exportacaoEmAndamento'), ocupado: true };
    if (!ids.length) return { ok: false, error: T('app.semConversaSelecionada') };
    downloadInProgress = true;
    interromperAtividades = false;
    ultimoProgresso = null;
    registroRecente.length = 0;
    atividadeDoPopup = pelaPopup;
    if (pelaPopup) manterAtividades = payload?.manterAtividades === true;
    try {
      const chats = await listChats();
      const map = new Map(chats.map(c => [c.id, c.name]));
      const { from, to } = intervaloDatas(dateFrom, dateTo);
      let totalCount = 0;
      for (let i = 0; i < ids.length; i++) {
        if (interromperAtividades) break;
        const chatId = ids[i];
        const chatName = map.get(chatId) || chatId;
        if (ids.length > 1) log(T('app.conversaDe', { i: i + 1, n: ids.length, nome: chatName }));
        const res = await downloadMessages({ chatId, chatsFriendlyMap: map, types, from, to, naming, pack });
        totalCount += res?.count || 0;
      }
      if (interromperAtividades) {
        return { ok: false, error: T('app.atividadeInterrompida'), interrompida: true, data: { count: totalCount, chats: ids.length } };
      }
      return { ok: true, data: { count: totalCount, chats: ids.length } };
    } finally {
      downloadInProgress = false;
      atividadeDoPopup = false;
    }
  }

  window.addEventListener('message', (ev) => {
    // Aceita apenas mensagens da própria janela (nunca de iframes).
    if (ev.source && ev.source !== window) return;
    const { data } = ev;
    if (!data || data.__from !== 'wamd:content' || data.type !== 'wa:download:ack') return;
    const pending = pendingDownloads.get(data.id);
    if (!pending) return;
    pendingDownloads.delete(data.id);
    clearTimeout(pending.timer);
    pending.resolve(data.res);
  });

  function arrayBufferToBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    const chunkSize = 0x8000;
    let binary = '';
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
  }

  function requestDownload({ arrayBuffer, filename, mime }, { timeoutMs = 60000 } = {}) {
    return new Promise((resolve) => {
      const id = `wamd_${Date.now()}_${++downloadSeq}`;
      const base64 = arrayBufferToBase64(arrayBuffer);

      const timer = setTimeout(() => {
        pendingDownloads.delete(id);
        resolve({ ok: false, error: T('app.naoConfirmou') });
      }, timeoutMs);

      pendingDownloads.set(id, { resolve, timer });

      window.postMessage({
        __from: 'wamd:inpage',
        type: 'wa:download',
        id,
        payload: { base64, filename, mime }
      }, '*');
    });
  }

  // Um ZIP de conversa inteira chega facilmente a centenas de megabytes. O base64
  // da ponte da extensão aumenta o tamanho em um terço e exige uma única string,
  // o que ultrapassa o limite do motor JavaScript ("Invalid string length").
  // Por isso, o blob é entregue a um link na própria página. É um download
  // iniciado pela página, mas de um único arquivo, então o aviso de vários
  // downloads não se aplica. O Chrome ignora pastas no atributo download; por
  // isso, o arquivo é salvo na raiz da pasta Downloads.
  function saveBlobFromPage(blob, filename) {
    const url = URL.createObjectURL(blob);
    try {
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      a.remove();
      return { ok: true };
    } catch (e) {
      return { ok: false, error: String(e?.message || e) };
    } finally {
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    }
  }

  async function postDownload({ arrayBuffer, filename, mime }) {
    try {
      const res = await requestDownload({ arrayBuffer, filename, mime });
      if (res?.ok) return { ok: true };
      log(T('app.falhaSalvar', { arquivo: filename, erro: res?.error || T('app.erroDesconhecido') }));
      return { ok: false, error: res?.error || T('app.erroDesconhecido') };
    } catch (e) {
      log(T('app.falhaSalvar', { arquivo: filename, erro: e?.message || e }));
      return { ok: false, error: String(e?.message || e) };
    }
  }

  // --- Gerador de ZIP mínimo (STORE, sem compressão) ---
  const crcTable = (function () {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t[i] = c >>> 0;
    }
    return t;
  })();

  function crc32(buf) {
    let crc = 0 ^ (-1);
    const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
    for (let i = 0; i < bytes.length; i++) crc = (crc >>> 8) ^ crcTable[(crc ^ bytes[i]) & 0xFF];
    return (crc ^ (-1)) >>> 0;
  }

  function strToUtf8Bytes(str) { return new TextEncoder().encode(String(str).normalize('NFC')); }
  function u32(n) { const a = new Uint8Array(4); new DataView(a.buffer).setUint32(0, n >>> 0, true); return a; }
  function u16(n) { const a = new Uint8Array(2); new DataView(a.buffer).setUint16(0, n & 0xFFFF, true); return a; }

  function concat(parts) {
    let len = 0;
    for (const p of parts) len += p.length || p.byteLength || 0;
    const out = new Uint8Array(len);
    let off = 0;
    for (const p of parts) {
      const u8 = p instanceof Uint8Array ? p : new Uint8Array(p);
      out.set(u8, off);
      off += u8.length;
    }
    return out;
  }

  function writeLocalHeader(nameBytes, crc, size) {
    return concat([
      u32(0x04034b50), u16(20), u16(0x0800), u16(0), u16(0), u16(0),
      u32(crc), u32(size), u32(size), u16(nameBytes.length), u16(0), nameBytes
    ]);
  }

  function writeCentralHeader(nameBytes, crc, size, offset) {
    return concat([
      u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0),
      u32(crc), u32(size), u32(size), u16(nameBytes.length), u16(0), u16(0),
      u16(0), u16(0), u32(0), u32(offset), nameBytes
    ]);
  }

  function writeEOCD(count, cdSize, cdOffset) {
    return concat([u32(0x06054b50), u16(0), u16(0), u16(count), u16(count), u32(cdSize), u32(cdOffset), u16(0)]);
  }

  // Gerador próprio sem compressão (STORE), usado quando o fflate não está
  // disponível ou falha.
  function makeZipStore(entries) {
    const locals = [];
    const centrals = [];
    let offset = 0;

    for (const e of entries) {
      const nameBytes = strToUtf8Bytes(e.name);
      const data = e.bytes instanceof Uint8Array ? e.bytes : new Uint8Array(e.bytes);
      const crc = crc32(data);
      const header = writeLocalHeader(nameBytes, crc, data.length);
      // Cabeçalho e dados entram separados no Blob, sem cópia extra dos bytes.
      locals.push(header, data);
      centrals.push(writeCentralHeader(nameBytes, crc, data.length, offset));
      offset += header.length + data.length;
    }

    const cd = concat(centrals);
    const eocd = writeEOCD(entries.length, cd.length, offset);
    // Blob em partes: evita copiar todo o conteúdo para um único array.
    return new Blob([...locals, cd, eocd], { type: 'application/zip' });
  }

  // Formatos que já são comprimidos: recomprimir só gastaria processamento.
  const EXTENSOES_JA_COMPRIMIDAS = /\.(jpe?g|png|gif|webp|heic|avif|mp4|m4v|mov|webm|3gp|mkv|avi|ogg|opus|oga|mp3|m4a|aac|amr|zip|rar|7z|gz|bz2|xz|pdf|docx|xlsx|pptx|odt|ods|odp|apk|epub)$/i;

  // Data válida para o formato ZIP (DOS: de 1980 a 2107).
  function dataParaZip(ts) {
    const n = Number(ts);
    if (!Number.isFinite(n) || n <= 0) return null;
    const d = new Date(n * 1000);
    const ano = d.getFullYear();
    return (ano >= 1980 && ano <= 2107) ? d : null;
  }

  // ZIP com o fflate: texto e documentos comuns são comprimidos (DEFLATE);
  // mídias e formatos já comprimidos são apenas armazenados. A geração é
  // síncrona e devolve um Blob montado em partes, sem cópia extra dos dados.
  function makeZipFflate(entries, F) {
    const partes = [];
    let erro = null;
    const zip = new F.Zip((e, dados) => {
      if (e) erro = e;
      else if (dados && dados.length) partes.push(dados);
    });
    for (const e of entries) {
      const nome = String(e.name || 'arquivo').normalize('NFC');
      const dados = e.bytes instanceof Uint8Array ? e.bytes : new Uint8Array(e.bytes);
      const arquivo = EXTENSOES_JA_COMPRIMIDAS.test(nome)
        ? new F.ZipPassThrough(nome)
        : new F.ZipDeflate(nome, { level: 6 });
      const data = dataParaZip(e.ts);
      if (data) arquivo.mtime = data;
      zip.add(arquivo);
      arquivo.push(dados, true);
      if (erro) throw erro;
    }
    zip.end();
    if (erro) throw erro;
    return new Blob(partes, { type: 'application/zip' });
  }

  // Usa o fflate (inpage/vendor/fflate.js) quando disponível; caso contrário,
  // ou em caso de falha, recorre ao gerador próprio sem compressão.
  function makeZip(entries) {
    const F = window.fflate;
    if (F && typeof F.Zip === 'function' && typeof F.ZipDeflate === 'function' && typeof F.ZipPassThrough === 'function') {
      try {
        return makeZipFflate(entries, F);
      } catch (e) {
        log(T('app.compactacaoIndisponivel', { erro: e?.message || e }));
      }
    }
    return makeZipStore(entries);
  }

  // --- Fila com concorrência limitada ---
  // Executa `worker` sobre `items` com no máximo `limit` tarefas simultâneas,
  // baixando vários arquivos em paralelo sem criar trabalho ilimitado.
  async function runPool(items, worker, limit) {
    const size = Math.max(1, Math.min(Number(limit) || 4, 8));
    let cursor = 0;
    const results = new Array(items.length);

    async function runNext() {
      for (;;) {
        if (interromperAtividades) return;
        const i = cursor++;
        if (i >= items.length) return;
        results[i] = await worker(items[i], i);
      }
    }

    await Promise.all(Array.from({ length: Math.min(size, items.length) }, runNext));
    return results;
  }

  // --- Limites de salvamento ---
  // A troca de mensagens entre página e extensão aceita no máximo 64 MiB por
  // mensagem; em base64 o arquivo cresce cerca de 33%. Acima deste limite o
  // arquivo é salvo diretamente pela página.
  const LIMITE_PONTE_BYTES = 40 * 1024 * 1024;
  // Cada parte do ZIP fica abaixo de 1 GiB e de 65.000 itens (o formato ZIP
  // sem ZIP64 aceita no máximo 4 GiB e 65.535 entradas).
  const LIMITE_PARTE_ZIP_BYTES = 1024 * 1024 * 1024;
  const LIMITE_ITENS_ZIP = 65000;
  const PASTA_DOWNLOADS = 'SaveChat';

  function formatarTamanho(bytes) {
    const n = Number(bytes) || 0;
    const decimal = (valor, casas) => {
      const texto = valor.toFixed(casas);
      return idioma === 'pt-BR' ? texto.replace('.', ',') : texto;
    };
    if (n >= 1024 * 1024 * 1024) return `${decimal(n / (1024 * 1024 * 1024), 2)} GB`;
    if (n >= 1024 * 1024) return `${decimal(n / (1024 * 1024), 1)} MB`;
    if (n >= 1024) return `${Math.round(n / 1024)} KB`;
    return `${n} B`;
  }

  // --- Organização e filtros da exportação em massa ---
  // Tamanho em bytes informado pelo WhatsApp antes do download (fileLength). Quando
  // não existe, o limite de tamanho é aplicado depois do download.
  function tamanhoDeclarado(m) {
    const md = m?.mediaData || m?._mediaData || null;
    const n = Number(md?.fileLength ?? m?.fileLength);
    return Number.isFinite(n) && n > 0 ? n : null;
  }

  // Verdadeiro quando o tamanho está dentro dos limites (null = sem limite).
  function dentroDoTamanho(bytes, minBytes, maxBytes) {
    if (!Number.isFinite(bytes)) return true;
    if (minBytes != null && bytes < minBytes) return false;
    if (maxBytes != null && bytes > maxBytes) return false;
    return true;
  }

  // Impressão digital do arquivo (filehash), informada pelo WhatsApp: arquivos iguais
  // têm o mesmo valor. Sem ela, o arquivo nunca é tratado como duplicado.
  function impressaoDoArquivo(m) {
    const md = m?.mediaData || m?._mediaData || null;
    const h = md?.filehash || m?.filehash || '';
    return typeof h === 'string' ? h.trim() : '';
  }

  // Pasta por ano e mês, a partir do horário da mensagem (horário local): AAAA/MM.
  function pastaDaData(ts) {
    const d = new Date((ts || Math.floor(Date.now() / 1000)) * 1000);
    return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}`;
  }

  // Data e hora do índice (horário local): AAAA-MM-DD HH:mm:ss.
  function dataDoIndice(ts) {
    const d = new Date((ts || Math.floor(Date.now() / 1000)) * 1000);
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
  }

  // Campo de CSV: entre aspas quando preciso. Campos iniciados por = + - @ ou
  // tabulação recebem apóstrofo, para o Excel não tratá-los como fórmula.
  function escaparCampoCsv(valor, separador) {
    let texto = valor === null || valor === undefined ? '' : String(valor);
    if (/^[=+\-@\t\r]/.test(texto)) texto = `'${texto}`;
    const precisaAspas = texto.includes(separador) || /["\r\n]/.test(texto);
    return precisaAspas ? `"${texto.replace(/"/g, '""')}"` : texto;
  }

  // Conta só os arquivos de mídia de uma parte do ZIP (o índice CSV não é mídia).
  function itensDeMidia(entradas) {
    return entradas.reduce((total, entrada) => total + (entrada.ehIndice === true ? 0 : 1), 0);
  }

  // Índice da conversa: UTF-8 com BOM (acentos corretos no Excel) e quebras CRLF.
  // Separador ";" em português (padrão do Excel no Brasil) e "," nos demais idiomas.
  function montarIndiceCsv(linhas, t, idiomaCsv) {
    const separador = idiomaCsv === 'pt-BR' ? ';' : ',';
    const cabecalho = [t('csv.numero'), t('csv.arquivo'), t('csv.tipo'), t('csv.data'), t('csv.legenda'), t('csv.tamanho')];
    const corpo = [...linhas]
      .sort((a, b) => (a.numero ?? 0) - (b.numero ?? 0))
      .map((l) => [l.numero, l.arquivo, l.tipo, l.data, l.legenda, l.tamanho]);
    return '\uFEFF' + [cabecalho, ...corpo]
      .map((campos) => campos.map((c) => escaparCampoCsv(c, separador)).join(separador))
      .join('\r\n') + '\r\n';
  }

  function rotuloTipo(kind, t) {
    switch (kind) {
      case 'image': return t('tipo.imagem');
      case 'video': return t('tipo.video');
      case 'ptt': case 'audio': return t('tipo.audio');
      case 'document': return t('tipo.documento');
      case 'sticker': return t('tipo.figurinha');
      case 'link': return t('tipo.link');
      default: return t('tipo.midia');
    }
  }

  // --- Processamento em ordem com busca paralela ---
  // `preparar` roda em paralelo (até `limite` ao mesmo tempo), mas `consumir`
  // recebe os resultados estritamente na ordem dos itens. Os trabalhadores
  // nunca ficam mais que uma janela à frente do consumo, o que limita a
  // memória usada. Erros de um item não interrompem os demais.
  async function processarEmOrdem(itens, preparar, consumir, limite, registrar = () => {}) {
    const lista = Array.isArray(itens) ? itens : [];
    const concorrencia = Math.max(1, Math.min(Number(limite) || 4, 8));
    const janela = Math.max(concorrencia * 2, 4);
    const prontos = new Map();
    let proximoBuscar = 0;
    let proximoConsumir = 0;
    let esperando = [];
    const avisar = () => { const l = esperando; esperando = []; for (const w of l) w(); };
    const aguardar = () => new Promise(resolve => { esperando.push(resolve); });

    const trabalhador = async () => {
      for (;;) {
        while (!interromperAtividades && proximoBuscar < lista.length && proximoBuscar - proximoConsumir >= janela) {
          await aguardar();
        }
        if (interromperAtividades) { avisar(); return; }
        const i = proximoBuscar++;
        if (i >= lista.length) return;
        let resultado = null;
        try { resultado = await preparar(lista[i], i); }
        catch (e) { registrar(T('app.erroItem', { n: i + 1, erro: e?.message || e })); }
        prontos.set(i, resultado);
        avisar();
      }
    };

    const consumidor = async () => {
      while (proximoConsumir < lista.length) {
        if (interromperAtividades) { avisar(); break; }
        if (!prontos.has(proximoConsumir)) { await aguardar(); continue; }
        const resultado = prontos.get(proximoConsumir);
        prontos.delete(proximoConsumir);
        const i = proximoConsumir++;
        try { await consumir(resultado, i); }
        catch (e) { registrar(T('app.erroSalvarItem', { n: i + 1, erro: e?.message || e })); }
        avisar();
      }
    };

    // Enquanto o processamento roda, uma interrupção acorda quem está esperando, para que
    // ninguém fique parado à espera de um item que não virá.
    let vigiando = true;
    const vigiar = () => {
      if (!vigiando) return;
      if (interromperAtividades) avisar();
      setTimeout(vigiar, 250);
    };
    vigiar();
    try {
      await Promise.all([
        consumidor(),
        ...Array.from({ length: Math.min(concorrencia, lista.length) }, trabalhador)
      ]);
    } finally {
      vigiando = false;
    }
  }

  async function downloadMessages({ chatId, chatsFriendlyMap, types, from, to, naming, pack }) {
    await ensureReady();

    if (!chatId) {
      log(T('app.semConversa'));
      return { count: 0 };
    }

    const concurrency = Math.max(1, Math.min(Number(pack?.concurrency) || 4, 8));

    const msgs = await fetchMediaMessages({
      chatId, types, from, to,
      captureNextMessageCaption: pack?.captureNextMessageCaption !== false,
      captureReplyCaption: pack?.captureReplyCaption !== false,
      estimatedBatch: pack?.deepScan ? 1000 : 700,
      maxBatches: pack?.deepScan ? 200 : 80,
      filtros: {
        minBytes: pack?.minBytes ?? null,
        maxBytes: pack?.maxBytes ?? null,
        skipDuplicates: !!pack?.skipDuplicates
      }
    });

    if (!msgs.length) {
      log(T('app.nadaEncontrado'));
      return { count: 0 };
    }

    // msgs já chega ordenado. Essa ordem é mantida na numeração dos nomes e,
    // quando solicitado, também nos salvamentos.
    const preserveChatOrder = pack?.preserveChatOrder !== false;

    log(T('app.baixando', { n: msgs.length }));

    const chatName = chatsFriendlyMap.get(chatId) || 'Chat';
    const chatFolder = nomeDaConversa(chatName);
    const total = msgs.length;
    let processed = 0;
    let saved = 0;

    const reportProgress = () => {
      ultimoProgresso = { done: processed, total, saved };
      busSend('wa:progress', ultimoProgresso);
    };

    async function prepareEntry(m, i) {
      if (interromperAtividades) return null;
      const index = i + 1;
      const exportKind = safeRead(m, '__wamdExportKind') || (isLinkMessage(m) ? 'link' : 'media');
      const kind = (m.type || m.mediaType || '').toLowerCase();
      const ts = messageTimestamp(m) || Math.floor(Date.now() / 1000);

      let result = null;

      if (exportKind === 'link') {
        try {
          const links = extractMessageLinks(m);
          if (!links.length) throw new Error(T('app.linkSemEndereco'));
          const senderName = naming?.includeSenderName ? await resolveSenderName(m) : '';
          const primary = links[0];
          const linkPart = linkFilenamePart(primary);
          const base = `${String(index).padStart(4, '0')}_${nomeDaConversa(chatName)}`;
          const senderPart = naming?.includeSenderName && senderName ? `_${cortarPorBytes(sanitizeFilename(senderName), 60)}` : '';
          let datePart = '';
          if (naming?.useDate) {
            const d = new Date(ts * 1000);
            const pad = n => String(n).padStart(2, '0');
            const YYYY = String(d.getFullYear()), YY = YYYY.slice(-2), MM = pad(d.getMonth()+1), DD = pad(d.getDate()), HH = pad(d.getHours()), mm = pad(d.getMinutes()), ss = pad(d.getSeconds());
            const formats = {
              'YYYY-MM-DD_HH-mm-ss': `${YYYY}-${MM}-${DD}_${HH}-${mm}-${ss}`,
              'YYYY-MM-DD': `${YYYY}-${MM}-${DD}`,
              'DD-MM-YYYY_HH-mm-ss': `${DD}-${MM}-${YYYY}_${HH}-${mm}-${ss}`,
              'DD-MM-YYYY': `${DD}-${MM}-${YYYY}`,
              'YYYYMMDD_HHmmss': `${YYYY}${MM}${DD}_${HH}${mm}${ss}`,
              'YYYYMMDD': `${YYYY}${MM}${DD}`,
              'YYMMDD_HHmmss': `${YY}${MM}${DD}_${HH}${mm}${ss}`
            };
            datePart = `_${formats[naming?.dateFormat] || formats['YYYY-MM-DD_HH-mm-ss']}`;
          }
          // Nome final com no máximo 200 bytes (o limite comum é 255), mantendo o .txt.
          const filename = limitarNomeArquivo(`${base}${senderPart}${datePart}_LINK_${linkPart}.txt`);
          const text = [
            T('app.tituloLink'),
            '',
            ...links.map(url => T('app.enderecoLink', { url })),
            ''
          ].join('\r\n');
          const bytes = strToUtf8Bytes(text);
          const arrayBuffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
          result = { filename, mime: 'text/plain;charset=utf-8', arrayBuffer, bytes, ts, index, kind: 'link', legenda: '' };
        } catch (e) {
          log(T('app.erroItem', { n: index, erro: e?.message || e }));
        }
      } else if (isProbablyUnavailableByMessage(m)) {
        log(T('app.itemIndisponivel', { n: index }));
      } else {
        try {
          const blob = await safeDownloadBlob(m, { timeoutMs: getTimeoutForMedia(m), retries: 1 });
          if (!blob) {
            // safeDownloadBlob() já registrou o motivo.
          } else {
            const arrayBuffer = await blob.arrayBuffer();
            if (!dentroDoTamanho(arrayBuffer.byteLength, pack?.minBytes ?? null, pack?.maxBytes ?? null)) {
              // Item fora do limite de tamanho: não é salvo. Como o tamanho só é conhecido
              // depois do download, a numeração deste item fica como lacuna.
              log(T('app.ignoradoTamanho', { tamanho: formatarTamanho(arrayBuffer.byteLength), arquivo: String(index).padStart(4, '0') }));
            } else {
              const mime = blob.type || m.mimetype || 'application/octet-stream';
              const senderName = naming?.includeSenderName ? await resolveSenderName(m) : '';
              const caption = m.__wamdCaption || getOwnMediaCaption(m) || '';
              const filename = makeFilename({
                chatName, senderName, ts, index, mime,
                caption, extHint: '', naming, message: m, kind
              });
              result = { filename, mime, arrayBuffer, bytes: new Uint8Array(arrayBuffer), ts, index, kind, legenda: caption };
            }
          }
        } catch (e) {
          log(T('app.erroItem', { n: index, erro: e?.message || e }));
        }
      }

      processed++;
      reportProgress();
      return result;
    }

    const pastaBase = `${PASTA_DOWNLOADS}/${chatFolder}`;
    // Pasta de cada item: a da conversa, ou AAAA/MM dentro dela, quando solicitado.
    const pastaDoItem = (entry) => (pack?.byYearMonth ? `${pastaBase}/${pastaDaData(entry.ts)}` : pastaBase);

    // Linhas do índice da conversa: uma por item salvo.
    const linhasIndice = [];
    const registrarLinha = (entry) => {
      linhasIndice.push({
        numero: entry.index,
        arquivo: entry.filename,
        tipo: rotuloTipo(entry.kind, T),
        data: dataDoIndice(entry.ts),
        legenda: entry.legenda || '',
        tamanho: entry.bytes?.length ?? 0
      });
    };

    // Salva um arquivo individual. Acima do limite de mensagens da extensão, o
    // arquivo é salvo diretamente pela página (na raiz de Downloads, com o nome da
    // conversa no início para continuar identificável).
    const salvarIndividual = async (entry) => {
      const tamanho = entry.arrayBuffer?.byteLength || 0;
      if (tamanho > LIMITE_PONTE_BYTES) {
        log(T('app.arquivoGrande', { tamanho: formatarTamanho(tamanho), arquivo: entry.filename }));
        const res = saveBlobFromPage(new Blob([entry.arrayBuffer], { type: entry.mime || 'application/octet-stream' }), limitarNomeArquivo(`${chatFolder}_${entry.filename}`));
        if (!res.ok) log(T('app.falhaSalvar', { arquivo: entry.filename, erro: res.error }));
        return res.ok;
      }
      const ack = await postDownload({ arrayBuffer: entry.arrayBuffer, filename: `${pastaDoItem(entry)}/${entry.filename}`, mime: entry.mime });
      return !!ack?.ok;
    };

    if (pack?.saveAsZip) {
      // O ZIP é montado em partes, na ordem da conversa. Cada parte respeita os
      // limites do formato ZIP sem ZIP64 e é salva assim que fica cheia, para
      // que a memória nunca precise guardar a conversa inteira de uma vez.
      let parte = [];
      let bytesParte = 0;
      let numeroParte = 0;
      let itensNoZip = 0;

      const fecharParte = async (ultima) => {
        if (!parte.length) return;
        numeroParte++;
        const sufixo = (ultima && numeroParte === 1) ? '' : `_parte${String(numeroParte).padStart(2, '0')}`;
        const zipName = `${chatFolder}_SaveChat${sufixo}.zip`;
        log(T('app.gerandoZip', { zip: zipName, tamanho: formatarTamanho(bytesParte) }));
        const blob = makeZip(parte);
        const res = saveBlobFromPage(blob, zipName);
        if (res.ok) itensNoZip += itensDeMidia(parte);
        else log(T('app.falhaSalvar', { arquivo: zipName, erro: res.error }));
        parte = [];
        bytesParte = 0;
      };

      await processarEmOrdem(msgs, prepareEntry, async (entry) => {
        if (!entry) return;
        const tamanho = entry.bytes?.length || 0;
        if (parte.length && (bytesParte + tamanho > LIMITE_PARTE_ZIP_BYTES || parte.length >= LIMITE_ITENS_ZIP)) {
          await fecharParte(false);
        }
        parte.push({ name: pack?.byYearMonth ? `${pastaDaData(entry.ts)}/${entry.filename}` : entry.filename, bytes: entry.bytes, ts: entry.ts });
        registrarLinha(entry);
        bytesParte += tamanho;
      }, concurrency, log);
      // Interrompida: a parte em montagem e o índice não são salvos.
      if (interromperAtividades) return { count: itensNoZip, zip: true, interrompida: true };
      if (pack?.indexCsv && linhasIndice.length) {
        parte.push({ name: `${chatFolder}_indice.csv`, bytes: strToUtf8Bytes(montarIndiceCsv(linhasIndice, T, idioma)), ts: 0, ehIndice: true });
      }
      await fecharParte(true);

      if (!numeroParte) {
        log(T('app.nenhumItem'));
        return { count: 0, zip: true };
      }
      saved = itensNoZip;
      log(T('app.concluidoZip', { s: saved, t: total, p: numeroParte }));
      return { count: saved, zip: true };
    }

    if (preserveChatOrder) {
      // A busca e a descriptografia continuam paralelas, mas os salvamentos
      // acontecem um a um, na ordem da conversa (janela deslizante limitada).
      await processarEmOrdem(msgs, prepareEntry, async (entry) => {
        if (!entry) return;
        if (await salvarIndividual(entry)) { saved++; registrarLinha(entry); }
        reportProgress();
      }, concurrency, log);
    } else {
      await runPool(msgs, async (m, i) => {
        let entry = null;
        try { entry = await prepareEntry(m, i); }
        catch (e) { log(T('app.erroItem', { n: i + 1, erro: e?.message || e })); }
        if (!entry) return;
        if (await salvarIndividual(entry)) { saved++; registrarLinha(entry); }
        reportProgress();
      }, concurrency);
    }

    if (pack?.indexCsv && !pack?.saveAsZip && linhasIndice.length && !interromperAtividades) {
      const nomeIndice = `${chatFolder}_indice.csv`;
      const csv = strToUtf8Bytes(montarIndiceCsv(linhasIndice, T, idioma));
      const ack = await postDownload({
        arrayBuffer: csv.buffer.slice(csv.byteOffset, csv.byteOffset + csv.byteLength),
        filename: `${pastaBase}/${nomeIndice}`,
        mime: 'text/csv;charset=utf-8'
      });
      if (ack?.ok) log(T('app.indiceSalvo', { arquivo: nomeIndice, n: linhasIndice.length }));
    }

    log(T('app.concluido', { s: saved, t: total }));
    return { count: saved };
  }

  // --- Tratamento de comandos (popup -> content.js -> aqui) ---
  window.addEventListener('message', async (ev) => {
    if (ev.source && ev.source !== window) return;
    const { data } = ev;
    if (!data || data.__from !== 'wamd:inpage' || data.type !== 'popup:cmd') return;

    const { cmd, payload } = data;
    definirIdioma(payload?.idioma);

    try {
      if (cmd === 'listChats') {
        const list = await listChats();
        window.postMessage({ __from: 'wamd:inpage', type: 'inpage:resp', cmd, payload: list }, '*');
        return;
      }

      if (cmd === 'getStats') {
        const { selectedChatId } = payload || {};
        if (!selectedChatId) {
          window.postMessage({ __from: 'wamd:inpage', type: 'inpage:error', cmd, error: T('app.semConversaInformada') }, '*');
          return;
        }
        const stats = await getChatStats(selectedChatId);
        window.postMessage({ __from: 'wamd:inpage', type: 'inpage:resp', cmd, payload: stats }, '*');
        return;
      }

      if (cmd === 'loadMore') {
        const { selectedChatId } = payload || {};
        if (!selectedChatId) {
          window.postMessage({ __from: 'wamd:inpage', type: 'inpage:error', cmd, error: T('app.semConversaInformada') }, '*');
          return;
        }
        if (!downloadInProgress) {
          atividadeDoPopup = true;
          interromperAtividades = false;
          manterAtividades = payload?.manterAtividades === true;
        }
        let result;
        try {
          result = await loadMoreMessages(selectedChatId);
        } finally {
          if (!downloadInProgress) atividadeDoPopup = false;
        }
        if (interromperAtividades && !downloadInProgress) result = { ...result, fim: true, interrompida: true };
        window.postMessage({ __from: 'wamd:inpage', type: 'inpage:resp', cmd, payload: result }, '*');
        return;
      }

      // Popup reaberto: informa se há uma exportação em andamento, o progresso e o registro recente.
      if (cmd === 'estado') {
        const estado = {
          exportando: downloadInProgress,
          progresso: downloadInProgress && ultimoProgresso ? { ...ultimoProgresso } : null,
          registro: downloadInProgress ? registroRecente.map((r) => ({ ...r })) : []
        };
        window.postMessage({ __from: 'wamd:inpage', type: 'inpage:resp', cmd, payload: estado }, '*');
        return;
      }

      // "Manter atividades" foi marcado ou desmarcado no popup durante uma atividade.
      if (cmd === 'manterAtividades') {
        manterAtividades = payload?.valor === true;
        return;
      }

      if (cmd === 'download') {
        // Confirma ao popup que o comando chegou (sem isso, a barra de progresso é fechada).
        window.postMessage({ __from: 'wamd:inpage', type: 'inpage:ack', cmd }, '*');
        const resultado = await executarExportacao(payload, { pelaPopup: true });
        if (resultado.ok) {
          window.postMessage({ __from: 'wamd:inpage', type: 'inpage:resp', cmd, payload: resultado.data }, '*');
        } else {
          window.postMessage({ __from: 'wamd:inpage', type: 'inpage:error', cmd, error: resultado.error, ocupado: resultado.ocupado === true }, '*');
        }
        return;
      }

      window.postMessage({ __from: 'wamd:inpage', type: 'inpage:error', cmd, error: T('app.comandoDesconhecido') }, '*');
    } catch (e) {
      window.postMessage({ __from: 'wamd:inpage', type: 'inpage:error', cmd, error: String(e?.message || e) }, '*');
    }
  });

  // Canal direto opcional, para uso pelo console de desenvolvedor da própria
  // página, sem passar pelo content.js.
  window.__WAMD_DIRECT_CMD = async (cmd, payload) => {
    try {
      definirIdioma(payload?.idioma);
      if (cmd === 'listChats') {
        return { ok: true, data: await listChats() };
      }

      if (cmd === 'download') {
        let resultado;
        try {
          resultado = await executarExportacao(payload);
        } catch (e) {
          resultado = { ok: false, error: String(e?.message || e) };
        }
        // Informa também o popup, para que a barra de progresso feche se a exportação
        // tiver sido iniciada pelo console da página (inclusive quando ela falha).
        if (resultado.ok) window.postMessage({ __from: 'wamd:inpage', type: 'inpage:resp', cmd, payload: resultado.data }, '*');
        else window.postMessage({ __from: 'wamd:inpage', type: 'inpage:error', cmd, error: resultado.error, ocupado: resultado.ocupado === true }, '*');
        return resultado;
      }

      return { ok: false, error: T('app.comandoDesconhecido') };
    } catch (e) {
      return { ok: false, error: String(e?.message || e) };
    }
  };

  // Exposição das funções internas apenas para os testes automatizados
  // (npm test). Na página real do WhatsApp Web esta marca nunca existe.
  if (window.__WAMD_MODO_TESTE__ === true) {
    window.__WAMD_INTERNO__ = Object.freeze({
      APP_VERSION,
      sanitizeFilename, makeFilename, resolveExt, extFromMime,
      normalizeLinkCandidate, addUrlsFromText, addUrlsFromObject, extractMessageLinks, isLinkMessage,
      getOwnMediaCaption, pareceDadosBase64, attachRecoveredCaptions, isPlainTextMessage, isMediaMessage,
      compareMessages, messageTimestamp, messageStanzaId, replyTargetsMedia,
      dayRangeToEpochSeconds, intervaloDatas, withinRange,
      processarEmOrdem, runPool, makeZip, makeZipStore, crc32, formatarTamanho,
      ehBotaoMensagensAntigas, localizarListaMensagens, loadMoreMessages, medirMensagensCarregadas, aguardarConversaAberta,
      mesmaConversa, conversaEstaAtiva,
      LIMITE_PONTE_BYTES, LIMITE_PARTE_ZIP_BYTES, LIMITE_ITENS_ZIP, PASTA_DOWNLOADS,
      tamanhoDeclarado, dentroDoTamanho, impressaoDoArquivo, pastaDaData, dataDoIndice,
      bytesUtf8, cortarPorBytes, limitarNomeArquivo, nomeDaConversa, itensDeMidia,
      definirInterrupcao: (valor) => { interromperAtividades = valor === true; },
      escaparCampoCsv, montarIndiceCsv, rotuloTipo, definirIdioma, getIdioma: () => idioma,
      fetchMediaMessages, aguardarConversaCarregada, getChatStats
    });
  }
})();
