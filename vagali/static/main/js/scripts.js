// =================================================================
// js/scripts.js: Lógica de Autenticação, Submissão de Form e Handlers de UI
// CORREÇÃO: Adicionada a lógica de Local Storage para CRUD e o tratamento de login
// =================================================================

// -----------------------------------------------------------------
// FUNÇÃO CENTRAL: INICIALIZA/ATUALIZA A SESSÃO DO USUÁRIO
// -----------------------------------------------------------------
window.initializeUserSession = function(token) {
    // Define o token e a chave de armazenamento com base no usuário
    const userToken = token || localStorage.getItem('user_token') || 'usuario_anonimo';
    
    // Garante que o token 'usuario_anonimo' não seja salvo se não for o estado default
    if (token) {
        localStorage.setItem('user_token', userToken);
    } else if (!localStorage.getItem('user_token')) {
        localStorage.setItem('user_token', 'usuario_anonimo');
    }
    
    // Torna o token e a chave global
    window.USER_TOKEN = userToken; 
    window.LOCAL_STORAGE_KEY = `demandas_${window.USER_TOKEN}`;
    
    console.log(`Sessão Inicializada/Atualizada: Usuário [${window.USER_TOKEN}]. Chave: [${window.LOCAL_STORAGE_KEY}]`);

    // Atualiza o texto do botão de Login/Logout
    const loginStatusElement = document.getElementById('login-status');
    if (loginStatusElement) {
        if (userToken === 'usuario_anonimo') {
            loginStatusElement.textContent = 'Fazer Login';
            loginStatusElement.classList.remove('btn-danger', 'd-none');
            loginStatusElement.classList.add('btn-success');
        } else {
            loginStatusElement.textContent = `Logout (${userToken.charAt(0).toUpperCase() + userToken.slice(1)})`;
            loginStatusElement.classList.remove('btn-success', 'd-none');
            loginStatusElement.classList.add('btn-danger');
        }
    }

    // Força a re-renderização das demandas para a chave do novo usuário
    // CRÍTICO: Isola os dados de Breide, Wande e Anônimo
    if (typeof window.renderDemandas === 'function') {
        window.renderDemandas();
    }
    
    // Força a atualização da visibilidade dos botões de filtro e 'Criar Demanda'
    if (typeof window.updateSectionVisibility === 'function') {
         // Simula o clique na aba ativa (ou na Minhas Demandas) para forçar a UI
        const activeFilter = document.querySelector('.btn-filter.active')?.dataset.target || 'minhas-demandas';
        window.updateSectionVisibility(activeFilter);
    }
};

// -----------------------------------------------------------------
// FUNÇÃO GLOBAL: REALIZA LOGIN (Prático)
// -----------------------------------------------------------------
window.handleLogin = function(username) {
    if (!username || !['breide', 'wande'].includes(username.toLowerCase().trim().replace(/\s/g, ''))) {
        window.mostrarMensagem('Usuário inválido. Use "Breide" ou "Wande".', 'danger');
        return;
    }
    
    const safeUsername = username.trim().toLowerCase().replace(/\s/g, ''); 
    
    window.initializeUserSession(safeUsername);
    window.mostrarMensagem(`Login realizado com sucesso! Bem-vindo(a), ${safeUsername.charAt(0).toUpperCase() + safeUsername.slice(1)}`, 'success');
};

// -----------------------------------------------------------------
// FUNÇÃO GLOBAL: REALIZA LOGOUT (Prático)
// -----------------------------------------------------------------
window.handleLogout = function() {
    localStorage.removeItem('user_token'); // Limpa o token salvo
    // Token 'usuario_anonimo' é o estado deslogado
    window.initializeUserSession('usuario_anonimo');
    window.mostrarMensagem('Logout realizado com sucesso!', 'info');
};

