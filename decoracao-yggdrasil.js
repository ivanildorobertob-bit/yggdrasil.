(function () {
  function injetarDecoracaoYggdrasil() {
    if (document.getElementById('estilo-decoracao-yggdrasil')) return;

    const style = document.createElement('style');
    style.id = 'estilo-decoracao-yggdrasil';
    style.textContent = `
      body.yggdrasil-decorado {
        position: relative;
        min-height: 100vh;
        margin: 0;
        overflow-x: hidden;
        background-color: #07060b;
        background-image:
          radial-gradient(circle at 50% 14%, rgba(228, 228, 231, 0.11), transparent 46%),
          radial-gradient(circle at 12% 28%, rgba(168, 85, 247, 0.08), transparent 42%),
          radial-gradient(circle at 88% 72%, rgba(56, 189, 248, 0.06), transparent 45%);
        color: #f4f4f5;
        font-family: 'Segoe UI', Arial, sans-serif;
      }

      body.yggdrasil-decorado .yggdrasil-fundo-ornamento {
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100vh;
        pointer-events: none;
        z-index: 0;
        opacity: 0.42;
      }

      body.yggdrasil-decorado .login-wrapper {
        position: relative;
        z-index: 1;
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
        box-sizing: border-box;
      }

      body.yggdrasil-decorado .login-card {
        position: relative;
        width: 100%;
        max-width: 420px;
        background: rgba(13, 12, 19, 0.92);
        border: 1px solid rgba(228, 228, 231, 0.18);
        border-radius: 18px;
        padding: 28px 24px;
        box-sizing: border-box;
        box-shadow:
          0 24px 60px rgba(0, 0, 0, 0.65),
          inset 0 1px 0 rgba(255, 255, 255, 0.06);
        backdrop-filter: blur(8px);
      }

      body.yggdrasil-decorado .marca-topo {
        text-align: center;
        margin-bottom: 20px;
      }

      body.yggdrasil-decorado .logo-arvore {
        width: 116px;
        height: 116px;
        margin: 0 auto 10px;
        border-radius: 999px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: radial-gradient(circle, rgba(244, 244, 245, 0.08) 0%, rgba(9, 9, 11, 0) 72%);
        box-shadow: 0 0 28px rgba(228, 228, 231, 0.08);
      }

      body.yggdrasil-decorado .logo-svg {
        width: 100%;
        height: 100%;
        display: block;
      }

      body.yggdrasil-decorado .subtitulo-logo {
        letter-spacing: 0.14em;
        font-size: 11px;
        color: #a1a1aa;
      }
    `;
    document.head.appendChild(style);
    document.body.classList.add('yggdrasil-decorado');

    if (!document.getElementById('yggdrasil-fundo-ornamento')) {
      const svgFundo = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svgFundo.setAttribute('id', 'yggdrasil-fundo-ornamento');
      svgFundo.setAttribute('class', 'yggdrasil-fundo-ornamento');
      svgFundo.setAttribute('viewBox', '0 0 1440 900');
      svgFundo.setAttribute('preserveAspectRatio', 'xMidYMid slice');
      svgFundo.setAttribute('aria-hidden', 'true');

      svgFundo.innerHTML = `
        <g stroke="rgba(212, 212, 216, 0.14)" fill="none" stroke-linecap="round">
          <path d="M-20 120 C120 140, 210 210, 320 290" stroke-width="2.2"/>
          <path d="M140 155 C195 110, 250 95, 315 80" stroke-width="1.4"/>
          <path d="M220 218 C280 205, 340 215, 405 240" stroke-width="1.3"/>

          <path d="M1460 140 C1310 175, 1210 245, 1100 330" stroke-width="2.2"/>
          <path d="M1280 185 C1220 130, 1160 110, 1090 95" stroke-width="1.4"/>
          <path d="M1190 260 C1120 250, 1060 265, 995 295" stroke-width="1.3"/>

          <path d="M720 0 C715 70, 725 120, 720 175" stroke-width="1.6"/>
          <path d="M720 85 C670 55, 625 40, 575 28" stroke-width="1.2"/>
          <path d="M720 85 C770 55, 815 40, 865 28" stroke-width="1.2"/>
        </g>
      `;

      document.body.prepend(svgFundo);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injetarDecoracaoYggdrasil);
  } else {
    injetarDecoracaoYggdrasil();
  }
})();