// main.js - construção e teste do autômato a partir de palavras

let estados = [];
let palavrasRegistradas = [];
let palavrasTestadas = []; // agora é array de objetos { palavra, resultado }

// criar estado
function criarEstado(id){
  return { id: id, transicoes: {}, final: false };
}

// inicializar autômato vazio
function inicializarAutomato(){
  estados = [ criarEstado('q0') ];
  atualizarTabela();
  atualizarChips();
  atualizarChipsTestadas();
}

// buscar estado por id
function buscarEstado(id){
  return estados.find(s => s.id === id);
}

// adicionar palavra ao autômato
function adicionarPalavra(palavra){
  if (!palavra) return;
  let atual = estados[0];
  for (let i=0;i<palavra.length;i++){
    const c = palavra[i];
    if (!/^[a-z]$/.test(c)) continue;
    if (atual.transicoes[c]){
      const proximoId = atual.transicoes[c];
      atual = buscarEstado(proximoId);
    } else {
      const novoId = 'q' + estados.length;
      const novo = criarEstado(novoId);
      estados.push(novo);
      atual.transicoes[c] = novoId;
      atual = novo;
    }
  }
  atual.final = true;
}

// adicionar várias palavras do input
function adicionarPalavrasDoInput(texto){
  if (!texto) return;
  const lista = texto.split(/[,\s]+/).map(s => s.trim()).filter(s => s.length > 0);

  for (const p of lista){
    adicionarPalavra(p);
    registrarPalavra(p);
  }
  atualizarTabela();
  atualizarChips();
  limparInputAdicionar();
}

// registrar palavra adicionada
function registrarPalavra(p){
  if (!palavrasRegistradas.includes(p)) palavrasRegistradas.push(p);
}

// remover palavra registrada e reconstruir autômato
function removerPalavraRegistrada(palavra){
  palavrasRegistradas = palavrasRegistradas.filter(p=>p!==palavra);
  reconstruirAutomato();
  atualizarChips();
}

// reconstruir autômato do zero
function reconstruirAutomato(){
  estados = [ criarEstado('q0') ];
  for (const p of palavrasRegistradas){
    adicionarPalavra(p);
  }
  atualizarTabela();
}

// atualizar chips de palavras adicionadas
function atualizarChips(){
  const cont = document.getElementById('palavrasAdicionadas');
  cont.innerHTML = '';
  for (const p of palavrasRegistradas){
    const d = document.createElement('div');
    d.className = 'chip';
    d.textContent = p;
    const btn = document.createElement('button');
    btn.className = 'remover';
    btn.textContent = '✕';
    btn.title = 'Remover palavra';
    btn.onclick = ()=> removerPalavraRegistrada(p);
    d.appendChild(btn);
    cont.appendChild(d);
  }
  if (palavrasRegistradas.length===0){
    cont.innerHTML = '<p class="muted">Nenhuma palavra cadastrada.</p>';
  }
}

// registrar palavra testada
function registrarPalavraTestada(palavra){
  if (!palavra) return;

  // testa palavra e obtém resultado
  let resultado = "rejeitado";
  let atual = estados[0];
  let aceita = true;

  for (let i=0; i<palavra.length; i++){
    const c = palavra[i];
    if (!/^[a-z]$/.test(c) || !atual.transicoes[c]){
      aceita = false;
      break;
    }
    atual = buscarEstado(atual.transicoes[c]);
  }
  if (aceita && atual.final) resultado = "reconhecido";

  // adiciona se não existir
  if (!palavrasTestadas.find(p => p.palavra === palavra)){
    palavrasTestadas.push({ palavra, resultado });
  }

  atualizarChipsTestadas();
}

// remover palavra testada
function removerPalavraTestada(p){
  palavrasTestadas = palavrasTestadas.filter(w => w.palavra !== p.palavra);
  atualizarChipsTestadas();
}

// atualizar chips de palavras testadas
function atualizarChipsTestadas(){
  const cont = document.getElementById('palavrasTestadas');
  cont.innerHTML = '';

  for (const p of palavrasTestadas){
    const d = document.createElement('div');
    d.className = 'chip ' + (p.resultado === 'reconhecido' ? 'verde' : 'vermelho');
    d.textContent = p.palavra;
    const btn = document.createElement('button');
    btn.className = 'remover';
    btn.textContent = '✕';
    btn.title = 'Remover palavra testada';
    btn.onclick = () => removerPalavraTestada(p);
    d.appendChild(btn);
    cont.appendChild(d);
  }

  if (palavrasTestadas.length === 0){
    cont.innerHTML = '<p class="muted">Nenhuma palavra testada.</p>';
  }
}

// atualizar tabela
function atualizarTabela(){
  const container = document.getElementById('tabelaContainer');
  if (estados.length===0){
    container.innerHTML = '<p class="muted">Nenhuma palavra adicionada.</p>';
    return;
  }
  const letras = Array.from({length:26}, (_,i)=> String.fromCharCode(97+i));
  let html = '<table id="tabAutomato" class="tab-tabela"><thead><tr><th>Estado</th>';
  for (const l of letras) html += '<th class="pequeno">'+l+'</th>';
  html += '</tr></thead><tbody>';
  for (let i=0;i<estados.length;i++){
    const s = estados[i];
    const classes = [];
    if (i===0) classes.push('estado-inicial');
    if (s.final) classes.push('estado-final');
    html += '<tr id="'+s.id+'" class="'+classes.join(' ')+'">';
    const nomeEstado = (s.final ? '*'+s.id : s.id);
    html += '<td class="nome-estado">'+nomeEstado+'</td>';
    for (const l of letras){
      const destino = s.transicoes[l] ? s.transicoes[l] : '-';
      html += '<td>'+destino+'</td>';
    }
    html += '</tr>';
  }
  html += '</tbody></table>';
  container.innerHTML = html;
}

