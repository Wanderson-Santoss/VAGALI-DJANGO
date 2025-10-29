// =================================================================
// js/api-cards.js: Lógica de Renderização e Interação de Cards
// CORRIGIDO: renderDemandas AGORA USA window.LOCAL_STORAGE_KEY.
// =================================================================

// Define a URL da API de Minhas Demandas (Mantida, mas não usada nesta versão)
const MINHAS_DEMANDAS_URL = '/api/minhas_demandas/'; 

// -----------------------------------------------------------------
// FUNÇÃO AUXILIAR: CRIA O ELEMENTO CARD HTML
// -----------------------------------------------------------------
function createCardElement(demanda) {
    // 1. Obtém informações de ícone e cor (Requer que window.getCategoryIcon esteja em utils-api-form.js)
    const categoryInfo = (typeof window.getCategoryIcon === 'function') 
        ? window.getCategoryIcon(demanda.categoria) 
        : { class: 'bi bi-question-circle', color: 'text-muted' };
        
    const iconClass = categoryInfo.class;
    const iconColor = categoryInfo.color;
    
    // 2. Formata o orçamento
    // Garante que o valor seja tratado como float antes de formatar
    const orcamento = demanda.orcamento ? parseFloat(demanda.orcamento.toString().replace('R$', '').replace(/\./g, '').replace(',', '.')) : 0;

    const orcamentoFormatado = orcamento.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    });

    // O elemento principal do card é uma coluna (col)
    const colDiv = document.createElement('div');
    colDiv.className = 'col-lg-3 col-md-4 col-sm-6 col-12 mb-4';
    colDiv.dataset.id = demanda.id;
    
    // O HTML interno do card
    colDiv.innerHTML = `
        <div class="card card-demanda shadow-sm p-3 flex-fill h-100">
            
            <div class="card-header d-flex justify-content-between align-items-center bg-white border-0 pt-0 pb-2">
                <span class="badge rounded-pill text-bg-secondary">${demanda.status || 'ABERTA'}</span>
                <i class="${iconClass} fs-3 ${iconColor}"></i>
            </div>
            
            <div class="card-body p-0 pb-3">
                <h6 class="text-uppercase fw-bold mb-0">${demanda.titulo}</h6>
                <p class="mb-0 fw-semibold">${demanda.subtitulo}</p>
                <p class="text-muted small mb-2">${demanda.localizacao}</p>
                <p class="small description-text">${demanda.descricao.substring(0, 100)}... <a href="#" data-id="${demanda.id}" class="btn-read-more">ver detalhes</a></p>
            </div>
            
            <div class="card-footer d-flex justify-content-between align-items-center bg-white border-0 p-0 pt-2">
                <div class="price-info">
                    <span class="fw-bold me-2">Orçamento:</span>
                    <span>${orcamentoFormatado}</span>
                </div>
                <div class="btn-group" role="group">
                    <button class="btn btn-sm btn-warning btn-edit" data-id="${demanda.id}" title="Editar Demanda">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-danger btn-delete" data-id="${demanda.id}" title="Excluir Demanda">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `;

    return colDiv;
}


// -----------------------------------------------------------------
// LÓGICA DE CLIQUE E LISTENERS (PARA BOTÕES)
// -----------------------------------------------------------------

// Função de tratamento de clique dos botões (Chama o handler principal no scripts.js)
function handleCardClick(event) {
    event.stopPropagation();
    
    const id = event.currentTarget.dataset.id;
    const isEdit = event.currentTarget.classList.contains('btn-edit');
    
    if (isEdit) {
        if (typeof window.handleEditarDemanda === 'function') {
            window.handleEditarDemanda(id);
        } else {
            console.error("Função handleEditarDemanda não está definida.");
        }
    } else { // Deve ser delete
        if (typeof window.handleExcluirDemanda === 'function') {
            window.handleExcluirDemanda(id);
        } else {
            console.error("Função handleExcluirDemanda não está definida.");
        }
    }
}

// Função que anexa os ouvintes aos botões de cada card
function attachCardEventListeners() {
    // Listener para o botão Editar
    document.querySelectorAll('.btn-edit').forEach(button => {
        button.removeEventListener('click', handleCardClick); 
        button.addEventListener('click', handleCardClick);
    });

    // Listener para o botão Excluir
    document.querySelectorAll('.btn-delete').forEach(button => {
        button.removeEventListener('click', handleCardClick); 
        button.addEventListener('click', handleCardClick);
    });
}


// -----------------------------------------------------------------
// FUNÇÃO PRINCIPAL: RENDERIZAR DEMANDAS (USANDO LOCAL STORAGE)
// -----------------------------------------------------------------

window.renderDemandas = function() {
    const demandasContainer = document.getElementById('section-minhas-demandas');

    if (!demandasContainer) {
        console.error("Contêiner de demandas não encontrado. Renderização abortada.");
        return;
    }
    
    // 🚨 CORREÇÃO CRÍTICA: LÊ PELA CHAVE EXCLUSIVA DO USUÁRIO
    // Usa window.LOCAL_STORAGE_KEY (ex: demandas_breide, demandas_wande, demandas_usuario_anonimo)
    const localDemandasJson = localStorage.getItem(window.LOCAL_STORAGE_KEY);
    
    // Atualiza a variável global (window.demandas) com os dados do usuário atual
    window.demandas = localDemandasJson ? JSON.parse(localDemandasJson) : [];
    
    const demandas = window.demandas;

    console.log(`Renderizando ${demandas.length} demandas do Local Storage (Chave: ${window.LOCAL_STORAGE_KEY}).`);

    // 1. Limpa o contêiner
    demandasContainer.innerHTML = '';

    if (demandas.length === 0) {
        // Se a chave do usuário anônimo estiver vazia, ou a de um usuário logado
        demandasContainer.innerHTML = '<p class="text-center text-muted mt-5">Você ainda não criou nenhuma demanda.</p>';
        return;
    }

    // 2. Cria e anexa os cards
    demandas.forEach(demanda => {
        const cardElement = createCardElement(demanda);
        demandasContainer.appendChild(cardElement);
    });

    // 3. Anexa os Event Listeners
    attachCardEventListeners();
};