/**
 * UPSIConnect+ Steam-Style Custom Points Shop & Inventory Catalog
 * Allows students to spend earned UPSI coins on custom background themes,
 * profile borders, glowing avatar frames, and honorary titles.
 */

import { state } from '../state.js';
import { sound } from '../audio.js';
import { t } from '../data/i18n.js';
import { SHOP_ITEMS } from '../data/initialData.js';

let activeCategory = 'all'; // 'all', 'themes', 'borders', 'frames', 'titles'
let activeTab = 'shop';     // 'shop' or 'inventory'
let previewItem = null;

export function renderShop(container) {
  function render() {
    const { profile } = state.data;
    const userCoins = profile?.coins || 0;
    const ownedInventory = profile?.inventory || [];
    const equipped = profile?.equipped || {};
    // Current equipped or previewed aesthetics
    const curTheme = previewItem?.category === 'themes' ? previewItem : SHOP_ITEMS.find(i => i.id === (equipped.theme || 'theme_upsi_royal'));
    const curBorder = previewItem?.category === 'borders' ? previewItem : SHOP_ITEMS.find(i => i.id === equipped.border);
    const curFrame = previewItem?.category === 'frames' ? previewItem : SHOP_ITEMS.find(i => i.id === equipped.frame);
    const curTitle = previewItem?.category === 'titles' ? previewItem : SHOP_ITEMS.find(i => i.id === equipped.title);

    const borderClass = curBorder?.previewClass || "border border-slate-200 dark:border-slate-800";
    const frameClass = curFrame?.previewClass || "ring-2 ring-red-500/50";
    const bgClass = curTheme?.previewClass ? `${curTheme.previewClass} text-white` : "card-gradient-upsi-blend text-white";

    // Filter items
    const filteredItems = SHOP_ITEMS.filter(item => {
      if (activeTab === 'inventory') {
        if (!ownedInventory.includes(item.id)) return false;
      }
      if (activeCategory === 'all') return true;
      return item.category === activeCategory;
    });

    container.innerHTML = `
      <div class="space-y-6 sm:space-y-8 animate-scaleUp">
        
        <!-- Header Banner & Coin Balance -->
        <div class="card-gradient rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div class="space-y-2 max-w-xl">
            <span class="px-3 py-1 rounded-full bg-white/20 text-[11px] font-black uppercase tracking-wider backdrop-blur-md">
              🪙 Steam-Style Customization & UI Shop
            </span>
            <h2 class="text-2xl sm:text-3xl font-black tracking-tight">${t('shopTitle')}</h2>
            <p class="text-xs sm:text-sm text-rose-100 font-medium leading-relaxed">${t('shopSubtitle')}</p>
          </div>

          <!-- Live Balance Counter -->
          <div class="bg-black/30 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-white/20 flex items-center gap-4 flex-shrink-0">
            <div class="w-12 h-12 rounded-2xl bg-amber-500/30 border border-amber-400 flex items-center justify-center text-2xl animate-bounce">
              🪙
            </div>
            <div>
              <span class="text-[10px] font-bold text-amber-300 uppercase tracking-wider block">${t('myBalance')}</span>
              <span class="text-2xl font-black text-white">${userCoins} <span class="text-xs font-bold text-amber-300">UPSI Coins</span></span>
            </div>
          </div>
        </div>

        <!-- ============================================================== -->
        <!-- LIVE CHARACTER AESTHETIC & THEME PREVIEW DOCK                  -->
        <!-- ============================================================== -->
        <div class="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 class="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
              <span>🎭</span>
              <span>Live Customization Preview ${previewItem ? `<span class="text-xs font-bold text-amber-500">(Previewing: ${previewItem.name})</span>` : ''}</span>
            </h3>
            ${previewItem ? `
              <button id="btn-clear-preview" class="text-xs font-bold text-red-600 dark:text-red-400 hover:underline flex items-center gap-1">
                <span>✕</span>
                <span>Clear Live Preview</span>
              </button>
            ` : ''}
          </div>

          ${previewItem?.category === 'themes' ? `
            <div class="p-3.5 rounded-2xl bg-amber-500/10 dark:bg-amber-950/30 border border-amber-400/40 text-xs font-bold text-amber-800 dark:text-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div class="flex items-center gap-2">
                <span class="text-base animate-pulse">📇</span>
                <span><strong>Real-Time Namecard Active:</strong> Your student profile namecard is now displaying <em>"${previewItem.name}"</em>.</span>
              </div>
              <button class="btn-dock-equip px-3.5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-black shadow-md transition flex items-center gap-1 flex-shrink-0" data-item-id="${previewItem.id}">
                <span>✨</span>
                <span>Equip Namecard</span>
              </button>
            </div>
          ` : ''}

          <!-- Preview Card -->
          <div class="rounded-3xl p-6 transition-all duration-300 ${borderClass} ${bgClass}">
            <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              
              <div class="flex items-center gap-5">
                <!-- Avatar Frame -->
                <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-slate-800/80 flex items-center justify-center text-3xl sm:text-4xl shadow-xl overflow-hidden border border-white/20 ${frameClass}">
                  ${profile.photoUrl ? `<img src="${profile.photoUrl}" class="w-full h-full object-cover" />` : profile.avatar || "👩‍🎓"}
                </div>

                <!-- Identity & Title -->
                <div class="space-y-1">
                  <div class="flex items-center gap-2">
                    <h4 class="text-lg font-black text-white">${profile.name || profile.username}</h4>
                    <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${curTitle?.tagColor || 'bg-amber-400/20 text-amber-300 border border-amber-400/40'}">
                      ${curTitle?.name || profile.title || "Focused Scholar"}
                    </span>
                  </div>
                  <p class="text-xs text-slate-200 font-medium">🏛️ ${profile.college} • 🎓 ${profile.faculty}</p>
                  <p class="text-[11px] text-slate-300 italic">
                    Border: <strong>${curBorder?.name || 'Standard'}</strong> | Title: <strong>${curTitle?.name || 'Freshman Explorer'}</strong>
                  </p>
                </div>
              </div>

              <div class="space-y-2 text-right">
                <div class="px-4 py-2 rounded-2xl bg-black/40 backdrop-blur-md border border-white/20 text-xs">
                  <span class="text-slate-300 text-[10px] uppercase block">Active Namecard</span>
                  <span class="font-bold text-yellow-300">${curTheme?.name || 'UPSI Royal Crimson'}</span>
                </div>
              </div>

            </div>
          </div>
        </div>

        <!-- Shop / Inventory Tabs & Category Filters -->
        <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          
          <!-- Mode Tabs: Shop vs Inventory -->
          <div class="flex p-1 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <button id="tab-shop-view" class="py-2 px-5 rounded-xl text-xs font-black transition ${activeTab === 'shop' ? 'bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 shadow-sm' : 'text-slate-500'}" data-tab="shop">
              🛍️ ${t('shopTab')}
            </button>
            <button id="tab-inventory-view" class="py-2 px-5 rounded-xl text-xs font-black transition ${activeTab === 'inventory' ? 'bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 shadow-sm' : 'text-slate-500'}" data-tab="inventory">
              🎒 ${t('catalogTab')} (${ownedInventory.length})
            </button>
          </div>

          <!-- Category Filters -->
          <div class="horizontal-scrollbar flex items-center gap-1.5 pb-2 w-full sm:w-auto">
            ${[
              { id: 'all', label: `🌟 ${t('categoryAll')}` },
              { id: 'themes', label: `📇 ${t('categoryThemes')}` },
              { id: 'borders', label: `✨ ${t('categoryBorders')}` },
              { id: 'frames', label: `💎 ${t('categoryFrames')}` },
              { id: 'titles', label: `🏷️ ${t('categoryTitles')}` }
            ].map(cat => `
              <button class="filter-category-btn px-3 py-1.5 rounded-xl text-xs font-bold transition flex-shrink-0 ${activeCategory === cat.id ? 'bg-red-600 text-white shadow-md' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'}" data-cat="${cat.id}">
                ${cat.label}
              </button>
            `).join('')}
          </div>

        </div>

        <!-- ============================================================== -->
        <!-- ITEM CARDS GRID                                                -->
        <!-- ============================================================== -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          ${filteredItems.map(item => {
            const isOwned = ownedInventory.includes(item.id);
            const isEquipped = equipped.theme === item.id || equipped.border === item.id || equipped.frame === item.id || equipped.title === item.id;
            const isPreviewing = previewItem?.id === item.id;
            const canAfford = userCoins >= item.price;

            return `
              <div class="bg-white dark:bg-slate-900 rounded-3xl p-5 border ${isPreviewing ? 'border-amber-400 ring-2 ring-amber-400/50 shadow-lg' : 'border-slate-200 dark:border-slate-800'} shadow-sm hover:shadow-xl transition flex flex-col justify-between space-y-4 group">
                
                <!-- Top Badge & Icon -->
                <div class="space-y-3">
                  <div class="flex items-center justify-between">
                    <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      item.category === 'themes' ? 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300' :
                      item.category === 'borders' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300' :
                      item.category === 'frames' ? 'bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300' :
                      'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }">
                      ${item.category === 'themes' ? '📇 Namecard' : item.category === 'borders' ? '✨ Border' : item.category === 'frames' ? '💎 Frame' : '🏷️ Title'}
                    </span>
                    ${isEquipped ? `
                      <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800">
                        ✓ ${t('equipped')}
                      </span>
                    ` : isPreviewing ? `
                      <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 border border-amber-300 dark:border-amber-700 animate-pulse">
                        👁️ Previewing
                      </span>
                    ` : isOwned ? `
                      <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
                        ${t('owned')}
                      </span>
                    ` : `
                      <span class="flex items-center gap-1 text-xs font-black text-amber-500">
                        🪙 ${item.price}
                      </span>
                    `}
                  </div>

                  <!-- Item Visual Representation -->
                  <div class="p-6 rounded-2xl ${item.previewClass || 'bg-slate-50 dark:bg-slate-800/50'} flex items-center justify-center text-4xl group-hover:scale-105 transition shadow-sm">
                    ${item.icon}
                  </div>

                  <!-- Item Details -->
                  <div>
                    <h4 class="text-sm font-black text-slate-900 dark:text-white leading-tight">${item.name}</h4>
                    <p class="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">${item.description}</p>
                  </div>
                </div>

                <!-- Action Buttons: Preview, Equip, or Buy -->
                <div class="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                  <button class="btn-preview-item py-2 px-3 rounded-xl border ${isPreviewing ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/40 text-amber-600' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'} text-xs font-bold transition" data-item-id="${item.id}" title="${t('previewItem')}">
                    👁️
                  </button>

                  ${isEquipped ? `
                    <button class="btn-unequip-item flex-1 py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold hover:bg-slate-200 transition" data-category="${item.category}">
                      ${t('unequip')}
                    </button>
                  ` : isOwned ? `
                    <button class="btn-equip-item flex-1 py-2 px-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-black shadow-md shadow-teal-600/30 transition" data-item-id="${item.id}">
                      ✨ ${t('equip')}
                    </button>
                  ` : `
                    <button class="btn-buy-item flex-1 py-2 px-3 rounded-xl text-xs font-black transition flex items-center justify-center gap-1.5 ${canAfford ? 'card-gradient text-white shadow-md hover:opacity-95' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'}" data-item-id="${item.id}" ${!canAfford ? 'disabled' : ''}>
                      <span>🛒</span>
                      <span>${canAfford ? `${t('buyFor')} ${item.price}` : t('notEnoughCoins')}</span>
                    </button>
                  `}
                </div>

              </div>
            `;
          }).join('')}
        </div>

      </div>
    `;

    attachEvents();
  }

  function attachEvents() {
    // Mode Switcher (Shop vs Inventory)
    const tabShop = container.querySelector('#tab-shop-view');
    const tabInv = container.querySelector('#tab-inventory-view');

    if (tabShop && tabInv) {
      tabShop.addEventListener('click', () => {
        sound.playClick();
        activeTab = 'shop';
        render();
      });
      tabInv.addEventListener('click', () => {
        sound.playClick();
        activeTab = 'inventory';
        render();
      });
    }

    // Category Filter Buttons
    container.querySelectorAll('.filter-category-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        sound.playClick();
        activeCategory = btn.dataset.cat;
        render();
      });
    });

    // Clear Preview
    const btnClearPrev = container.querySelector('#btn-clear-preview');
    if (btnClearPrev) {
      btnClearPrev.addEventListener('click', () => {
        sound.playClick();
        previewItem = null;
        state.applyThemePalette();
        render();
      });
    }

    // Item Preview Buttons (Background Theme shift)
    container.querySelectorAll('.btn-preview-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const itemId = btn.dataset.itemId;
        previewItem = SHOP_ITEMS.find(i => i.id === itemId);
        sound.playClick();
        
        if (previewItem?.category === 'themes') {
          state.applyThemePalette(previewItem.id);
        }
        
        render();
      });
    });

    // Item Equip
    container.querySelectorAll('.btn-equip-item, .btn-dock-equip').forEach(btn => {
      btn.addEventListener('click', () => {
        const itemId = btn.dataset.itemId;
        state.equipItem(itemId);
        previewItem = null;
        state.applyThemePalette();
        render();
      });
    });

    // Item Unequip
    container.querySelectorAll('.btn-unequip-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.category;
        state.unequipItem(cat);
        previewItem = null;
        state.applyThemePalette();
        render();
      });
    });

    // Item Buy
    container.querySelectorAll('.btn-buy-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const itemId = btn.dataset.itemId;
        try {
          state.buyShopItem(itemId);
          previewItem = null;
          state.applyThemePalette();
          render();
        } catch (err) {
          alert(err.message);
        }
      });
    });
  }

  render();
}

