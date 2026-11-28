// Google Ads e GA4 (base: tags.js da 047 UltraLeve, 2026-11-28). Mede o clique no WhatsApp, que é a
// única conversão do site. Os IDs vêm do site.config.json ("tags"); vazios, o arquivo não faz nada.
//   ads             Google Ads > Admin > Configurações da conta, formato AW-123456789
//   rotuloWhatsapp  ação de conversão "Clique no WhatsApp" (tipo Site, manual com código): o send_to
//                   mostra AW-123456789/AbC-D_efGh12345, aqui vai só a parte depois da barra
//   ga4             GA4 > Admin > Fluxos de dados, formato G-XXXXXXXXXX
// O gtag.js só baixa com o navegador ocioso depois do load, ou no primeiro clique no WhatsApp: o
// dataLayer guarda o que for disparado antes. Cada evento leva o serviço (o que está entre
// asteriscos na mensagem), a página (home ou o slug da LP) e a seção de onde saiu o clique.
;(() => {
  const T = { ads: '{{cfg.tags.ads}}', rotuloWhatsapp: '{{cfg.tags.rotuloWhatsapp}}', ga4: '{{cfg.tags.ga4}}' }
  const temAds = /^AW-\d+$/.test(T.ads)
  const temGa4 = /^G-[A-Z0-9]+$/.test(T.ga4)
  if (!temAds && !temGa4) return

  window.dataLayer = window.dataLayer || []
  function gtag() { window.dataLayer.push(arguments) }
  window.gtag = window.gtag || gtag
  gtag('js', new Date())
  if (temAds) gtag('config', T.ads)
  if (temGa4) gtag('config', T.ga4)

  let carregando = false
  const carregar = () => {
    if (carregando) return
    carregando = true
    const s = document.createElement('script')
    s.async = true
    s.src = `https://www.googletagmanager.com/gtag/js?id=${temAds ? T.ads : T.ga4}`
    document.head.appendChild(s)
  }
  addEventListener('load', () => ('requestIdleCallback' in window ? requestIdleCallback(carregar, { timeout: 4000 }) : setTimeout(carregar, 2500)))

  const pagina = () => location.pathname.replace(/^\/+|\/+$/g, '').replace(/\/?index\.html$/, '') || 'home'
  const servico = (href) => {
    try {
      const m = decodeURIComponent((href.split('text=')[1] || '').replace(/\+/g, ' ')).match(/\*([^*]+)\*/)
      if (m) return m[1]
    } catch (e) { /* link estranho não derruba o clique */ }
    return 'geral'
  }
  const origem = (el) => {
    for (let no = el; no && no !== document.body; no = no.parentElement) {
      if (no.classList.contains('flutuante')) return 'botao-flutuante'
      if (no.classList.contains('topo') || no.classList.contains('painel')) return 'cabecalho'
      if (no.classList.contains('rodape')) return 'rodape'
      if (no.id) return no.id
    }
    return 'pagina'
  }

  // um ouvinte só, na captura: pega todo link de WhatsApp sem marcar nada no HTML
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]')
    if (!a) return
    const href = a.getAttribute('href') || ''
    if (!/wa\.me\/|api\.whatsapp\.com/.test(href)) return
    carregar()
    const dados = { servico: servico(href), pagina: pagina(), origem: origem(a) }
    if (temGa4) gtag('event', 'clique_whatsapp', dados)
    // o link abre em aba nova, a página não descarrega: não precisa segurar a navegação
    if (temAds && T.rotuloWhatsapp) gtag('event', 'conversion', { send_to: `${T.ads}/${T.rotuloWhatsapp}` })
  }, true)
})()
