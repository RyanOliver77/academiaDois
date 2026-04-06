  // ---------- MODELO DE DOMÍNIO (Paradigma Orientado a Objetos + aspectos funcionais) ----------
  class Aluno {
    constructor(id, nome, idade, altura, pesoInicial, historicoPesos = [], treinos = []) {
        this.id = id;
        this.nome = nome;
        this.idade = idade;
        this.altura = altura;   // em metros
        this.pesoAtual = pesoInicial;
        this.historicoPesos = historicoPesos; // [{data, peso}]
        this.treinos = treinos; // [{exercicio, carga, repeticoes, data}]
        this.dataCriacao = new Date().toISOString();
    }

    calcularIMC() {
        if (this.altura <= 0) return 0;
        return this.pesoAtual / (this.altura * this.altura);
    }

    getClassificacaoIMC() {
        const imc = this.calcularIMC();
        if (imc < 18.5) return "Abaixo do peso";
        if (imc < 25) return "Peso normal";
        if (imc < 30) return "Sobrepeso";
        return "Obesidade";
    }

    registrarNovoPeso(novoPeso) {
        const registro = { data: new Date().toLocaleString(), peso: novoPeso, imc: (novoPeso / (this.altura * this.altura)).toFixed(2) };
        this.historicoPesos.push(registro);
        this.pesoAtual = novoPeso;
        // log ético: informar mudança de peso (consentimento implícito pelo uso)
        adicionarLog(`📊 [EVOLUÇÃO] Aluno ${this.nome} atualizou peso para ${novoPeso}kg - IMC: ${registro.imc}`, "info");
    }

    adicionarTreino(exercicio, carga, repeticoes) {
        const novoTreino = {
            id: crypto.randomUUID ? crypto.randomUUID() : Date.now() + Math.random(),
            exercicio,
            carga: parseFloat(carga),
            repeticoes: parseInt(repeticoes),
            data: new Date().toLocaleString()
        };
        this.treinos.push(novoTreino);
        adicionarLog(`🏋️ [TREINO] ${this.nome} - ${exercicio} | ${carga}kg x ${repeticoes} reps`, "info");
        return novoTreino;
    }

    getHistoricoCargaMedia() {
        if (this.treinos.length === 0) return 0;
        const soma = this.treinos.reduce((acc, t) => acc + t.carga, 0);
        return (soma / this.treinos.length).toFixed(1);
    }
}

// ---------- ESTADO GLOBAL (simulando repositório) ----------
let alunos = [];
let proximoId = 1;
let alunoSelecionado = null;      // objeto Aluno atual

// Elementos DOM
const listaDiv = document.getElementById("listaAlunosContainer");
const alunoInfoDiv = document.getElementById("alunoSelecionadoInfo");
const treinoArea = document.getElementById("treinoArea");
const treinosListaDiv = document.getElementById("treinosLista");
const evolucaoDiv = document.getElementById("evolucaoIMC");
const cargaHistoricoDiv = document.getElementById("cargaHistorico");
const logPanel = document.getElementById("logPanel");

// Função para adicionar logs (simulando monitoramento ético e pipeline)
function adicionarLog(mensagem, tipo = "info") {
    const logEntry = document.createElement("div");
    const timestamp = new Date().toLocaleTimeString();
    let icono = "🔹";
    if (tipo === "deploy") icono = "🚀";
    if (tipo === "erro") icono = "⚠️";
    if (tipo === "audit") icono = "🛡️";
    logEntry.innerHTML = `${icono} [${timestamp}] ${mensagem}`;
    logPanel.appendChild(logEntry);
    logPanel.scrollTop = logPanel.scrollHeight;
    // limite de logs (boa prática)
    while (logPanel.children.length > 35) logPanel.removeChild(logPanel.firstChild);
}

// Persistência local simulada (sessionStorage) - evolução e dados não persistentes porém demonstra ciclo
function salvarDadosLocal() {
    const dadosParaSalvar = alunos.map(a => ({
        id: a.id, nome: a.nome, idade: a.idade, altura: a.altura, pesoAtual: a.pesoAtual,
        historicoPesos: a.historicoPesos, treinos: a.treinos, dataCriacao: a.dataCriacao
    }));
    sessionStorage.setItem("fitflow_alunos", JSON.stringify(dadosParaSalvar));
    sessionStorage.setItem("fitflow_nextId", proximoId);
    adicionarLog("💾 Dados salvos localmente (simulando estado da aplicação)", "audit");
}

