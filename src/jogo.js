// CONFIG
const COLUNAS = 20;
const LINHAS = 20;
const PONTOS_POR_COMIDA = 10;

const VELOCIDADE = parseInt(localStorage.getItem("velocidade_cobra")) || 130;

// VARIÁVEIS
let cobra = []; //Armazena posições da cobra
let direcao = {x: 1, y: 0}; //Direção atual do movimento (Objeto)
let proximaDirecao = {x: 1, y:0}; //Direção próximo tick
let comida = {x: 0, y:0}; //Armazena posição da comida
let pontuacao = 0;
let recorde = parseInt(localStorage.getItem("recorde_cobra")) || 0;
let intervalo = null; //Referência ao set intervalo do loop infinito do jogo
let emJogo = false;

//GRADE
const grade = document.getElementById('grade');
let celula = [];

function criarGrade() {
    grade.innerHTML = "";
    celulas = [];

    for (let y = 0; y < LINHAS; y++) {
        const linha = [];

        for (let x = 0; x < COLUNAS; x++) {
            const celula = document.createElement("div");
            celula.className = "celula";
            grade.appendChild(celula);
            linha.push(celula);
        }
        celulas.push(linha);
    }
    
}

function limparGrade() {
    for (let y = 0; y < LINHAS; y++) {
        for (let x = 0; x < COLUNAS; x++) {
            celulas[y][x].className = "celula";
        }
    }
}

// Desenhar cobra e comida na grade
function renderizar() {
    limparGrade();

    // Desenhar comida
    celulas[comida.y][comida.x].classList.add('comida');

    // Desenhar corpo cobra
    for (let i = 1; i < cobra.length; i++) {
        celulas[cobra[i].y][cobra[i].x].classList.add("cobra");
    }

    // Desenhar cabeça cobra
    celulas[cobra[0].y][cobra[0].x].classList.add("cabeca");
}

// INICIALIZAÇÃO
function iniciar() {
    cobra = [
        {x: 10, y: 10},
        {x: 9, y: 10},
        {x: 8, y: 10}
    ];

    direcao = {x: 1, y: 0};
    proximaDirecao = {x: 1, y: 0};
    pontuacao = 0;
    emJogo = true;

    atualizarHUD();
    gerarComida();
    renderizar()
    esconderOverlay();

    // Loop
    if(intervalo) clearInterval(intervalo);

    intervalo = setInterval(tick, VELOCIDADE);
}

function reiniciar() {
    iniciar();
}

//MOVIMENTO
function tick() {
    direcao = {...proximaDirecao};

    const novaX = cobra[0].x + direcao.x;
    const novaY = cobra[0].y + direcao.y;

    //COLISÃO

    //Paredes
    if (novaX < 0 || novaX >= COLUNAS || novaY < 0 || novaY >= LINHAS) {
        encerrarJogo();
        return;
    }

    //Corpo
    for (let i = 0; i < cobra.length; i++) {
        if (cobra[i].x === novaX && cobra[i].y === novaY) {
            encerrarJogo();
            return;
        }
    }

    //Criar novo primeiro valor da cobra
    cobra.unshift({x: novaX, y: novaY});

    //Comer comida
    if(novaX === comida.x && novaY === comida.y) {
        pontuacao += PONTOS_POR_COMIDA;
        atualizarHUD();

        gerarComida()
    } else {
        cobra.pop(); //Se não corta o último valor
    }

    renderizar();
}

function gerarComida() {
    let posicaoLivre = false;
    let novaComida;

    while (!posicaoLivre) {
        novaComida = {
            x: Math.floor(Math.random() * COLUNAS),
            y: Math.floor(Math.random() * LINHAS)
        }
        
        posicaoLivre = true;

        for (let i = 0; i < cobra.length; i++) {
            if (cobra[i].x === novaComida.x && cobra[i].y === novaComida.y) {
                posicaoLivre = false;
                break;
            }   
        } 
    }

    comida = novaComida;
}

function mudarDirecao(tecla) {
    if (tecla === "ArrowUp" && direcao.y !== 1) proximaDirecao = {x: 0, y: -1}; // 1 = Descendo 
    if (tecla === "ArrowDown" && direcao.y !== -1) proximaDirecao = {x: 0, y: 1}; // -1 = Subindo
    if (tecla === "ArrowLeft" && direcao.x !== 1) proximaDirecao = {x: -1, y: 0}; // 1 = Indo direita
    if (tecla === "ArrowRight" && direcao.x !== -1) proximaDirecao = {x: 1, y: 0}; // -1 = Indo esquerda
}

document.addEventListener('keydown', (evento) => {
    if(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(evento.key)) {
        evento.preventDefault(); //Cancela navegação da página por setas
    }

    mudarDirecao(evento.key); //Manda mudar direção cobra com setas
})

function atualizarHUD() {
    document.getElementById("pontuacao").textContent = pontuacao;

    if (pontuacao > recorde) {
        document.getElementById("recorde").textContent = pontuacao; //Atualiza o recorde (visivel) de acordo com a pontuação
    } else {
        document.getElementById("recorde").textContent = recorde;
    }
}

function encerrarJogo() {
    emJogo = false;
    clearInterval(intervalo);

    let novoRecorde = false;

    if(pontuacao > recorde) {
        recorde = pontuacao;
        localStorage.setItem("cobra_recorde", recorde);
        localStorage.setItem("recorde_cobra", recorde);
        novoRecorde = true;
    }

    document.getElementById('overlay-pontos').textContent = pontuacao + " pontos";
    document.getElementById('overlay-recorde').textContent = novoRecorde 
        ? "🏆 Novo recorde! "  //Se for novo recorde
        :  "Recorde: " + recorde; // Se não for novo recorde

    document.getElementById('overlay').classList.add('visivel')
}

function esconderOverlay() {
    document.getElementById('overlay').classList.remove('visivel')
}

criarGrade();
iniciar();
