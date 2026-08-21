/**
 * popup.js - Controle da interface da extensão de ordenação de favoritos com suporte a i18n, auto-sort e salvamento por pasta
 */

document.addEventListener('DOMContentLoaded', async () => {
  // 1. Aplica traduções da interface
  if (typeof I18n !== 'undefined') {
    I18n.applyI18nToPage();
  }

  const targetFolderSelect = document.getElementById('targetFolder');
  const scopeStats = document.getElementById('scopeStats');
  const sortOrderSelect = document.getElementById('sortOrder');
  const folderPositionSelect = document.getElementById('folderPosition');
  const recursiveCheckbox = document.getElementById('recursive');
  const autoSortCheckbox = document.getElementById('autoSortEnabled');
  const btnSort = document.getElementById('btnSort');
  const btnText = document.getElementById('btnText');
  const progressContainer = document.getElementById('progressContainer');
  const statusText = document.getElementById('statusText');
  const resultBox = document.getElementById('resultBox');
  const resultIcon = document.getElementById('resultIcon');
  const resultMessage = document.getElementById('resultMessage');

  let folderSettings = {};
  let savedFolderId = 'all';

  // 2. Carrega opções salvas no storage
  await loadSavedSettings();

  // 3. Carrega lista de pastas dos favoritos
  await populateFolders();

  // 4. Aplica configurações da pasta atualmente selecionada
  applyFolderSettings(targetFolderSelect.value);

  // 5. Atualiza contagem inicial do escopo
  await updateScopeInfo();

  // Event Listeners
  targetFolderSelect.addEventListener('change', async () => {
    const selectedFolder = targetFolderSelect.value;
    applyFolderSettings(selectedFolder);
    await updateScopeInfo();
    await saveCurrentSettings();
  });

  recursiveCheckbox.addEventListener('change', async () => {
    await updateScopeInfo();
    await saveCurrentSettings();
  });

  if (autoSortCheckbox) {
    autoSortCheckbox.addEventListener('change', saveCurrentSettings);
  }

  sortOrderSelect.addEventListener('change', saveCurrentSettings);
  folderPositionSelect.addEventListener('change', saveCurrentSettings);

  document.querySelectorAll('input[name="sortBy"]').forEach(radio => {
    radio.addEventListener('change', saveCurrentSettings);
  });

  // Botão principal de ordenação
  btnSort.addEventListener('click', async () => {
    await handleSort();
  });

  /**
   * Preenche o select de pastas com hierarquia visual e nomes traduzidos
   */
  async function populateFolders() {
    try {
      if (typeof chrome === 'undefined' || !chrome.bookmarks) {
        return;
      }

      const folders = await BookmarkSorter.getFoldersList();
      
      // Limpa e reinsere opções básicas
      targetFolderSelect.innerHTML = '';

      const allOpt = document.createElement('option');
      allOpt.value = 'all';
      allOpt.textContent = I18n.getMessage('optAllBookmarks', null, '🌐 Todos os Marcadores');
      targetFolderSelect.appendChild(allOpt);

      folders.forEach(folder => {
        const opt = document.createElement('option');
        opt.value = folder.id;
        
        let prefix = '';
        if (folder.depth > 1) {
          prefix = '　'.repeat(folder.depth - 1) + '└─ ';
        } else if (folder.id === '1') {
          prefix = '📌 ';
        } else if (folder.id === '2') {
          prefix = '📁 ';
        } else if (folder.id === '3') {
          prefix = '📱 ';
        } else {
          prefix = '📁 ';
        }

        opt.textContent = `${prefix}${folder.title}`;
        targetFolderSelect.appendChild(opt);
      });

      // Restaura seleção anterior se existir
      if (savedFolderId) {
        targetFolderSelect.value = savedFolderId;
      }
    } catch (err) {
      console.error('Erro ao listar pastas:', err);
    }
  }

  /**
   * Carrega configurações salvas do chrome.storage.local
   */
  async function loadSavedSettings() {
    try {
      if (typeof chrome === 'undefined' || !chrome.storage) return;

      const data = await chrome.storage.local.get([
        'sortBy',
        'sortOrder',
        'folderPosition',
        'recursive',
        'targetFolder',
        'autoSortEnabled',
        'folderSettings'
      ]);

      folderSettings = data.folderSettings || {};

      if (data.targetFolder) {
        savedFolderId = data.targetFolder;
      }

      if (autoSortCheckbox && typeof data.autoSortEnabled === 'boolean') {
        autoSortCheckbox.checked = data.autoSortEnabled;
      }
    } catch (e) {
      console.warn('Não foi possível carregar configurações:', e);
    }
  }

  /**
   * Aplica na interface os critérios salvos para uma pasta específica
   */
  function applyFolderSettings(folderId) {
    const settings = folderSettings[folderId] || folderSettings['all'] || {
      sortBy: 'title',
      sortOrder: 'asc',
      folderPosition: 'top',
      recursive: true
    };

    if (settings.sortBy) {
      const radio = document.querySelector(`input[name="sortBy"][value="${settings.sortBy}"]`);
      if (radio) radio.checked = true;
    }

    if (settings.sortOrder) sortOrderSelect.value = settings.sortOrder;
    if (settings.folderPosition) folderPositionSelect.value = settings.folderPosition;
    if (typeof settings.recursive === 'boolean') recursiveCheckbox.checked = settings.recursive;
  }

  /**
   * Salva as configurações atuais tanto globalmente quanto para a pasta selecionada
   */
  async function saveCurrentSettings() {
    try {
      if (typeof chrome === 'undefined' || !chrome.storage) return;

      const currentFolderId = targetFolderSelect.value;
      const sortBy = document.querySelector('input[name="sortBy"]:checked')?.value || 'title';
      const sortOrder = sortOrderSelect.value;
      const folderPosition = folderPositionSelect.value;
      const recursive = recursiveCheckbox.checked;
      const autoSortEnabled = autoSortCheckbox ? autoSortCheckbox.checked : false;

      // Salva para a pasta específica
      folderSettings[currentFolderId] = {
        sortBy,
        sortOrder,
        folderPosition,
        recursive
      };

      await chrome.storage.local.set({
        sortBy,
        sortOrder,
        folderPosition,
        recursive,
        targetFolder: currentFolderId,
        autoSortEnabled,
        folderSettings
      });
    } catch (e) {
      console.warn('Não foi possível salvar configurações:', e);
    }
  }

  /**
   * Atualiza o badge com o total de itens no escopo selecionado
   */
  async function updateScopeInfo() {
    try {
      const targetId = targetFolderSelect.value;
      const recursive = recursiveCheckbox.checked;

      scopeStats.textContent = I18n.getMessage('statusCalculating', null, 'Calculando...');
      const { folders, bookmarks } = await BookmarkSorter.countScopeItems(targetId, recursive);
      
      const statsText = I18n.getMessage('badgeStats', [String(bookmarks), String(folders)], `${bookmarks} favoritos • ${folders} pastas`);
      scopeStats.textContent = statsText;
    } catch (e) {
      scopeStats.textContent = I18n.getMessage('appTitle', null, 'Pronto');
    }
  }

  /**
   * Executa a ordenação completa com atualizações de UI
   */
  async function handleSort() {
    const targetId = targetFolderSelect.value;
    const sortBy = document.querySelector('input[name="sortBy"]:checked')?.value || 'title';
    const sortOrder = sortOrderSelect.value;
    const folderPosition = folderPositionSelect.value;
    const recursive = recursiveCheckbox.checked;

    // Bloqueia interface durante execução
    btnSort.disabled = true;
    btnText.textContent = I18n.getMessage('btnSorting', null, 'Organizando...');
    resultBox.classList.add('hidden');
    progressContainer.classList.remove('hidden');

    // Notifica o Background Service Worker para pausar auto-sort e evitar concorrência
    if (typeof chrome !== 'undefined' && chrome.runtime && typeof chrome.runtime.sendMessage === 'function') {
      try {
        await chrome.runtime.sendMessage({ action: 'BEGIN_MANUAL_SORT' });
      } catch (e) {
        // Background pode estar inativo, ignora
      }
    }

    try {
      const stats = await BookmarkSorter.sortBookmarks(
        {
          targetId,
          sortBy,
          sortOrder,
          folderPosition,
          recursive
        },
        (progress) => {
          if (progress.message) {
            statusText.textContent = progress.message;
          }
        }
      );

      // Feedback de Sucesso
      resultBox.classList.remove('hidden');
      resultIcon.textContent = '🎉';
      
      if (stats.moved > 0) {
        resultMessage.textContent = I18n.getMessage('statusSuccess', [String(stats.foldersSorted), String(stats.moved)], `Sucesso! ${stats.foldersSorted} pasta(s) e ${stats.moved} item(ns) reorganizados.`);
      } else {
        resultMessage.textContent = I18n.getMessage('statusAlreadySorted', null, 'Tudo certo! Os favoritos deste escopo já estavam perfeitamente ordenados.');
      }

      await updateScopeInfo();
    } catch (error) {
      console.error('Erro durante a ordenação:', error);
      resultBox.classList.remove('hidden');
      resultIcon.textContent = '⚠️';
      resultMessage.textContent = error.message || 'Erro ao ordenar.';
    } finally {
      // Reativa o auto-sort no Background
      if (typeof chrome !== 'undefined' && chrome.runtime && typeof chrome.runtime.sendMessage === 'function') {
        try {
          await chrome.runtime.sendMessage({ action: 'END_MANUAL_SORT' });
        } catch (e) {
          // Ignora
        }
      }

      btnSort.disabled = false;
      btnText.textContent = I18n.getMessage('btnSort', null, 'Organizar Marcadores Agora');
      progressContainer.classList.add('hidden');
    }
  }
});