function carregarDadosLocal() {
    const dados = sessionStorage.getItem("fitflow_alunos");
    if (dados) {
        const parsed = JSON.parse(dados);
        alunos = parsed.map(al => {
            const a = new Aluno(al.id, al.nome, al.idade, al.altura, al.pesoAtual, al.historicoPesos || [], al.treinos || []);
            return a;
        });
        proximoId = parseInt(sessionStorage.getItem("fitflow_nextId")) || alunos.length + 1;
        renderizarListaAlunos();
        adicionarLog("🔄 Dados restaurados da sessão (ciclo de vida iterativo)", "info");
    } else {
        // Dados de exemplo para demonstração ética e evolução
        const alunoExemplo = new Aluno(proximoId++, "Carlos Mendes", 28, 1.78, 82.5, [], []);
        alunoExemplo.adicionarTreino("Leg Press", 120, 12);
        alunoExemplo.adicionarTreino("Supino reto", 60, 10);
        alunoExemplo.registrarNovoPeso(81.2);
        alunos.push(alunoExemplo);
        renderizarListaAlunos();
        adicionarLog("📌 Dados iniciais de demonstração carregados (Carlos Mendes)", "info");
    }
}

function renderizarListaAlunos() {
    if (alunos.length === 0) {
        listaDiv.innerHTML = '<div style="color: #94a3b8; text-align: center;">Nenhum aluno cadastrado</div>';
        return;
    }
    listaDiv.innerHTML = "";
    alunos.forEach(aluno => {
        const divItem = document.createElement("div");
        divItem.className = "student-item";
        divItem.innerHTML = `
            <div class="student-name">${aluno.nome}</div>
            <div class="student-detail">IMC atual: ${aluno.calcularIMC().toFixed(1)} | ${aluno.getClassificacaoIMC()}</div>
            <div class="student-detail">🎯 ${aluno.treinos.length} exercícios registrados</div>
        `;
        divItem.addEventListener("click", (e) => {
            e.stopPropagation();
            selecionarAluno(aluno.id);
        });
        listaDiv.appendChild(divItem);
    });
}

function selecionarAluno(id) {
    const aluno = alunos.find(a => a.id === id);
    if (!aluno) return;
    alunoSelecionado = aluno;
    alunoInfoDiv.innerHTML = `<strong>✅ Aluno selecionado: ${aluno.nome}</strong> (Idade ${aluno.idade} anos | Altura ${aluno.altura}m | Peso ${aluno.pesoAtual}kg)`;
    treinoArea.style.display = "block";
    atualizarPainelTreinos();
    atualizarEvolucaoUI();
    adicionarLog(`👤 Selecionado aluno ID ${aluno.id} - ${aluno.nome} (conforme LGPD, acesso autorizado)`, "audit");
}

function atualizarPainelTreinos() {
    if (!alunoSelecionado) return;
    if (alunoSelecionado.treinos.length === 0) {
        treinosListaDiv.innerHTML = "<div style='color:#64748b;'>Nenhum exercício cadastrado. Adicione acima.</div>";
        return;
    }
    treinosListaDiv.innerHTML = "";
    alunoSelecionado.treinos.forEach((treino, idx) => {
        const card = document.createElement("div");
        card.className = "treino-card";
        card.innerHTML = `
            <strong>🏋️ ${treino.exercicio}</strong><br>
            Carga: ${treino.carga} kg | Reps: ${treino.repeticoes} <br>
            <span style="font-size:0.7rem;">📅 ${treino.data}</span>
            <button data-idx="${idx}" class="btn-remover-treino" style="background:#c2410c; padding: 0.2rem 0.8rem; float:right; margin-top:-20px;">🗑️</button>
        `;
        treinosListaDiv.appendChild(card);
    });
    document.querySelectorAll(".btn-remover-treino").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const idx = parseInt(btn.getAttribute("data-idx"));
            if (!isNaN(idx) && alunoSelecionado) {
                const removido = alunoSelecionado.treinos.splice(idx, 1)[0];
                adicionarLog(`⚠️ [TREINO REMOVIDO] ${removido.exercicio} de ${alunoSelecionado.nome}`, "info");
                atualizarPainelTreinos();
                atualizarEvolucaoUI();
                salvarDadosLocal();
            }
        });
    });
}

function atualizarEvolucaoUI() {
    if (!alunoSelecionado) return;
    const imcAtual = alunoSelecionado.calcularIMC().toFixed(2);
    const classificacao = alunoSelecionado.getClassificacaoIMC();
    let htmlIMC = `<strong>IMC atual: ${imcAtual}</strong> (${classificacao})<br>`;
    if (alunoSelecionado.historicoPesos.length > 0) {
        htmlIMC += `<strong>📉 Evolução de peso:</strong><br>`;
        alunoSelecionado.historicoPesos.slice(-4).forEach(reg => {
            htmlIMC += `• ${reg.data} → ${reg.peso}kg (IMC ${reg.imc})<br>`;
        });
    }
    evolucaoDiv.innerHTML = htmlIMC;

    const cargaMedia = alunoSelecionado.getHistoricoCargaMedia();
    let cargaHtml = `<strong>🏋️ Carga média registrada: ${cargaMedia} kg</strong><br>`;
    if (alunoSelecionado.treinos.length > 0) {
        const ultimos = alunoSelecionado.treinos.slice(-3);
        cargaHtml += `Últimos exercícios: ${ultimos.map(t => `${t.exercicio} (${t.carga}kg)`).join(', ')}`;
    } else {
        cargaHtml += `Nenhum treino registrado ainda.`;
    }
    cargaHistoricoDiv.innerHTML = cargaHtml;
}

