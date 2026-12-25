    const CSS = `
.dsmc-root{position:relative;min-width:0;display:inline-flex;}
.dsmc-trigger{display:inline-flex;align-items:center;gap:5px;min-width:0;max-width:360px;height:28px;padding:0 7px 0 5px;border:0;border-radius:var(--dsw-radius-sm,8px);background:transparent;color:var(--dsw-alias-label-secondary,rgba(60,60,67,.72));font-size:13px;line-height:20px;font-weight:400;cursor:pointer;outline:none;transition:background .16s ease,transform .2s cubic-bezier(.2,.8,.2,1),box-shadow .2s ease;}
.dsmc-trigger:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover,rgba(0,0,0,.055));transform:translateY(-.5px);}
.dsmc-trigger:active:not(:disabled){transform:scale(.97);}
.dsmc-trigger:focus-visible{box-shadow:0 0 0 2px var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#0A84FF));}
.dsmc-trigger:disabled{opacity:.45;cursor:default;}
.dsmc-trigger-mark{display:inline-flex;flex:0 0 auto;align-items:center;justify-content:center;color:var(--dsw-alias-label-tertiary,rgba(60,60,67,.5));}
.dsmc-trigger-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.dsmc-trigger-effort{flex:1000 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-left:1px;padding:0 6px;border-radius:6px;background:color-mix(in srgb,rgba(60,60,67,.08) 100%,transparent);color:var(--dsw-alias-label-caption,rgba(60,60,67,.5));font-size:11px;font-weight:600;line-height:17px;}
.dsmc-chevron{flex:0 0 auto;color:var(--dsw-alias-label-caption,rgba(60,60,67,.42));transition:transform .22s cubic-bezier(.2,.8,.2,1);}
.dsmc-chevron.is-open{transform:rotate(180deg);}
.dsmc-menu{position:fixed;z-index:1200;display:flex;flex-direction:column;overflow:hidden;padding:10px;isolation:isolate;border:.5px solid rgba(255,255,255,.6);border-radius:20px;background-color:color-mix(in srgb,var(--dsw-alias-bg-module-platform,#f4f5f9) 62%,transparent);background-image:linear-gradient(158deg,rgba(255,255,255,.5) 0%,rgba(255,255,255,.12) 30%,rgba(255,255,255,0) 54%),radial-gradient(130% 100% at 100% 100%,rgba(10,132,255,.12),rgba(10,132,255,0) 62%),radial-gradient(90% 70% at 0% 0%,rgba(255,255,255,.35),rgba(255,255,255,0) 60%);box-shadow:0 1px 0 rgba(255,255,255,.75) inset,0 0 0 .5px rgba(15,23,42,.08),0 2px 6px rgba(15,23,42,.08),0 24px 60px -12px rgba(15,23,42,.28);-webkit-backdrop-filter:blur(18px) saturate(155%);backdrop-filter:blur(18px) saturate(155%);color:var(--dsw-alias-label-primary,#1d1d1f);font-family:inherit;animation:dsmc-pop .22s cubic-bezier(.2,.8,.2,1);transform-origin:bottom right;}
.dsmc-menu::before{display:none;}
.dsmc-menu::after{content:'';position:absolute;top:0;left:12%;right:12%;z-index:2;height:1px;border-radius:1px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.95),transparent);pointer-events:none;}
.dsmc-menu>*{position:relative;z-index:1;}
@keyframes dsmc-pop{from{opacity:0}to{opacity:1}}
.dsmc-search{display:flex;align-items:center;gap:7px;height:36px;margin:2px 2px 10px;padding:0 11px;border:.5px solid rgba(15,23,42,.08);border-radius:12px;background:color-mix(in srgb,var(--dsw-alias-bg-inputs,#fff) 52%,transparent);box-shadow:inset 0 1px 2px rgba(15,23,42,.05),0 1px 0 rgba(255,255,255,.55);transition:background .18s ease,box-shadow .18s ease,border-color .18s ease;}
.dsmc-search:focus-within{border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary,#0A84FF) 30%,transparent);background:color-mix(in srgb,var(--dsw-alias-bg-inputs,#fff) 78%,transparent);box-shadow:inset 0 1px 2px rgba(15,23,42,.05),0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-business-primary,#0A84FF) 16%,transparent);}
.dsmc-search-icon{flex:0 0 auto;color:var(--dsw-alias-label-caption,rgba(60,60,67,.4));}
.dsmc-search-input{flex:1;min-width:0;border:0;outline:0;background:transparent;color:inherit;font-size:13px;line-height:20px;}
.dsmc-search-input::placeholder{color:var(--dsw-alias-label-caption,rgba(60,60,67,.4));}
.dsmc-search-clear{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;padding:0;border:0;border-radius:50%;background:color-mix(in srgb,var(--dsw-alias-label-tertiary,rgba(60,60,67,.4)) 14%,transparent);color:var(--dsw-alias-label-secondary,rgba(60,60,67,.6));cursor:pointer;transition:background .14s ease,transform .18s cubic-bezier(.2,.8,.2,1);}
.dsmc-search-clear:hover{background:color-mix(in srgb,var(--dsw-alias-label-tertiary,rgba(60,60,67,.4)) 24%,transparent);transform:scale(1.08);}
.dsmc-error{display:flex;align-items:flex-start;gap:7px;margin:0 2px 8px;padding:8px 10px;border-radius:11px;background:var(--dsw-alias-interactive-bg-hover-danger,rgba(255,59,48,.1));color:var(--dsw-alias-state-error-primary,#FF3B30);font-size:12px;line-height:17px;}
.dsmc-body{display:flex;flex:1;min-height:0;gap:8px;}
.dsmc-nav{display:flex;flex:0 0 154px;flex-direction:column;gap:2px;padding:4px;overflow-y:auto;}
.dsmc-nav-sep{height:1px;margin:6px 10px;background:linear-gradient(90deg,transparent,rgba(15,23,42,.1),transparent);}
.dsmc-nav-item{display:flex;align-items:center;gap:8px;width:100%;min-height:33px;padding:0 10px;border:.5px solid transparent;border-radius:10px;background:transparent;color:var(--dsw-alias-label-secondary,rgba(60,60,67,.72));font-size:12.5px;text-align:left;cursor:pointer;transition:background .18s ease,color .18s ease,border-color .18s ease,box-shadow .22s ease,transform .22s cubic-bezier(.2,.8,.2,1);}
.dsmc-nav-item:hover{background:color-mix(in srgb,#fff 46%,transparent);transform:translateX(2px);}
.dsmc-nav-item:active{transform:scale(.975);}
.dsmc-nav-item.is-active{border-color:rgba(255,255,255,.7);background:linear-gradient(180deg,rgba(255,255,255,.94),rgba(255,255,255,.68));color:var(--dsw-alias-state-business-primary,#0A84FF);font-weight:650;box-shadow:0 1px 2px rgba(15,23,42,.08),0 5px 14px -6px rgba(15,23,42,.16),inset 0 1px 0 #fff;}
.dsmc-nav-label{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.dsmc-nav-count{display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:18px;padding:0 5px;border-radius:999px;background:color-mix(in srgb,rgba(60,60,67,.1) 100%,transparent);color:var(--dsw-alias-label-caption,rgba(60,60,67,.45));font-size:10px;font-weight:600;font-variant-numeric:tabular-nums;transition:background .18s ease,color .18s ease;}
.dsmc-nav-item.is-active .dsmc-nav-count{background:color-mix(in srgb,var(--dsw-alias-state-business-primary,#0A84FF) 14%,transparent);color:var(--dsw-alias-state-business-primary,#0A84FF);}
.dsmc-content{flex:1;min-width:0;overflow-x:hidden;overflow-y:auto;padding:1px 4px 4px 2px;scroll-behavior:auto;}
.dsmc-content::-webkit-scrollbar,.dsmc-nav::-webkit-scrollbar{width:8px;}
.dsmc-content::-webkit-scrollbar-thumb,.dsmc-nav::-webkit-scrollbar-thumb{border:3px solid transparent;border-radius:8px;background-clip:padding-box;background:rgba(60,60,67,.18);}
.dsmc-content::-webkit-scrollbar-thumb:hover,.dsmc-nav::-webkit-scrollbar-thumb:hover{background:rgba(60,60,67,.3);background-clip:padding-box;border:3px solid transparent;}
.dsmc-empty{padding:38px 16px;text-align:center;color:var(--dsw-alias-label-tertiary,rgba(60,60,67,.48));font-size:12.5px;line-height:18px;}
.dsmc-group{margin-bottom:8px;}
.dsmc-group-title{position:sticky;top:0;z-index:2;padding:8px 10px 6px;font-size:10.5px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:var(--dsw-alias-label-caption,rgba(60,60,67,.42));background:linear-gradient(180deg,color-mix(in srgb,var(--dsw-alias-bg-module-platform,#f4f5f9) 94%,transparent) 78%,transparent);}
.dsmc-row{position:relative;display:flex;align-items:center;gap:2px;min-height:50px;margin:2px 0;border-radius:13px;content-visibility:auto;contain-intrinsic-size:auto 54px;animation:dsmc-row-in .28s cubic-bezier(.2,.8,.2,1) backwards;animation-delay:calc(var(--dsmc-i,0) * 12ms);transition:transform .22s cubic-bezier(.2,.8,.2,1),background .18s ease,box-shadow .22s ease;}
@keyframes dsmc-row-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.dsmc-group>.dsmc-row:nth-child(n+13){animation:none;}
.dsmc-row::before{content:'';position:absolute;left:2px;top:14px;bottom:14px;width:3px;border-radius:3px;background:linear-gradient(180deg,#34a1ff,#0a84ff);box-shadow:0 0 10px rgba(10,132,255,.55);opacity:0;transform:scaleY(.25);transition:opacity .2s ease,transform .28s cubic-bezier(.2,.9,.25,1);}
.dsmc-row:hover{background:linear-gradient(180deg,rgba(255,255,255,.72),rgba(255,255,255,.42));transform:translateY(-1px);box-shadow:0 1px 0 rgba(255,255,255,.85) inset,0 6px 18px -10px rgba(15,23,42,.2);}
.dsmc-row:active{transform:scale(.986);transition-duration:.08s;}
.dsmc-row.is-selected{background:linear-gradient(180deg,color-mix(in srgb,var(--dsw-alias-state-business-primary,#0A84FF) 15%,rgba(255,255,255,.5)),color-mix(in srgb,var(--dsw-alias-state-business-primary,#0A84FF) 9%,rgba(255,255,255,.35)));box-shadow:inset 0 0 0 .5px color-mix(in srgb,var(--dsw-alias-state-business-primary,#0A84FF) 24%,transparent),inset 0 1px 0 rgba(255,255,255,.7),0 6px 18px -10px rgba(10,132,255,.35);}
.dsmc-row:hover::before,.dsmc-row.is-selected::before{opacity:1;transform:scaleY(1);}
.dsmc-row-main{display:flex;flex:1;align-items:center;gap:10px;min-width:0;height:50px;padding:7px 9px;border:0;background:transparent;color:inherit;text-align:left;cursor:pointer;border-radius:13px;}
.dsmc-row-main:disabled{cursor:wait;opacity:.7;}
.dsmc-brand{display:inline-flex;flex:0 0 auto;align-items:center;justify-content:center;border-radius:10px;background:linear-gradient(150deg,color-mix(in srgb,var(--dsmc-brand) 82%,white) 0%,var(--dsmc-brand) 58%,color-mix(in srgb,var(--dsmc-brand) 82%,black) 100%);color:#fff;font-size:12px;font-weight:700;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),inset 0 -2px 4px rgba(0,0,0,.14),0 3px 8px color-mix(in srgb,var(--dsmc-brand) 28%,transparent);transition:transform .28s cubic-bezier(.2,.9,.3,1.5),box-shadow .26s ease;}
.dsmc-row:hover .dsmc-brand{transform:scale(1.1) rotate(-4deg);box-shadow:inset 0 1px 0 rgba(255,255,255,.4),inset 0 -2px 4px rgba(0,0,0,.14),0 8px 18px -4px color-mix(in srgb,var(--dsmc-brand) 48%,transparent);}
.dsmc-brand-icon{background:linear-gradient(180deg,#ffffff,#eef0f5);box-shadow:inset 0 0 0 .5px rgba(15,23,42,.09),0 2px 7px rgba(15,23,42,.12);}
.dsmc-brand-img{display:block;width:66%;height:66%;object-fit:contain;pointer-events:none;}
.dsmc-row:hover .dsmc-brand-icon{box-shadow:inset 0 0 0 .5px rgba(15,23,42,.08),0 8px 18px -6px color-mix(in srgb,var(--dsmc-brand) 42%,transparent);}
.dsmc-row-copy{display:flex;flex:1;flex-direction:column;min-width:0;gap:2px;}
.dsmc-row-title-line{display:flex;align-items:center;gap:6px;min-width:0;}
.dsmc-row-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;line-height:18px;font-weight:600;letter-spacing:-.01em;}
.dsmc-row-sub{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--dsw-alias-label-caption,rgba(60,60,67,.46));font-size:11px;line-height:15px;}
.dsmc-free-tag{flex:0 0 auto;padding:1px 7px;border-radius:999px;background:linear-gradient(180deg,rgba(52,199,89,.22),rgba(52,199,89,.12));color:#178a3c;font-size:10px;font-weight:700;line-height:16px;box-shadow:inset 0 0 0 .5px rgba(38,168,74,.28),inset 0 1px 0 rgba(255,255,255,.6);}
.dsmc-badge{flex:0 0 auto;padding:1px 7px;border-radius:999px;background:linear-gradient(180deg,rgba(10,132,255,.16),rgba(10,132,255,.09));color:var(--dsw-alias-state-business-primary,#0A84FF);font-size:10px;font-weight:700;line-height:16px;box-shadow:inset 0 0 0 .5px rgba(10,132,255,.2),inset 0 1px 0 rgba(255,255,255,.55);}
.dsmc-row-state{display:inline-flex;flex:0 0 22px;align-items:center;justify-content:center;margin-right:2px;}
.dsmc-check-badge{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:50%;background:linear-gradient(180deg,#33a2ff,#0a84ff);box-shadow:0 2px 7px rgba(10,132,255,.45),inset 0 1px 0 rgba(255,255,255,.55),inset 0 -1px 2px rgba(0,60,140,.35);animation:dsmc-check-in .3s cubic-bezier(.2,.9,.3,1.5);}
.dsmc-check-badge .dsmc-check{width:11px;height:11px;color:#fff;}
.dsmc-check-ring{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:50%;border:1.5px solid rgba(60,60,67,.22);color:var(--dsw-alias-state-business-primary,#0A84FF);transition:border-color .2s ease,background .2s ease,box-shadow .2s ease;}
.dsmc-check-ring .dsmc-check{width:10px;height:10px;opacity:0;transform:scale(.4);transition:opacity .2s ease,transform .28s cubic-bezier(.2,.9,.3,1.4);}
.dsmc-row:hover .dsmc-check-ring{border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary,#0A84FF) 55%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-business-primary,#0A84FF) 10%,transparent);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-business-primary,#0A84FF) 8%,transparent);}
.dsmc-row:hover .dsmc-check-ring .dsmc-check{opacity:.75;transform:none;}
@keyframes dsmc-check-in{from{opacity:0;transform:scale(.3) rotate(-18deg)}to{opacity:1;transform:none}}
.dsmc-fav{display:inline-flex;flex:0 0 26px;align-items:center;justify-content:center;width:26px;height:26px;margin-right:5px;padding:0;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-caption,rgba(60,60,67,.3));cursor:pointer;opacity:0;transition:opacity .16s ease,background .16s ease,color .16s ease,transform .22s cubic-bezier(.2,.8,.2,1);}
.dsmc-row:hover .dsmc-fav,.dsmc-fav.is-on,.dsmc-fav:focus-visible{opacity:1;}
.dsmc-fav:hover{background:color-mix(in srgb,#fff 60%,transparent);box-shadow:0 2px 8px -2px rgba(15,23,42,.18);transform:scale(1.18);}
.dsmc-fav:active{transform:scale(.9);}
.dsmc-fav.is-on{color:#FFB300;filter:drop-shadow(0 1px 3px rgba(255,179,0,.45));}
.dsmc-fav.is-on svg{fill:currentColor;}
.dsmc-spinner{width:14px;height:14px;border:2px solid color-mix(in srgb,var(--dsw-alias-state-business-primary,#0A84FF) 22%,transparent);border-top-color:var(--dsw-alias-state-business-primary,#0A84FF);border-radius:50%;animation:dsmc-spin .7s linear infinite;}
@keyframes dsmc-spin{to{transform:rotate(360deg)}}
.dsmc-footer{display:flex;align-items:center;gap:10px;margin:9px 2px 2px;padding:10px 8px 3px;border-top:.5px solid rgba(15,23,42,.09);}
.dsmc-footer:empty{display:none;}
.dsmc-footer-label{flex:0 0 auto;color:var(--dsw-alias-label-caption,rgba(60,60,67,.45));font-size:11px;font-weight:600;letter-spacing:.02em;}
.dsmc-efforts{display:flex;flex:1;gap:2px;overflow-x:auto;padding:2px;border-radius:11px;background:color-mix(in srgb,rgba(60,60,67,.09) 100%,transparent);box-shadow:inset 0 1px 2px rgba(15,23,42,.08);scrollbar-width:none;}
.dsmc-efforts::-webkit-scrollbar{display:none;}
.dsmc-effort{flex:0 0 auto;height:26px;padding:0 13px;border:0;border-radius:9px;background:transparent;color:var(--dsw-alias-label-secondary,rgba(60,60,67,.68));font-family:inherit;font-size:11.5px;font-weight:550;cursor:pointer;white-space:nowrap;transition:background .08s linear,color .08s linear,box-shadow .08s ease-out,transform .06s ease-out;}
.dsmc-effort:hover:not(.is-active):not(:disabled):not([aria-disabled="true"]){color:var(--dsw-alias-label-primary,#1d1d1f);background:rgba(255,255,255,.5);}
.dsmc-effort:active:not(:disabled):not([aria-disabled="true"]){transform:scale(.96);}
.dsmc-effort:focus-visible{outline:none;box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-state-business-primary,#0A84FF) 55%,transparent);}
.dsmc-effort:disabled{opacity:.55;cursor:default;}
.dsmc-effort[aria-disabled="true"]{cursor:default;}
.dsmc-effort.is-active{background:linear-gradient(180deg,#fff,rgba(255,255,255,.86));color:var(--dsw-alias-state-business-primary,#0A84FF);font-weight:700;box-shadow:0 1px 2px rgba(15,23,42,.12),0 3px 8px -3px rgba(15,23,42,.14),inset 0 1px 0 #fff;}
.dsmc-menu.is-dock{width:auto!important;min-width:0;padding:8px 10px;border-radius:16px;animation:dsmc-dock-in .24s cubic-bezier(.2,.8,.2,1);}
.dsmc-dock{display:flex;align-items:center;gap:10px;white-space:nowrap;}
.dsmc-dock .dsmc-efforts{flex:0 1 auto;}
.dsmc-dock .dsmc-effort{height:27px;}
.dsmc-dock-spinner{flex:0 0 auto;width:13px;height:13px;margin-right:2px;}
@keyframes dsmc-dock-in{from{opacity:0;transform:translateY(7px) scale(.97)}to{opacity:1;transform:none}}
.dsmc-icon{flex:0 0 auto;}
body[data-ds-dark-theme] .dsmc-menu{border-color:rgba(255,255,255,.14);background-color:color-mix(in srgb,var(--dsw-alias-bg-module-platform,#1c1c1e) 58%,transparent);background-image:linear-gradient(158deg,rgba(255,255,255,.16) 0%,rgba(255,255,255,.04) 30%,rgba(255,255,255,0) 54%),radial-gradient(130% 100% at 100% 100%,rgba(10,132,255,.2),rgba(10,132,255,0) 62%),radial-gradient(90% 70% at 0% 0%,rgba(255,255,255,.06),rgba(255,255,255,0) 60%);box-shadow:0 1px 0 rgba(255,255,255,.12) inset,0 0 0 .5px rgba(0,0,0,.5),0 24px 70px -12px rgba(0,0,0,.75),0 40px 90px -30px rgba(0,0,0,.8);}
body[data-ds-dark-theme] .dsmc-menu::before{opacity:.22;}
body[data-ds-dark-theme] .dsmc-search{border-color:rgba(255,255,255,.09);background:color-mix(in srgb,var(--dsw-alias-bg-inputs,#2c2c2e) 52%,transparent);box-shadow:inset 0 1px 2px rgba(0,0,0,.35);}
body[data-ds-dark-theme] .dsmc-search:focus-within{background:color-mix(in srgb,var(--dsw-alias-bg-inputs,#2c2c2e) 78%,transparent);}
body[data-ds-dark-theme] .dsmc-nav-item:hover{background:rgba(255,255,255,.08);}
body[data-ds-dark-theme] .dsmc-nav-item.is-active{border-color:rgba(255,255,255,.1);background:linear-gradient(180deg,rgba(255,255,255,.18),rgba(255,255,255,.1));box-shadow:0 1px 2px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.14);}
body[data-ds-dark-theme] .dsmc-nav-count{background:rgba(255,255,255,.1);}
body[data-ds-dark-theme] .dsmc-group-title{color:rgba(235,235,245,.4);background:linear-gradient(180deg,color-mix(in srgb,var(--dsw-alias-bg-module-platform,#1c1c1e) 78%,transparent) 70%,transparent);}
body[data-ds-dark-theme] .dsmc-row:hover{background:linear-gradient(180deg,rgba(255,255,255,.1),rgba(255,255,255,.05));box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 8px 22px -8px rgba(0,0,0,.6);}
body[data-ds-dark-theme] .dsmc-row.is-selected{background:linear-gradient(180deg,rgba(10,132,255,.26),rgba(10,132,255,.14));box-shadow:inset 0 0 0 .5px rgba(64,156,255,.35),inset 0 1px 0 rgba(255,255,255,.08);}
body[data-ds-dark-theme] .dsmc-fav:hover{background:rgba(255,255,255,.12);}
body[data-ds-dark-theme] .dsmc-check-ring{border-color:rgba(235,235,245,.28);}
body[data-ds-dark-theme] .dsmc-footer{border-top-color:rgba(255,255,255,.09);}
body[data-ds-dark-theme] .dsmc-efforts{background:rgba(0,0,0,.32);box-shadow:inset 0 1px 2px rgba(0,0,0,.5);}
body[data-ds-dark-theme] .dsmc-effort{color:var(--dsw-alias-label-secondary,rgba(235,235,245,.68));}
body[data-ds-dark-theme] .dsmc-effort:hover:not(.is-active):not(:disabled){background:rgba(255,255,255,.08);color:#fff;}
body[data-ds-dark-theme] .dsmc-effort.is-active{background:linear-gradient(180deg,rgba(255,255,255,.22),rgba(255,255,255,.14));color:#70b4ff;box-shadow:0 1px 3px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.16);}
body[data-ds-dark-theme] .dsmc-trigger-effort{background:rgba(255,255,255,.1);color:rgba(235,235,245,.55);}
.dsmc-row-main:focus-visible{outline:none;box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--dsw-alias-state-business-primary,#0A84FF) 55%,transparent);}
.dsmc-row-main.is-busy{cursor:wait;opacity:.7;}
.dsmc-row-name-btn{display:inline-flex;align-items:center;gap:4px;min-width:0;max-width:100%;margin-left:-4px;padding:2px 6px 2px 4px;border:0;border-radius:8px;background:transparent;color:inherit;font-family:inherit;cursor:pointer;transition:background .16s ease,color .16s ease;}
.dsmc-row-name-btn:hover{background:color-mix(in srgb,var(--dsw-alias-state-business-primary,#0A84FF) 11%,transparent);color:var(--dsw-alias-state-business-primary,#0A84FF);}
.dsmc-row-name-btn:focus-visible{outline:none;box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-state-business-primary,#0A84FF) 45%,transparent);}
.dsmc-row-info{flex:0 0 auto;opacity:.4;transition:opacity .16s ease,transform .2s cubic-bezier(.2,.8,.2,1);}
.dsmc-row-name-btn:hover .dsmc-row-info{opacity:1;transform:scale(1.12);}
.dsmc-menu.is-detail{width:min(580px,calc(100vw - 24px))!important;padding:0;}
.dsmc-detail{flex:1;min-height:0;overflow-x:hidden;overflow-y:auto;padding:14px 16px 14px;animation:dsmc-detail-in .26s cubic-bezier(.2,.8,.2,1);}
@keyframes dsmc-detail-in{from{opacity:0;transform:translateX(10px)}to{opacity:1;transform:none}}
.dsmc-detail::-webkit-scrollbar{width:8px;}
.dsmc-detail::-webkit-scrollbar-thumb{border:3px solid transparent;border-radius:8px;background-clip:padding-box;background:rgba(60,60,67,.18);}
.dsmc-detail-top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:11px;}
.dsmc-detail-back{display:inline-flex;align-items:center;gap:3px;height:28px;padding:0 10px 0 7px;border:.5px solid rgba(15,23,42,.08);border-radius:999px;background:rgba(255,255,255,.55);color:var(--dsw-alias-label-secondary,rgba(60,60,67,.72));font-family:inherit;font-size:12px;font-weight:600;cursor:pointer;box-shadow:inset 0 1px 0 rgba(255,255,255,.7),0 2px 6px -2px rgba(15,23,42,.1);transition:background .16s ease,color .16s ease,transform .2s cubic-bezier(.2,.8,.2,1);}
.dsmc-detail-back:hover{background:#fff;color:var(--dsw-alias-label-primary,#1d1d1f);transform:translateX(-2px);}
.dsmc-detail-back:active{transform:scale(.96);}
.dsmc-detail-current{display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-state-business-primary,#0A84FF) 12%,transparent);color:var(--dsw-alias-state-business-primary,#0A84FF);font-size:11px;font-weight:650;line-height:17px;}
.dsmc-detail-hero{display:flex;align-items:center;gap:12px;padding:2px 2px 12px;}
.dsmc-detail-head-copy{display:flex;flex-direction:column;gap:3px;min-width:0;}
.dsmc-detail-name-line{display:flex;align-items:center;gap:6px;min-width:0;flex-wrap:wrap;}
.dsmc-detail-name{font-size:19px;line-height:25px;font-weight:700;letter-spacing:-.02em;color:var(--dsw-alias-label-primary,#1d1d1f);}
.dsmc-detail-tagline{font-size:12px;line-height:17px;color:var(--dsw-alias-label-caption,rgba(60,60,67,.52));}
.dsmc-detail-chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px;}
.dsmc-chip{display:inline-flex;align-items:center;gap:5px;height:24px;max-width:100%;padding:0 9px;border-radius:8px;background:color-mix(in srgb,#fff 50%,transparent);box-shadow:inset 0 0 0 .5px rgba(15,23,42,.08),inset 0 1px 0 rgba(255,255,255,.7);font-size:11px;line-height:16px;}
.dsmc-chip-key{flex:0 0 auto;color:var(--dsw-alias-label-caption,rgba(60,60,67,.45));font-weight:500;}
.dsmc-chip-val{min-width:0;max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--dsw-alias-label-primary,#1d1d1f);font-weight:600;}
.dsmc-detail-section{margin-bottom:14px;}
.dsmc-detail-label{margin-bottom:6px;font-size:11px;font-weight:700;letter-spacing:.06em;color:var(--dsw-alias-label-caption,rgba(60,60,67,.48));}
.dsmc-detail-text{margin:0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-primary,#1d1d1f);}
.dsmc-ratings{display:grid;grid-template-columns:1fr 1fr;gap:9px 20px;padding:11px 12px 10px;border-radius:14px;background:color-mix(in srgb,#fff 42%,transparent);box-shadow:inset 0 0 0 .5px rgba(15,23,42,.06),inset 0 1px 0 rgba(255,255,255,.6);}
.dsmc-rating{display:flex;align-items:center;gap:8px;min-width:0;}
.dsmc-rating-name{flex:0 0 52px;font-size:12px;font-weight:600;color:var(--dsw-alias-label-secondary,rgba(60,60,67,.72));}
.dsmc-rating-track{position:relative;flex:1;height:6px;border-radius:999px;background:rgba(15,23,42,.08);overflow:hidden;}
.dsmc-rating-fill{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#34a1ff,#0a84ff);box-shadow:0 0 8px rgba(10,132,255,.35);transition:width .5s cubic-bezier(.2,.8,.2,1);}
.dsmc-rating-fill.is-soft{background:linear-gradient(90deg,#b8bfc9,#8e98a6);box-shadow:none;}
.dsmc-rating-word{flex:0 0 30px;text-align:right;font-size:11px;font-weight:650;color:var(--dsw-alias-label-secondary,rgba(60,60,67,.66));}
.dsmc-rating-word.is-top{color:var(--dsw-alias-state-business-primary,#0A84FF);}
.dsmc-detail-scale{margin-top:7px;font-size:10.5px;line-height:15px;color:var(--dsw-alias-label-caption,rgba(60,60,67,.46));}
.dsmc-modalities{display:flex;flex-wrap:wrap;gap:6px;}
.dsmc-modality{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 10px;border-radius:999px;font-size:11.5px;font-weight:600;box-shadow:inset 0 0 0 .5px rgba(15,23,42,.08),inset 0 1px 0 rgba(255,255,255,.5);}
.dsmc-modality-dot{flex:0 0 auto;width:6px;height:6px;border-radius:50%;}
.dsmc-modality.is-on{background:linear-gradient(180deg,rgba(52,199,89,.15),rgba(52,199,89,.07));color:#1c8a3e;}
.dsmc-modality.is-on .dsmc-modality-dot{background:#34c759;box-shadow:0 0 6px rgba(52,199,89,.6);}
.dsmc-modality.is-off{background:rgba(120,120,128,.08);color:var(--dsw-alias-label-caption,rgba(60,60,67,.5));}
.dsmc-modality.is-off .dsmc-modality-dot{background:rgba(120,120,128,.45);}
.dsmc-modality.is-unknown{background:rgba(255,159,10,.11);color:#a16207;}
.dsmc-modality.is-unknown .dsmc-modality-dot{background:#ff9f0a;}
.dsmc-modality-state{font-weight:500;opacity:.82;}
.dsmc-advisor-entry{display:flex;align-items:center;gap:7px;width:calc(100% - 4px);margin:0 2px 8px;padding:8px 11px;border:.5px solid color-mix(in srgb,var(--dsw-alias-state-business-primary,#0A84FF) 22%,transparent);border-radius:12px;background:linear-gradient(180deg,color-mix(in srgb,var(--dsw-alias-state-business-primary,#0A84FF) 10%,rgba(255,255,255,.5)),color-mix(in srgb,var(--dsw-alias-state-business-primary,#0A84FF) 5%,rgba(255,255,255,.4)));color:var(--dsw-alias-state-business-primary,#0A84FF);font-family:inherit;font-size:12.5px;font-weight:650;cursor:pointer;box-shadow:inset 0 1px 0 rgba(255,255,255,.6);transition:transform .22s cubic-bezier(.2,.8,.2,1),box-shadow .22s ease,background .18s ease;}
.dsmc-advisor-entry:hover{transform:translateY(-1px);box-shadow:inset 0 1px 0 rgba(255,255,255,.7),0 8px 18px -10px rgba(10,132,255,.55);}
.dsmc-advisor-entry:active{transform:scale(.985);}
.dsmc-advisor-entry-text{flex:1;min-width:0;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.dsmc-advisor-entry-arrow{flex:0 0 auto;transform:rotate(-90deg);opacity:.7;transition:transform .22s cubic-bezier(.2,.8,.2,1);}
.dsmc-advisor-entry:hover .dsmc-advisor-entry-arrow{transform:rotate(-90deg) translateY(-2px);}
.dsmc-menu.is-advisor{width:min(620px,calc(100vw - 24px))!important;padding:0;}
.dsmc-advisor{flex:1;min-height:0;overflow-x:hidden;overflow-y:auto;padding:14px 16px 14px;animation:dsmc-detail-in .26s cubic-bezier(.2,.8,.2,1);}
.dsmc-advisor::-webkit-scrollbar{width:8px;}
.dsmc-advisor::-webkit-scrollbar-thumb{border:3px solid transparent;border-radius:8px;background-clip:padding-box;background:rgba(60,60,67,.18);}
.dsmc-advisor-badge{display:inline-flex;align-items:center;height:24px;padding:0 10px;border-radius:999px;background:linear-gradient(180deg,color-mix(in srgb,var(--dsw-alias-state-business-primary,#0A84FF) 16%,transparent),color-mix(in srgb,var(--dsw-alias-state-business-primary,#0A84FF) 8%,transparent));color:var(--dsw-alias-state-business-primary,#0A84FF);font-size:11px;font-weight:700;box-shadow:inset 0 0 0 .5px color-mix(in srgb,var(--dsw-alias-state-business-primary,#0A84FF) 24%,transparent),inset 0 1px 0 rgba(255,255,255,.5);}
.dsmc-advisor-head{padding:0 2px 10px;}
.dsmc-advisor-title{font-size:18px;line-height:24px;font-weight:700;letter-spacing:-.02em;color:var(--dsw-alias-label-primary,#1d1d1f);}
.dsmc-advisor-sub{margin-top:4px;font-size:12px;line-height:17px;color:var(--dsw-alias-label-caption,rgba(60,60,67,.52));}
.dsmc-scenarios{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;}
.dsmc-scenario{height:30px;padding:0 12px;border:.5px solid rgba(15,23,42,.08);border-radius:999px;background:rgba(255,255,255,.5);color:var(--dsw-alias-label-secondary,rgba(60,60,67,.72));font-family:inherit;font-size:12px;font-weight:600;cursor:pointer;box-shadow:inset 0 1px 0 rgba(255,255,255,.6);transition:background .16s ease,color .16s ease,transform .18s cubic-bezier(.2,.8,.2,1),box-shadow .2s ease;}
.dsmc-scenario:hover{background:#fff;color:var(--dsw-alias-label-primary,#1d1d1f);transform:translateY(-1px);}
.dsmc-scenario:active{transform:scale(.96);}
.dsmc-scenario.is-active{border-color:transparent;background:linear-gradient(180deg,#33a2ff,#0a84ff);color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 6px 14px -6px rgba(10,132,255,.6);}
.dsmc-advisor-note{margin-bottom:8px;padding:0 2px;font-size:11px;line-height:16px;color:var(--dsw-alias-label-caption,rgba(60,60,67,.5));}
.dsmc-picks{display:flex;flex-direction:column;gap:6px;margin-bottom:10px;}
.dsmc-pick{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:14px;background:color-mix(in srgb,#fff 46%,transparent);box-shadow:inset 0 0 0 .5px rgba(15,23,42,.07),inset 0 1px 0 rgba(255,255,255,.6);transition:transform .22s cubic-bezier(.2,.8,.2,1),background .2s ease,box-shadow .22s ease;}
.dsmc-pick:hover{background:rgba(255,255,255,.72);transform:translateY(-1px);box-shadow:inset 0 1px 0 rgba(255,255,255,.8),0 8px 20px -10px rgba(15,23,42,.2);}
.dsmc-pick.is-best{background:linear-gradient(180deg,color-mix(in srgb,var(--dsw-alias-state-business-primary,#0A84FF) 11%,rgba(255,255,255,.55)),rgba(255,255,255,.4));box-shadow:inset 0 0 0 .5px color-mix(in srgb,var(--dsw-alias-state-business-primary,#0A84FF) 26%,transparent),inset 0 1px 0 rgba(255,255,255,.7);}
.dsmc-pick-rank{display:inline-flex;flex:0 0 20px;align-items:center;justify-content:center;height:20px;border-radius:50%;background:rgba(120,120,128,.14);color:var(--dsw-alias-label-secondary,rgba(60,60,67,.66));font-size:11px;font-weight:700;font-variant-numeric:tabular-nums;}
.dsmc-pick.is-best .dsmc-pick-rank{background:linear-gradient(180deg,#33a2ff,#0a84ff);color:#fff;box-shadow:0 2px 6px rgba(10,132,255,.4);}
.dsmc-pick-copy{display:flex;flex:1;flex-direction:column;gap:2px;min-width:0;}
.dsmc-pick-name{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;max-width:100%;min-width:0;padding:1px 4px;margin-left:-4px;border:0;border-radius:7px;background:transparent;color:inherit;font-family:inherit;cursor:pointer;text-align:left;transition:background .16s ease,color .16s ease;}
.dsmc-pick-name:hover{background:color-mix(in srgb,var(--dsw-alias-state-business-primary,#0A84FF) 11%,transparent);color:var(--dsw-alias-state-business-primary,#0A84FF);}
.dsmc-pick-name-text{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;line-height:18px;font-weight:650;letter-spacing:-.01em;}
.dsmc-pick-best{flex:0 0 auto;padding:1px 7px;border-radius:999px;background:linear-gradient(180deg,#33a2ff,#0a84ff);color:#fff;font-size:10px;font-weight:700;line-height:16px;box-shadow:0 2px 6px -1px rgba(10,132,255,.45);}
.dsmc-pick-reason{font-size:12px;line-height:17px;font-weight:600;color:var(--dsw-alias-label-primary,#1d1d1f);}
.dsmc-pick-sub{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;line-height:15px;color:var(--dsw-alias-label-caption,rgba(60,60,67,.48));}
.dsmc-pick-use{flex:0 0 auto;height:30px;padding:0 13px;border:0;border-radius:10px;background:linear-gradient(180deg,#33a2ff,#0a84ff);color:#fff;font-family:inherit;font-size:12px;font-weight:650;cursor:pointer;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 5px 12px -6px rgba(10,132,255,.6);transition:transform .2s cubic-bezier(.2,.8,.2,1),filter .16s ease,opacity .16s ease;}
.dsmc-pick-use:hover:not(:disabled){filter:brightness(1.06);transform:translateY(-1px);}
.dsmc-pick-use:active:not(:disabled){transform:scale(.96);}
.dsmc-pick-use:disabled{opacity:.55;cursor:default;}
.dsmc-advisor-foot{padding:0 2px;font-size:10.5px;line-height:15px;color:var(--dsw-alias-label-caption,rgba(60,60,67,.46));}
.dsmc-detail-missing{padding:10px 12px;border-radius:12px;background:rgba(120,120,128,.08);color:var(--dsw-alias-label-secondary,rgba(60,60,67,.66));font-size:12px;line-height:17px;}
.dsmc-detail-cols{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;}
.dsmc-detail-card{padding:10px 12px;border-radius:14px;box-shadow:inset 0 0 0 .5px rgba(15,23,42,.06),inset 0 1px 0 rgba(255,255,255,.55);}
.dsmc-detail-card.is-good{background:linear-gradient(180deg,rgba(52,199,89,.1),rgba(52,199,89,.05));}
.dsmc-detail-card.is-warn{background:linear-gradient(180deg,rgba(255,159,10,.11),rgba(255,159,10,.05));}
.dsmc-detail-card-title{margin-bottom:5px;font-size:11.5px;font-weight:700;}
.dsmc-detail-card.is-good .dsmc-detail-card-title{color:#1c8a3e;}
.dsmc-detail-card.is-warn .dsmc-detail-card-title{color:#b26a00;}
.dsmc-detail-list{display:flex;flex-direction:column;gap:4px;margin:0;padding:0 0 0 15px;font-size:12px;line-height:17px;color:var(--dsw-alias-label-primary,#1d1d1f);}
.dsmc-detail-list li::marker{color:var(--dsw-alias-label-caption,rgba(60,60,67,.4));}
.dsmc-detail-verdict{margin-bottom:12px;padding:11px 12px 10px;border-radius:14px;background:linear-gradient(180deg,color-mix(in srgb,var(--dsw-alias-state-business-primary,#0A84FF) 9%,rgba(255,255,255,.5)),rgba(255,255,255,.32));box-shadow:inset 0 0 0 .5px color-mix(in srgb,var(--dsw-alias-state-business-primary,#0A84FF) 18%,transparent),inset 0 1px 0 rgba(255,255,255,.6);}
.dsmc-detail-verdict p{margin:0;font-size:13px;line-height:20px;font-weight:500;color:var(--dsw-alias-label-primary,#1d1d1f);}
.dsmc-detail-note{margin-top:7px;font-size:10.5px;line-height:15px;color:var(--dsw-alias-label-caption,rgba(60,60,67,.46));}
.dsmc-detail-actions{position:sticky;bottom:-14px;z-index:2;display:flex;align-items:center;gap:8px;margin:0 -16px -14px;padding:12px 16px 14px;background:linear-gradient(180deg,transparent,color-mix(in srgb,var(--dsw-alias-bg-module-platform,#f4f5f9) 98%,transparent) 38%);}
.dsmc-detail-primary{flex:1;height:36px;padding:0 16px;border:0;border-radius:11px;background:linear-gradient(180deg,#33a2ff,#0a84ff);color:#fff;font-family:inherit;font-size:13px;font-weight:650;cursor:pointer;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 6px 16px -6px rgba(10,132,255,.6);transition:transform .2s cubic-bezier(.2,.8,.2,1),filter .16s ease,opacity .16s ease;}
.dsmc-detail-primary:hover:not(:disabled){filter:brightness(1.05);transform:translateY(-1px);}
.dsmc-detail-primary:active:not(:disabled){transform:scale(.98);}
.dsmc-detail-primary:disabled{opacity:.55;cursor:default;box-shadow:none;background:linear-gradient(180deg,#9fb4cc,#879db8);}
.dsmc-detail-ghost{height:36px;padding:0 14px;border:.5px solid rgba(15,23,42,.1);border-radius:11px;background:rgba(255,255,255,.55);color:var(--dsw-alias-label-secondary,rgba(60,60,67,.72));font-family:inherit;font-size:12.5px;font-weight:600;cursor:pointer;box-shadow:inset 0 1px 0 rgba(255,255,255,.7);transition:background .16s ease,transform .2s cubic-bezier(.2,.8,.2,1);}
.dsmc-detail-ghost:hover{background:#fff;transform:translateY(-1px);}
.dsmc-detail-ghost:active{transform:scale(.97);}
body[data-ds-dark-theme] .dsmc-row-name-btn:hover{background:rgba(64,156,255,.18);color:#70b4ff;}
body[data-ds-dark-theme] .dsmc-row-main:focus-visible{box-shadow:inset 0 0 0 2px rgba(64,156,255,.55);}
body[data-ds-dark-theme] .dsmc-detail-name,body[data-ds-dark-theme] .dsmc-detail-text,body[data-ds-dark-theme] .dsmc-detail-verdict p,body[data-ds-dark-theme] .dsmc-detail-list,body[data-ds-dark-theme] .dsmc-chip-val{color:var(--dsw-alias-label-primary,#f5f5f7);}
body[data-ds-dark-theme] .dsmc-detail-back,body[data-ds-dark-theme] .dsmc-detail-ghost{background:rgba(255,255,255,.07);border-color:rgba(255,255,255,.1);box-shadow:inset 0 1px 0 rgba(255,255,255,.08);}
body[data-ds-dark-theme] .dsmc-detail-back:hover,body[data-ds-dark-theme] .dsmc-detail-ghost:hover{background:rgba(255,255,255,.13);color:#fff;}
body[data-ds-dark-theme] .dsmc-chip{background:rgba(255,255,255,.07);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.09),inset 0 1px 0 rgba(255,255,255,.06);}
body[data-ds-dark-theme] .dsmc-ratings{background:rgba(255,255,255,.05);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.07),inset 0 1px 0 rgba(255,255,255,.05);}
body[data-ds-dark-theme] .dsmc-rating-track{background:rgba(255,255,255,.1);}
body[data-ds-dark-theme] .dsmc-rating-word.is-top{color:#70b4ff;}
body[data-ds-dark-theme] .dsmc-detail-card.is-good{background:linear-gradient(180deg,rgba(52,199,89,.15),rgba(52,199,89,.07));}
body[data-ds-dark-theme] .dsmc-detail-card.is-warn{background:linear-gradient(180deg,rgba(255,159,10,.16),rgba(255,159,10,.07));}
body[data-ds-dark-theme] .dsmc-detail-card.is-good .dsmc-detail-card-title{color:#5ee08a;}
body[data-ds-dark-theme] .dsmc-detail-card.is-warn .dsmc-detail-card-title{color:#ffb84d;}
body[data-ds-dark-theme] .dsmc-detail-verdict{background:linear-gradient(180deg,rgba(10,132,255,.18),rgba(10,132,255,.08));box-shadow:inset 0 0 0 .5px rgba(64,156,255,.24),inset 0 1px 0 rgba(255,255,255,.07);}
body[data-ds-dark-theme] .dsmc-detail-missing{background:rgba(255,255,255,.07);}
body[data-ds-dark-theme] .dsmc-detail-primary:disabled{background:rgba(255,255,255,.14);color:rgba(235,235,245,.72);}
body[data-ds-dark-theme] .dsmc-free-tag{color:#6fe696;background:linear-gradient(180deg,rgba(52,199,89,.28),rgba(52,199,89,.16));box-shadow:inset 0 0 0 .5px rgba(94,224,138,.35),inset 0 1px 0 rgba(255,255,255,.12);}
body[data-ds-dark-theme] .dsmc-badge{color:#70b4ff;background:linear-gradient(180deg,rgba(10,132,255,.3),rgba(10,132,255,.18));box-shadow:inset 0 0 0 .5px rgba(64,156,255,.35),inset 0 1px 0 rgba(255,255,255,.12);}
body[data-ds-dark-theme] .dsmc-modality.is-on{color:#6fe696;background:linear-gradient(180deg,rgba(52,199,89,.24),rgba(52,199,89,.12));}
body[data-ds-dark-theme] .dsmc-modality.is-off{background:rgba(255,255,255,.07);color:rgba(235,235,245,.5);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.08);}
body[data-ds-dark-theme] .dsmc-modality.is-unknown{color:#ffb84d;background:rgba(255,159,10,.16);}
body[data-ds-dark-theme] .dsmc-advisor-entry{background:linear-gradient(180deg,rgba(10,132,255,.22),rgba(10,132,255,.1));color:#70b4ff;box-shadow:inset 0 1px 0 rgba(255,255,255,.07);}
body[data-ds-dark-theme] .dsmc-scenario{background:rgba(255,255,255,.07);border-color:rgba(255,255,255,.1);box-shadow:inset 0 1px 0 rgba(255,255,255,.07);}
body[data-ds-dark-theme] .dsmc-scenario:hover{background:rgba(255,255,255,.13);color:#fff;}
body[data-ds-dark-theme] .dsmc-scenario.is-active{background:linear-gradient(180deg,#2f9bff,#0a7bf0);color:#fff;}
body[data-ds-dark-theme] .dsmc-pick{background:rgba(255,255,255,.05);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.08),inset 0 1px 0 rgba(255,255,255,.05);}
body[data-ds-dark-theme] .dsmc-pick:hover{background:rgba(255,255,255,.09);}
body[data-ds-dark-theme] .dsmc-pick.is-best{background:linear-gradient(180deg,rgba(10,132,255,.22),rgba(10,132,255,.1));box-shadow:inset 0 0 0 .5px rgba(64,156,255,.34),inset 0 1px 0 rgba(255,255,255,.07);}
body[data-ds-dark-theme] .dsmc-pick-rank{background:rgba(255,255,255,.12);color:rgba(235,235,245,.72);}
body[data-ds-dark-theme] .dsmc-pick-name:hover{background:rgba(64,156,255,.18);color:#70b4ff;}
body[data-ds-dark-theme] .dsmc-advisor-entry-arrow,body[data-ds-dark-theme] .dsmc-advisor-badge{color:#70b4ff;}
@media (prefers-reduced-motion:reduce){.dsmc-menu,.dsmc-menu.is-dock,.dsmc-detail,.dsmc-advisor,.dsmc-scenario,.dsmc-pick,.dsmc-advisor-entry,.dsmc-row,.dsmc-row::before,.dsmc-nav-item,.dsmc-effort,.dsmc-trigger,.dsmc-brand,.dsmc-check-ring,.dsmc-check-ring .dsmc-check,.dsmc-check-badge,.dsmc-fav,.dsmc-chevron{animation:none!important;transition:none!important;}}
`
