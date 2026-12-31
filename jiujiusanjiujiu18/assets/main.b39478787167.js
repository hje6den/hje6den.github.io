
(function(){
  "use strict";

  /* ---------- Mobile nav ---------- */
  var navToggle = document.getElementById('navToggle');
  var mainNav = document.getElementById('mainNav');
  navToggle.addEventListener('click', function(){
    var open = mainNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  mainNav.addEventListener('click', function(e){
    if(e.target.tagName === 'A' && window.innerWidth < 900){
      mainNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded','false');
    }
  });

  /* ---------- Toast ---------- */
  var toast = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg){
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toast.classList.remove('show'); }, 2200);
  }

  /* ---------- Search + tag filter ---------- */
  var searchInput = document.getElementById('searchInput');
  var searchClear = document.getElementById('searchClear');
  var searchHint = document.getElementById('searchHint');
  var resultCount = document.getElementById('resultCount');
  var emptyState = document.getElementById('emptyState');
  var grid = document.getElementById('articleGrid');
  var cards = Array.prototype.slice.call(grid.querySelectorAll('.article'));
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var activeTag = '全部';

  function applyFilter(){
    var q = searchInput.value.trim().toLowerCase();
    var visible = 0;
    cards.forEach(function(card){
      var tag = card.getAttribute('data-tag');
      var text = (card.textContent + ' ' + card.getAttribute('data-keywords')).toLowerCase();
      var matchTag = (activeTag === '全部') || (tag === activeTag);
      var matchText = (q === '') || (text.indexOf(q) !== -1);
      if(matchTag && matchText){
        card.style.display = '';
        visible++;
      }else{
        card.style.display = 'none';
      }
    });
    resultCount.textContent = '当前显示 ' + visible + ' 条内容';
    emptyState.classList.toggle('show', visible === 0);
    if(q !== ''){
      searchHint.textContent = '已按关键词“' + searchInput.value.trim() + '”过滤' + (activeTag === '全部' ? '' : '，并限定分类“' + activeTag + '”') + '。';
    }else{
      searchHint.textContent = (activeTag === '全部') ? '未输入关键词，正在显示全部内容。' : '正在显示分类“' + activeTag + '”下的内容。';
    }
  }

  searchInput.addEventListener('input', applyFilter);
  searchClear.addEventListener('click', function(){
    searchInput.value = '';
    applyFilter();
    searchInput.focus();
  });
  searchInput.addEventListener('keydown', function(e){
    if(e.key === 'Enter'){
      e.preventDefault();
      applyFilter();
    }
  });

  chips.forEach(function(chip){
    chip.addEventListener('click', function(){
      chips.forEach(function(c){ c.setAttribute('aria-pressed','false'); });
      chip.setAttribute('aria-pressed','true');
      activeTag = chip.getAttribute('data-tag');
      applyFilter();
    });
  });
  applyFilter();

  /* ---------- Like / Save / Report ---------- */
  var modalMask = document.getElementById('modalMask');
  var modalTitle = document.getElementById('modalTitle');
  var modalText = document.getElementById('modalText');
  var modalConfirm = document.getElementById('modalConfirm');
  var modalClose = document.getElementById('modalClose');
  var lastFocused = null;

  function openModal(title, text, confirmLabel){
    modalTitle.textContent = title;
    modalText.textContent = text;
    modalConfirm.textContent = confirmLabel;
    lastFocused = document.activeElement;
    modalMask.classList.add('show');
    modalConfirm.focus();
  }
  function closeModal(){
    modalMask.classList.remove('show');
    if(lastFocused && typeof lastFocused.focus === 'function'){ lastFocused.focus(); }
  }

  modalClose.addEventListener('click', closeModal);
  modalMask.addEventListener('click', function(e){
    if(e.target === modalMask){ closeModal(); }
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && modalMask.classList.contains('show')){ closeModal(); }
  });
  modalConfirm.addEventListener('click', function(){
    closeModal();
    showToast('反馈已提交，感谢你的说明');
  });

  grid.addEventListener('click', function(e){
    var btn = e.target.closest('button');
    if(!btn){ return; }

    if(btn.classList.contains('like-btn')){
      var countEl = btn.querySelector('.count');
      var n = parseInt(countEl.textContent, 10) || 0;
      var liked = btn.classList.toggle('liked');
      btn.setAttribute('aria-pressed', liked ? 'true' : 'false');
      countEl.textContent = liked ? (n + 1) : Math.max(0, n - 1);
      showToast(liked ? '已点赞，计数增加 1' : '已取消点赞');
    }

    if(btn.classList.contains('save-btn')){
      var saved = btn.classList.toggle('saved');
      btn.setAttribute('aria-pressed', saved ? 'true' : 'false');
      btn.textContent = saved ? '★ 已收藏' : '☆ 收藏';
      showToast(saved ? '已加入收藏' : '已取消收藏');
    }

    if(btn.classList.contains('report-btn')){
      if(btn.classList.contains('reported')){
        showToast('这条内容已经反馈过了');
        return;
      }
      openModal('反馈该内容', '如这条内容存在描述错误或显示异常，可点击提交，我们会记录本次反馈。', '确认反馈');
      modalConfirm.addEventListener('click', function once(){
        btn.classList.add('reported');
        btn.textContent = '已反馈';
        modalConfirm.removeEventListener('click', once);
      });
    }
  });

  /* ---------- FAQ ---------- */
  var faqQs = Array.prototype.slice.call(document.querySelectorAll('.faq-q'));
  faqQs.forEach(function(q){
    q.addEventListener('click', function(){
      var expanded = q.getAttribute('aria-expanded') === 'true';
      var panel = q.nextElementSibling;
      q.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      panel.classList.toggle('open', !expanded);
    });
  });

  /* ---------- Copy link ---------- */
  var copyBtn = document.getElementById('copyLinkBtn');
  copyBtn.addEventListener('click', function(){
    var url = window.location.href;
    function fallback(){
      var ta = document.createElement('textarea');
      ta.value = url;
      ta.setAttribute('readonly','');
      ta.style.position = 'absolute';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try{ document.execCommand('copy'); }catch(err){}
      document.body.removeChild(ta);
      showToast('页面链接已复制');
    }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(url).then(function(){
        showToast('页面链接已复制');
      }).catch(fallback);
    }else{
      fallback();
    }
  });

  /* ---------- Share hint ---------- */
  var shareBtn = document.getElementById('shareBtn');
  shareBtn.addEventListener('click', function(){
    showToast('可复制本页链接后粘贴到聊天窗口分享');
  });

  /* ---------- Back to top ---------- */
  var backTop = document.getElementById('backTop');
  function onScroll(){
    if(window.scrollY > 420){ backTop.classList.add('show'); }
    else{ backTop.classList.remove('show'); }
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();
  backTop.addEventListener('click', function(){
    window.scrollTo({top:0, behavior:'smooth'});
  });

})();
