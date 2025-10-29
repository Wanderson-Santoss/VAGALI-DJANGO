/* ====================== 1. UTILS E VARIÁVEIS GLOBAIS (CONSOLIDADO) ====================== */

// -----------------------------------------------------------------
// ESTADO E CONSTANTES GLOBAIS
// -----------------------------------------------------------------
// Array que armazena os dados (será carregado depois)
window.demandas = []; 
window.isEditing = false;
window.currentEditingIndex = -1;
// URL base para a sua API de Demandas (Caminho do Django)
window.DEMANDAS_URL = '/api/demandas/'; 

// 🚨 NOVO: Chaves de Autenticação e Local Storage
// Essas variáveis serão definidas com o valor correto (com o token) no scripts.js,
// mas são declaradas aqui para garantir que o 'window' as conheça.
window.USER_TOKEN = 'default_user_token';
window.LOCAL_STORAGE_KEY = `demandas_${window.USER_TOKEN}`;

// Mapeamento de ícones do Bootstrap Icons para as categorias (Usado para o preview no formulário)
window.ICON_MAP = {
    'eletricidade': 'bi bi-lightning-fill',
    'hidraulica': 'bi bi-droplet-fill', 
    'pintura': 'bi bi-paint-bucket',
    'jardinagem': 'bi bi-tree-fill', 
    'reformas': 'bi bi-tools',
    'outros': 'bi bi-question-circle-fill' 
};

// -----------------------------------------------------------------
// FUNÇÃO UTILITÁRIA: EXIBIR MENSAGENS (Alerts)
// -----------------------------------------------------------------
window.mostrarMensagem = function(message, type = 'info', duration = 5000) {
    // ... (Esta função permanece EXATAMENTE igual)
    let alertPlaceholder = document.getElementById('alert-placeholder') || document.body;
    
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show fixed-top-alert`;
    alertDiv.setAttribute('role', 'alert');
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;
    
    // Adiciona uma área de placeholder se não existir
    if (!document.getElementById('alert-placeholder')) {
        const placeholder = document.createElement('div');
        placeholder.id = 'alert-placeholder';
        placeholder.style.position = 'fixed';
        placeholder.style.top = '20px';
        placeholder.style.right = '20px';
        placeholder.style.zIndex = '1050';
        document.body.appendChild(placeholder);
        alertPlaceholder = placeholder;
    }

    alertPlaceholder.appendChild(alertDiv);
    
    // Remove o alerta após a duração
    setTimeout(() => {
        const bsAlert = new bootstrap.Alert(alertDiv);
        bsAlert.close();
    }, duration);
};

// -----------------------------------------------------------------
// FUNÇÃO UTILITÁRIA: MAPEAR ÍCONES DE CATEGORIA
// -----------------------------------------------------------------
window.getCategoryIcon = function(category) {
    // ... (Esta função permanece EXATAMENTE igual)
    const map = {
        'eletricidade': { class: 'bi bi-lightning-fill', color: 'text-warning' },
        'hidraulica': { class: 'bi bi-droplet-fill', color: 'text-primary' },
        'pintura': { class: 'bi bi-paint-bucket', color: 'text-danger' },
        'jardinagem': { class: 'bi bi-tree-fill', color: 'text-success' },
        'reformas': { class: 'bi bi-tools', color: 'text-info' },
        'outros': { class: 'bi bi-question-circle-fill', color: 'text-muted' }
    };
    
    return map[category] || map['outros'];
};


// -----------------------------------------------------------------
// SELEÇÃO DE ELEMENTOS DO DOM (No DOMContentLoaded)
// -----------------------------------------------------------------
document.addEventListener('DOMContentLoaded', function() {
    // 1. Elementos do Filtro
    window.filterButtons = Array.from(document.querySelectorAll('.btn-filter'));
    window.sectionDestaques = document.getElementById('destaques'); 
    window.sectionMinhasDemandas = document.getElementById('section-minhas-demandas'); 
    window.sectionDisponiveis = document.getElementById('disponiveis'); 
    window.containerBtnCriar = document.getElementById('container-btn-criar');

    // 2. Elementos do Formulário (CRUD)
    window.demandaForm = document.getElementById('demandaForm');
    window.btnAbrirCriar = document.getElementById('btn-abrir-criar-demanda'); 
    window.collapseForm = document.getElementById('collapseCriarDemanda');
    window.selectCategoria = document.getElementById('demanda-categoria');
    window.inputOrcamento = document.getElementById('demanda-orcamento');
    window.iconPreview = document.getElementById('icon-preview'); 
    
    // --- FUNÇÕES GLOBAIS DE UI ---
    
    window.resetForm = function() {
        // ... (Esta função permanece EXATAMENTE igual)
        if (window.demandaForm) window.demandaForm.reset();
        window.isEditing = false;
        window.currentEditingIndex = -1;
        const formTitle = document.getElementById('form-title');
        const btnSalvar = document.getElementById('btn-salvar-demanda');
        const iconPreview = document.getElementById('icon-preview');
        
        if (formTitle) formTitle.textContent = 'Criar Nova Demanda';
        if (btnSalvar) btnSalvar.textContent = 'Criar Demanda'; 
        if (iconPreview) iconPreview.className = 'fs-2 text-primary';
    };

    // Adiciona o evento de 'hidden.bs.collapse' para resetar o form
    if (window.collapseForm) {
        window.collapseForm.addEventListener('hidden.bs.collapse', window.resetForm);
    }
    
    // Adiciona o evento para mostrar o ícone na pré-visualização (depende do ICON_MAP)
    if (window.selectCategoria) {
        window.selectCategoria.addEventListener('change', function() {
            const iconPreview = document.getElementById('icon-preview');
            const selectedIconClass = window.ICON_MAP[this.value] || window.ICON_MAP['outros'];
            if (iconPreview) iconPreview.className = `${selectedIconClass} fs-2 text-primary`;
        });
    }

    // Adiciona formatação de moeda ao campo Orçamento
    if (window.inputOrcamento) {
        window.inputOrcamento.addEventListener('input', function(e) {
            let value = e.target.value;
            value = value.replace(/\D/g, ""); 
            if (value === "") {
                e.target.value = "";
                return;
            }
            
            let floatValue = parseFloat(value) / 100;
            e.target.value = "R$ " + floatValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        });
    }
});