document.addEventListener('DOMContentLoaded', () => {
    
    // 🚨 1. CHAMA A FUNÇÃO DE INICIALIZAÇÃO DA SESSÃO AO CARREGAR A PÁGINA
    window.initializeUserSession();
    
    // -----------------------------------------------------------------
    // LÓGICA DE LOGIN/LOGOUT (Clique no Botão)
    // -----------------------------------------------------------------
    const loginButton = document.getElementById('login-status');
    if (loginButton) {
        loginButton.addEventListener('click', () => {
            if (window.USER_TOKEN && window.USER_TOKEN !== 'usuario_anonimo') {
                // Se estiver logado, faz logout
                window.handleLogout();
            } else {
                // Se estiver deslogado, pede o nome de usuário (simulação simples)
                const username = prompt("Digite seu nome de usuário (ex: Breide ou Wande):");
                if (username) {
                    window.handleLogin(username);
                }
            }
        });
    }

    // Referências de Elementos (Definidas aqui, ou em utils-api-form.js)
    const demandaForm = document.getElementById('demandaForm');
    const categoriaSelect = document.getElementById('demanda-categoria');
    const iconPreview = document.getElementById('icon-preview');
    const collapseCriarDemanda = document.getElementById('collapseCriarDemanda'); 
    const formTitle = document.getElementById('form-title'); 
    const btnSalvar = document.getElementById('btn-salvar-demanda');

    // Estado Global (ID da demanda que está sendo editada)
    window.currentEditingId = null; 

    // -----------------------------------------------------------------
    // DEFINIÇÕES GLOBAIS PARA card-filters.js (Se não estiverem em utils)
    // -----------------------------------------------------------------
    window.collapseForm = collapseCriarDemanda; 
    window.containerBtnCriar = document.getElementById('container-btn-criar'); 
    window.btnAbrirCriar = document.getElementById('btn-abrir-criar'); 
    window.filterButtons = document.querySelectorAll('.btn-filter');
    window.sectionDestaques = document.getElementById('destaques');
    window.sectionMinhasDemandas = document.getElementById('section-minhas-demandas');
    window.sectionDisponiveis = document.getElementById('disponiveis');
    // -----------------------------------------------------------------

    // -----------------------------------------------------------------
    // LÓGICA DE CATEGORIA E ÍCONES (Mantido)
    // -----------------------------------------------------------------
    if (categoriaSelect && iconPreview && typeof window.getCategoryIcon === 'function') {
        categoriaSelect.addEventListener('change', () => {
            const selectedCategory = categoriaSelect.value;
            const info = window.getCategoryIcon(selectedCategory); 
            iconPreview.className = `${info.class} ${info.color} fs-2`; 
        });
        categoriaSelect.dispatchEvent(new Event('change')); 
    }

    // -----------------------------------------------------------------
    // FUNÇÕES DE GERENCIAMENTO DE FORMULÁRIO (reset, populate)
    // -----------------------------------------------------------------
    function resetForm() {
        if (demandaForm) demandaForm.reset();
        if (iconPreview) iconPreview.className = '';
        window.currentEditingId = null; 
        if (formTitle) formTitle.textContent = 'Criar Nova Demanda';
        if (btnSalvar) btnSalvar.textContent = 'Criar Demanda';
        if (btnSalvar) btnSalvar.classList.remove('btn-warning');
        if (btnSalvar) btnSalvar.classList.add('btn-primary');
    }
    window.resetForm = resetForm; 

    if (collapseCriarDemanda) {
        collapseCriarDemanda.addEventListener('hidden.bs.collapse', resetForm);
    }
    
    window.populateFormForEdit = function(demanda) {
        // Lógica para preencher o formulário
        // ... (Mantida igual)
        
        // Exibe o formulário se estiver fechado
        if (collapseCriarDemanda && !collapseCriarDemanda.classList.contains('show')) {
            const bsCollapse = window.bootstrap?.Collapse.getInstance(collapseCriarDemanda) || new window.bootstrap.Collapse(collapseCriarDemanda, { toggle: false });
            bsCollapse.show();
        }
        document.getElementById('demanda-titulo').value = demanda.titulo || '';
        document.getElementById('demanda-subtitulo').value = demanda.subtitulo || ''; 
        document.getElementById('demanda-localizacao').value = demanda.localizacao || ''; 
        document.getElementById('demanda-descricao').value = demanda.descricao || '';
        document.getElementById('demanda-categoria').value = demanda.categoria || 'outros';
        const orcamento_limpo = demanda.orcamento.toString().replace(/R\$\s*/, '').replace(/\./g, '').replace(/,/, '.');
        document.getElementById('demanda-orcamento').value = orcamento_limpo;
        
        window.currentEditingId = demanda.id;
        if (formTitle) formTitle.textContent = 'Editar Demanda (ID: ' + demanda.id + ')';
        if (btnSalvar) btnSalvar.textContent = 'Salvar Alterações';
        if (btnSalvar) btnSalvar.classList.remove('btn-primary');
        if (btnSalvar) btnSalvar.classList.add('btn-warning');

        categoriaSelect.dispatchEvent(new Event('change'));
    };

    // -----------------------------------------------------------------
    // LÓGICA DE SUBMISSÃO (LOCAL STORAGE - CRÍTICO)
    // -----------------------------------------------------------------
    if (demandaForm) {
        demandaForm.addEventListener('submit', (event) => {
            event.preventDefault(); 
            
            const isEditing = window.currentEditingId !== null;
            
            if (btnSalvar) {
                btnSalvar.disabled = true;
                btnSalvar.textContent = isEditing ? 'Atualizando...' : 'Enviando...';
            }

            try {
                // 🚨 CRÍTICO: Não permite a criação de demandas se estiver anônimo
                if (window.USER_TOKEN === 'usuario_anonimo' && !isEditing) {
                    window.mostrarMensagem('Faça login para criar uma nova demanda.', 'warning');
                    if (btnSalvar) {
                        btnSalvar.disabled = false;
                        btnSalvar.textContent = 'Criar Demanda';
                    }
                    return;
                }

                const orcamentoRaw = document.getElementById('demanda-orcamento').value;
                const orcamentoLimpo = orcamentoRaw.replace(/R\$\s*/, '').replace(/\./g, '').replace(/,/g, '.');

                const dadosDemanda = {
                    titulo: document.getElementById('demanda-titulo').value,
                    subtitulo: document.getElementById('demanda-subtitulo').value,
                    categoria: categoriaSelect.value,
                    descricao: document.getElementById('demanda-descricao').value,
                    orcamento: orcamentoLimpo, 
                    localizacao: document.getElementById('demanda-localizacao').value,
                    status: 'ABERTA'
                };
                
                // Lógica de manipulação de array (CRUD)
                if (isEditing) {
                    const index = window.demandas.findIndex(d => d.id.toString() === window.currentEditingId.toString());
                    if (index !== -1) {
                        window.demandas[index] = { ...window.demandas[index], ...dadosDemanda }; 
                    }
                } else {
                    const newId = Date.now().toString(); 
                    const novaDemanda = { ...dadosDemanda, id: newId };
                    // Garante que window.demandas é um array antes de dar push
                    if (!Array.isArray(window.demandas)) {
                        window.demandas = [];
                    }
                    window.demandas.push(novaDemanda);
                }
                
                // SALVA NA CHAVE EXCLUSIVA DO USUÁRIO ATUAL
                localStorage.setItem(window.LOCAL_STORAGE_KEY, JSON.stringify(window.demandas));
                
                if (typeof window.renderDemandas === 'function') {
                    window.renderDemandas(); 
                }
                
                // Força a aba Minhas Demandas a aparecer
                if (typeof window.updateSectionVisibility === 'function') {
                     window.updateSectionVisibility('minhas-demandas'); 
                }

                const successMsg = isEditing ? 'Demanda atualizada com sucesso!' : 'Demanda criada com sucesso!';
                window.mostrarMensagem(successMsg, 'success'); 
                
                if (collapseCriarDemanda) {
                    const bsCollapse = window.bootstrap?.Collapse.getInstance(collapseCriarDemanda) || new window.bootstrap.Collapse(collapseCriarDemanda, { toggle: false });
                    bsCollapse.hide(); 
                } else {
                    window.resetForm(); 
                }
                
            } catch (error) {
                window.mostrarMensagem('Falha ao processar a demanda no cache local. Verifique o Console.', 'warning');
                console.error('Erro de Submissão Local:', error);
            } finally {
                if (btnSalvar) {
                    btnSalvar.disabled = false;
                    btnSalvar.textContent = isEditing ? 'Salvar Alterações' : 'Criar Demanda';
                }
            }
        });
    }

    // -----------------------------------------------------------------
    // FUNÇÕES GLOBAIS DE MANIPULAÇÃO (handleEditar/handleExcluir - LOCAL STORAGE)
    // -----------------------------------------------------------------

    window.handleEditarDemanda = function(id) { 
        if (!id) return;
        // Busca no array global (que já foi carregado via LOCAL_STORAGE_KEY)
        const demanda = window.demandas.find(d => d.id.toString() === id.toString());
        if (!demanda) {
            window.mostrarMensagem('Demanda não encontrada no cache local para edição.', 'danger');
            return;
        }
        if (typeof window.populateFormForEdit === 'function') {
            window.populateFormForEdit(demanda);
        }
    };

    window.handleExcluirDemanda = function(id) { 
        if (!id || !confirm(`Tem certeza que deseja excluir a demanda ID ${id}?`)) {
            return;
        }
        const index = window.demandas.findIndex(d => d.id.toString() === id.toString());
        if (index === -1) {
            window.mostrarMensagem(`Erro: Demanda ID ${id} não encontrada no cache local.`, 'warning');
            return;
        }
        window.demandas.splice(index, 1);
        
        // SALVA NA CHAVE EXCLUSIVA
        localStorage.setItem(window.LOCAL_STORAGE_KEY, JSON.stringify(window.demandas));
        
        if (typeof window.renderDemandas === 'function') {
            window.renderDemandas();
        }
        window.mostrarMensagem(`Demanda ID ${id} excluída com sucesso!`, 'success');
    };
});