// Handlers de ações
document.getElementById("btnCadastrar").addEventListener("click", () => {
    const nome = document.getElementById("nomeAluno").value.trim();
    const idade = parseInt(document.getElementById("idadeAluno").value);
    const altura = parseFloat(document.getElementById("alturaAluno").value);
    const peso = parseFloat(document.getElementById("pesoAluno").value);
    if (!nome || isNaN(idade) || isNaN(altura) || isNaN(peso) || idade < 12 || altura < 0.5 || peso < 10) {
        adicionarLog("❌ Erro de validação: preencha todos os campos corretamente (nome, idade>11, altura>0.5, peso>10)", "erro");
        return;
    }
    const novoAluno = new Aluno(proximoId++, nome, idade, altura, peso, [], []);
    alunos.push(novoAluno);
    renderizarListaAlunos();
    salvarDadosLocal();
    document.getElementById("nomeAluno").value = "";
    document.getElementById("idadeAluno").value = "";
    document.getElementById("alturaAluno").value = "";
    document.getElementById("pesoAluno").value = "";
    adicionarLog(`✅ [CADASTRO] Aluno ${nome} criado com sucesso (Respeito à LGPD - dados mínimos)`, "audit");
    // Aspecto ético: consentimento é implícito no ato do cadastro
});

document.getElementById("btnAddTreino").addEventListener("click", () => {
    if (!alunoSelecionado) {
        adicionarLog("⚠️ Selecione um aluno antes de adicionar treino.", "erro");
        return;
    }
    const exercicio = document.getElementById("exercicioNome").value.trim();
    const carga = parseFloat(document.getElementById("cargaKg").value);
    const repeticoes = parseInt(document.getElementById("repeticoes").value);
    if (!exercicio || isNaN(carga) || isNaN(repeticoes) || carga <= 0 || repeticoes <= 0) {
        adicionarLog("❌ Preencha exercício, carga >0 e repetições >0", "erro");
        return;
    }
    alunoSelecionado.adicionarTreino(exercicio, carga, repeticoes);
    atualizarPainelTreinos();
    atualizarEvolucaoUI();
    salvarDadosLocal();
    document.getElementById("exercicioNome").value = "";
    document.getElementById("cargaKg").value = "";
    document.getElementById("repeticoes").value = "";
});

document.getElementById("btnRegistrarPeso").addEventListener("click", () => {
    if (!alunoSelecionado) {
        adicionarLog("Selecione um aluno para registrar novo peso.", "erro");
        return;
    }
    let novoPeso = prompt(`Digite o novo peso (kg) para ${alunoSelecionado.nome}:`, alunoSelecionado.pesoAtual);
    if (novoPeso !== null && !isNaN(parseFloat(novoPeso)) && parseFloat(novoPeso) > 0) {
        alunoSelecionado.registrarNovoPeso(parseFloat(novoPeso));
        atualizarEvolucaoUI();
        renderizarListaAlunos();  // atualiza IMC na listagem
        salvarDadosLocal();
    } else {
        adicionarLog("Peso inválido. Operação cancelada.", "erro");
    }
});

// Simulação DevOps - Deploy e rollback simbólico
document.getElementById("btnSimularDeploy").addEventListener("click", () => {
    adicionarLog("🚀 [PIPELINE] Iniciando CI/CD: testes unitários (simulados) → build image → deploy canário", "deploy");
    setTimeout(() => {
        adicionarLog("✅ [DEPLOY] Versão 2.1.0 publicada com feature toggle 'recomendação de treinos' (5% dos alunos)", "deploy");
        adicionarLog("📊 [MONITORAMENTO] Latência média API: 112ms | Taxa de erro 0.2% - estável", "deploy");
        adicionarLog("🛡️ [AUDITORIA] Rollback automático configurado em caso de falha crítica.", "audit");
    }, 500);
});

document.getElementById("btnLimparLogs").addEventListener("click", () => {
    logPanel.innerHTML = `<div>🔄 Logs reiniciados pelo operador (retentividade de dados respeita política de 30 dias).</div>`;
    adicionarLog("🧹 Logs limpos manualmente. Sistema continua íntegro.", "info");
});

// Inicialização
carregarDadosLocal();

// Se houver alunos, não precisa pré-selecionar, mas para usabilidade, se existir ao menos um, seleciona o primeiro
if (alunos.length > 0) {
    selecionarAluno(alunos[0].id);
} else {
    treinoArea.style.display = "none";
    alunoInfoDiv.innerHTML = `<p style="color: #475569;">Selecione um aluno ao lado para gerenciar treinos e evolução.</p>`;
}