// testar palavra
function testarPalavra(palavra){
  if (!palavra){
    mostrarResultadoTeste('Digite uma palavra para testar.', 'muted');
    return;
  }
  let atual = estados[0];
  for (let i=0;i<palavra.length;i++){
    const c = palavra[i];
    if (!/^[a-z]$/.test(c)){
      mostrarResultadoTeste('Símbolo inválido: "'+c+'" (use apenas letras minúsculas)', 'danger');
      return;
    }
    const proximoId = atual.transicoes[c];
    if (!proximoId){
      mostrarResultadoTeste('REJEITADO — transição faltando em '+atual.id+' para "'+c+'".', 'rejeitado');
      return;
    }
    atual = buscarEstado(proximoId);
  }
  if (atual && atual.final){
    mostrarResultadoTeste('RECONHECIDO — palavra aceita (estado final: '+atual.id+').', 'reconhecido');
  } else {
    mostrarResultadoTeste('REJEITADO — não terminou em estado final ('+(atual?atual.id:'ERRO')+').', 'rejeitado');
  }
}

// exibir resultado
function mostrarResultadoTeste(texto, tipo){
  const el = document.getElementById('resultadoTeste');
  el.textContent = texto;
  el.className = 'resultado';
  if (tipo==='reconhecido') el.classList.add('reconhecido');
  if (tipo==='rejeitado') el.classList.add('rejeitado');
  if (tipo==='danger') el.classList.add('danger');
}

// limpar input
function limparInputAdicionar(){
  document.getElementById('inputAdicionar').value = '';
}

// apagar tabela
function apagarTabela(){
  inicializarAutomato();
  palavrasRegistradas = [];
  palavrasTestadas = [];
  atualizarChips();
  atualizarChipsTestadas();
  mostrarResultadoTeste('Tabela apagada. Autômato reiniciado.', 'muted');
}

// destaque progressivo durante digitação
function verificarDigitacaoSimboloPorSimbolo(palavra){
  const tabela = document.getElementById('tabAutomato');
  if (!tabela) return;

  tabela.querySelectorAll('tr').forEach(tr => tr.classList.remove('verde','vermelho'));
  const input = document.getElementById('inputTestar');
  const container = input.parentNode;
  container.style.position = 'relative';

  let atual = estados[0];
  let resultadoHTML = '';
  let valido = true;

  for (let i=0; i<palavra.length; i++){
    const c = palavra[i];

    if (!/^[a-z]$/.test(c)){
      resultadoHTML += `<span style="color:red;">${c}</span>`;
      valido = false;
      continue;
    }

    const proximoId = atual.transicoes[c];
    if (proximoId){
      resultadoHTML += `<span style="color:green;">${c}</span>`;
      document.getElementById(atual.id)?.classList.add('verde');
      atual = buscarEstado(proximoId);
    } else {
      resultadoHTML += `<span style="color:red;">${c}</span>`;
      document.getElementById(atual.id)?.classList.add('vermelho');
      valido = false;
    }
  }

  // overlay
  let overlay = document.getElementById('overlayInput');
  if (!overlay){
    overlay = document.createElement('div');
    overlay.id = 'overlayInput';
    overlay.style.position = 'absolute';
    overlay.style.pointerEvents = 'none';
    overlay.style.top = '0';
    overlay.style.left = '0';
    overlay.style.width = '100%';
    overlay.style.height = '100%';
    overlay.style.fontSize = window.getComputedStyle(input).fontSize;
    overlay.style.fontFamily = window.getComputedStyle(input).fontFamily;
    overlay.style.lineHeight = window.getComputedStyle(input).lineHeight;
    overlay.style.padding = window.getComputedStyle(input).padding;
    overlay.style.whiteSpace = 'pre';
    overlay.style.zIndex = '10';
    container.appendChild(overlay);
  }
  overlay.innerHTML = resultadoHTML;

  if (valido && atual.final){
    document.getElementById(atual.id)?.classList.add('verde');
  }
}

// eventos do DOM
document.addEventListener('DOMContentLoaded', function(){
  const btnAdicionar = document.getElementById('btnAdicionar');
  const inputAdicionar = document.getElementById('inputAdicionar');
  const btnTestar = document.getElementById('btnTestar');
  const inputTestar = document.getElementById('inputTestar');
  const btnApagar = document.getElementById('btnApagar');

  btnAdicionar.addEventListener('click', function(){
    const val = inputAdicionar.value.trim();
    adicionarPalavrasDoInput(val);
  });

  inputAdicionar.addEventListener('keydown', function(e){
    if (e.key==='Enter'){
      e.preventDefault();
      adicionarPalavrasDoInput(this.value.trim());
    }
  });

  btnTestar.addEventListener('click', function(){
    const val = inputTestar.value.trim();
    if(val) registrarPalavraTestada(val);
    testarPalavra(val);
  });

  inputTestar.addEventListener('input', function(){
    verificarDigitacaoSimboloPorSimbolo(this.value.trim());
  });

  inputTestar.addEventListener('keydown', function(e){
    if (e.key==='Enter'){
      e.preventDefault();
      const val = inputTestar.value.trim();
      if(val) registrarPalavraTestada(val);
      testarPalavra(val);
    }
  });

  btnApagar.addEventListener('click', function(){
    if (confirm('Apagar toda a tabela e reiniciar o autômato?')){
      apagarTabela();
    }
  });

  inicializarAutomato();
});
