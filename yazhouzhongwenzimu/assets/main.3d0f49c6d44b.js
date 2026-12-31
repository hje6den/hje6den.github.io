
(function(){
  "use strict";

  /* ---------- 移动端导航折叠 ---------- */
  var menuBtn = document.getElementById('menuBtn');
  var mainNav = document.getElementById('mainNav');
  menuBtn.addEventListener('click', function(){
    var open = mainNav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.textContent = open ? '关闭' : '菜单';
  });
  mainNav.addEventListener('click', function(e){
    if(e.target.tagName === 'A' && window.innerWidth < 900){
      mainNav.classList.remove('open');
      menuBtn.setAttribute('aria-expanded','false');
      menuBtn.textContent = '菜单';
    }
  });

  /* ---------- 导航高亮（滚动联动） ---------- */
  var navLinks = Array.prototype.slice.call(mainNav.querySelectorAll('a'));
  var sections = navLinks.map(function(a){
    return document.querySelector(a.getAttribute('href'));
  });
  function syncNav(){
    var pos = window.scrollY + 140;
    var idx = 0;
    sections.forEach(function(sec, i){
      if(sec && sec.offsetTop <= pos) idx = i;
    });
    navLinks.forEach(function(a,i){ a.classList.toggle('active', i === idx); });
  }
  window.addEventListener('scroll', syncNav, {passive:true});
  syncNav();

  /* ---------- 搜索 & 标签筛选 ---------- */
  var cards = Array.prototype.slice.call(document.querySelectorAll('#cardGrid .card'));
  var chips = Array.prototype.slice.call(document.querySelectorAll('#chipGroup .chip'));
  var searchInput = document.getElementById('searchInput');
  var searchBtn = document.getElementById('searchBtn');
  var resultHint = document.getElementById('resultHint');
  var emptyTip = document.getElementById('emptyTip');
  var currentTag = '全部';

  function applyFilter(){
    var kw = searchInput.value.trim().toLowerCase();
    var shown = 0;
    cards.forEach(function(card){
      var tag = card.getAttribute('data-tag') || '';
      var keys = (card.getAttribute('data-keys') || '').toLowerCase() + ' ' + card.textContent.toLowerCase();
      var tagOk = (currentTag === '全部') || (tag === currentTag);
      var kwOk = (kw === '') || (keys.indexOf(kw) !== -1);
      var ok = tagOk && kwOk;
      card.style.display = ok ? '' : 'none';
      if(ok) shown++;
    });
    resultHint.textContent = '当前显示 ' + shown + ' 条字幕主题条目' + (kw ? '（关键词：' + searchInput.value.trim() + '）' : '') + '。';
    emptyTip.classList.toggle('show', shown === 0);
  }

  chips.forEach(function(chip){
    chip.addEventListener('click', function(){
      chips.forEach(function(c){ c.classList.remove('active'); });
      chip.classList.add('active');
      currentTag = chip.getAttribute('data-tag');
      applyFilter();
    });
  });

  searchBtn.addEventListener('click', applyFilter);
  searchInput.addEventListener('input', applyFilter);
  searchInput.addEventListener('keydown', function(e){
    if(e.key === 'Enter'){ e.preventDefault(); applyFilter(); }
  });

  /* ---------- 点赞 ---------- */
  var likeBtn = document.getElementById('likeBtn');
  var likeCount = document.getElementById('likeCount');
  var liked = false;
  likeBtn.addEventListener('click', function(){
    liked = !liked;
    var n = parseInt(likeCount.textContent, 10);
    n = liked ? n + 1 : n - 1;
    likeCount.textContent = String(n);
    likeBtn.classList.toggle('on', liked);
    likeBtn.setAttribute('aria-pressed', liked ? 'true' : 'false');
  });

  /* ---------- 收藏切换 ---------- */
  var favBtn = document.getElementById('favBtn');
  var favOn = false;
  favBtn.addEventListener('click', function(){
    favOn = !favOn;
    favBtn.classList.toggle('on', favOn);
    favBtn.setAttribute('aria-pressed', favOn ? 'true' : 'false');
    favBtn.textContent = favOn ? '★ 已收藏' : '☆ 收藏本页';
    showToast(favOn ? '已加入收藏，可在本页继续查阅' : '已取消收藏');
  });

  /* ---------- Toast ---------- */
  var toast = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg){
    toast.textContent = msg;
    toast.classList.add('show');
    if(toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){
      toast.classList.remove('show');
    }, 2200);
  }

  /* ---------- 复制链接 ---------- */
  var copyBtn = document.getElementById('copyBtn');
  copyBtn.addEventListener('click', function(){
    var url = window.location.href;
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(url).then(function(){
        showToast('链接已复制到剪贴板');
      }, function(){
        showToast('复制失败，请手动复制地址栏链接');
      });
    } else {
      showToast('当前环境不支持自动复制，请手动复制地址栏链接');
    }
  });

  /* ---------- 分享 ---------- */
  var shareBtn = document.getElementById('shareBtn');
  shareBtn.addEventListener('click', function(){
    var data = {
      title: document.title,
      text: '亚洲中文字慕日产高清中文字幕 · 高清字幕主题与画质解析',
      url: window.location.href
    };
    if(navigator.share){
      navigator.share(data).then(function(){
        showToast('已唤起系统分享');
      }, function(){
        showToast('已取消分享');
      });
    } else {
      showToast('当前环境不支持系统分享，可点击复制链接');
    }
  });

  /* ---------- FAQ 展开折叠 ---------- */
  var faqItems = Array.prototype.slice.call(document.querySelectorAll('#faqList .faq-item'));
  faqItems.forEach(function(item){
    var q = item.querySelector('.faq-q');
    q.addEventListener('click', function(){
      var open = item.classList.toggle('open');
      q.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  /* ---------- 弹窗 ---------- */
  var modal = document.getElementById('modal');
  var modalTitle = document.getElementById('modalTitle');
  var modalBody = document.getElementById('modalBody');
  var modalClose = document.getElementById('modalClose');
  var lastFocus = null;

  function openModal(title, body){
    lastFocus = document.activeElement;
    modalTitle.textContent = title;
    modalBody.textContent = body;
    modal.classList.add('show');
    modalClose.focus();
  }
  function closeModal(){
    modal.classList.remove('show');
    if(lastFocus && lastFocus.focus) lastFocus.focus();
  }

  document.getElementById('aboutInfoBtn').addEventListener('click', function(){
    openModal('内容说明',
      '本页面以高清中文字幕的呈现逻辑为线索，围绕主题分类、画质维度与版本形态进行整理，供读者在检索与比较时参考。页面中的搜索、筛选与收藏等操作均在本地即时完成，不涉及数据上传。');
  });

  document.getElementById('reportBtn').addEventListener('click', function(){
    openModal('反馈建议',
      '如发现条目分类不清、术语译法不一致或描述需要补充，欢迎记录具体位置与说明。本页面仅提供信息整理层面的参考，所有反馈建议都会用于后续内容优化。');
  });

  modalClose.addEventListener('click', closeModal);
  modal.addEventListener('click', function(e){
    if(e.target === modal) closeModal();
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && modal.classList.contains('show')) closeModal();
  });

  /* ---------- 卡片键盘交互 ---------- */
  cards.forEach(function(card){
    card.addEventListener('keydown', function(e){
      if(e.key === 'Enter' || e.key === ' '){
        e.preventDefault();
        card.style.transform = 'translateY(-4px)';
        setTimeout(function(){ card.style.transform = ''; }, 220);
      }
    });
  });

  /* ---------- 回到顶部 ---------- */
  var toTop = document.getElementById('toTop');
  function syncTop(){
    toTop.classList.toggle('show', window.scrollY > 480);
  }
  window.addEventListener('scroll', syncTop, {passive:true});
  syncTop();
  toTop.addEventListener('click', function(){
    window.scrollTo({top:0, behavior:'smooth'});
  });

  /* 初始化 */
  applyFilter();
})();
