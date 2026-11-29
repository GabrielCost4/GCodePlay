import { test, expect } from '@playwright/test';
let runtimeErrors:string[]=[];
test.beforeEach(async({page})=>{runtimeErrors=[];page.on('pageerror',error=>runtimeErrors.push(error.message));});
test.afterEach(()=>expect(runtimeErrors).toEqual([]));
test('visitor, projects, keyboard and preserved selection',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/');await expect(page.getByRole('heading',{name:'Bem-vindo de volta'})).toBeVisible();await page.keyboard.press('Enter');await expect(page).toHaveURL(/home/);await expect(page.locator('.home-spotlight h1')).toContainText('Vetra.AI');await page.keyboard.press('ArrowRight');await expect(page.locator('.home-spotlight h1')).toContainText('Pudd');await page.keyboard.press('Enter');await expect(page).toHaveURL(/projects\/pudd/);await page.keyboard.press('Escape');await expect(page.locator('.app-tile.selected')).toHaveAttribute('data-id','pudd');await page.getByRole('button',{name:'Mídia',exact:true}).click();await expect(page.locator('.app-tile')).toHaveCount(6);await page.getByRole('button',{name:'Minhas tecnologias',exact:true}).click();await page.getByRole('button',{name:'Abrir aplicativo',exact:true}).click();await expect(page.getByRole('heading',{name:'Minhas tecnologias',exact:true})).toBeVisible();expect(errors).toEqual([]);
});
test('direct routes and search',async({page})=>{
 for(const [path,title] of [['about','Sobre mim'],['experience','Experiência profissional'],['education','Formação'],['contact','Contato'],['resume','Currículo'],['projects/vetra-ai','Vetra.AI'],['invalid','Destino não encontrado']]){await page.goto('/'+path);await expect(page.getByRole('heading',{name:title,exact:true})).toBeVisible();await page.reload();await expect(page.getByRole('heading',{name:title,exact:true})).toBeVisible();}await page.goto('/home');await page.getByRole('button',{name:'Pesquisar aplicativos'}).click();await page.getByRole('textbox').fill('Pudd');await expect(page.locator('.search-result')).toHaveCount(1);await page.locator('.search-result').click();await expect(page).toHaveURL(/projects\/pudd/);
});
test('responsive layouts and reduced motion',async({page})=>{
 for(const [width,height] of [[1440,900],[768,1024],[390,844]]){await page.setViewportSize({width,height});await page.goto('/home');await expect(page.getByRole('button',{name:'Explorar projeto'})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();await page.screenshot({path:`test-results/home-${width}.png`,fullPage:true});await page.getByRole('button',{name:'Contato',exact:true}).click();await page.getByRole('button',{name:'Abrir aplicativo',exact:true}).click();await expect(page.getByRole('heading',{name:'Contato',exact:true})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}await page.goto('/');await page.screenshot({path:'test-results/welcome.png',fullPage:true});expect(await page.locator('.wave-one').evaluate(el=>getComputedStyle(el).animationName)).toBe('none');
});
test('search focus, editable controls, dialog focus and history',async({page})=>{
 await page.goto('/home');await page.getByRole('button',{name:'Pesquisar aplicativos'}).click();await expect(page.getByRole('textbox')).toBeFocused();await page.keyboard.type('Vetra.AI');await page.keyboard.press('ArrowLeft');await expect(page.locator('.search-result')).toHaveCount(1);await page.keyboard.press('Escape');await expect(page.getByRole('button',{name:'Pesquisar aplicativos'})).toBeFocused();
 await page.getByRole('button',{name:'Sobre mim',exact:true}).click();await page.getByRole('button',{name:'Abrir aplicativo',exact:true}).click();await page.getByRole('link',{name:'Abrir contatos ↗'}).click();await expect(page).toHaveURL(/contact/);await page.keyboard.press('Escape');await expect(page).toHaveURL(/about/);
});
test('standard gamepad progressive navigation and disconnect',async({page})=>{
 await page.addInitScript(()=>{const state={connected:true,mapping:'standard',axes:[0,0],buttons:Array.from({length:16},()=>({pressed:false}))};(window as any).testPad=state;Object.defineProperty(navigator,'getGamepads',{value:()=>state.connected?[state]:[]});});
 await page.goto('/home');await page.getByRole('button',{name:'Configurações',exact:true}).click();await expect(page.getByRole('dialog')).toContainText('conectado (mapeamento padrão)');await page.getByRole('button',{name:'Fechar',exact:true}).click();
 await page.evaluate(()=>{(window as any).testPad.axes[0]=1;});await expect(page.locator('.app-tile.selected')).toHaveAttribute('data-id','pudd');await page.evaluate(()=>{(window as any).testPad.axes[0]=0;});await page.waitForTimeout(60);
 await page.evaluate(()=>{(window as any).testPad.buttons[0].pressed=true;});await expect(page).toHaveURL(/projects\/pudd/);await page.evaluate(()=>{(window as any).testPad.buttons[0].pressed=false;});await page.waitForTimeout(60);await page.evaluate(()=>{(window as any).testPad.buttons[1].pressed=true;});await expect(page).toHaveURL(/home/);await page.evaluate(()=>{(window as any).testPad.connected=false;});await page.getByRole('button',{name:'Configurações',exact:true}).click();await expect(page.getByRole('dialog')).toContainText('não detectado');
});
test('reference geometry and no idle controller polling',async({page})=>{
 await page.addInitScript(()=>{(window as any).idlePolls=0;Object.defineProperty(navigator,'getGamepads',{value:()=>{(window as any).idlePolls++;return [];}});});
 await page.setViewportSize({width:1280,height:664});await page.goto('/home');expect(await page.locator('.scene').count()).toBeLessThanOrEqual(1);
 const selected=await page.locator('.app-tile.selected .tile-art').boundingBox();const next=await page.locator('.app-tile.pudd .tile-art').boundingBox();
 expect(Math.abs(selected!.y-next!.y)).toBeLessThan(2);expect(selected!.width/next!.width).toBeCloseTo(1.5,1);
 const polls=await page.evaluate(()=>(window as any).idlePolls);await page.waitForTimeout(600);expect(await page.evaluate(()=>(window as any).idlePolls)).toBe(polls);
 await page.keyboard.press('ArrowRight');expect(await page.locator('.scene').count()).toBeLessThanOrEqual(2);
});
test('smooth card movement, rapid reversals and reduced-motion fallback',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.goto('/home');
 await expect(page.locator('.home-spotlight h1')).toContainText('Vetra.AI');
 await page.keyboard.press('ArrowRight');
 await expect(page.locator('.app-tile.pudd')).toHaveAttribute('aria-pressed','true');
 await expect.poll(()=>page.locator('.app-tile.pudd').evaluate(el=>el.getAnimations().filter(a=>a.playState==='running').length)).toBeGreaterThan(0);
 await page.keyboard.press('ArrowLeft');
 const ring=page.locator('.selection-ring');
 const widthBefore=(await ring.boundingBox())!.width;
 await expect(page.locator('.app-tile.selected')).toHaveAttribute('data-id','vetra-ai');
 await expect.poll(async()=>{
   const bounds=await ring.boundingBox();const rail=await page.locator('.app-strip').boundingBox();
   return !!bounds && !!rail && bounds.x >= rail.x && bounds.y >= rail.y;
 }).toBe(true);
 expect((await ring.boundingBox())!.width).toBeCloseTo(widthBefore,1);
 await page.keyboard.press('ArrowRight');
 await expect(page.locator('.app-tile.selected')).toHaveAttribute('data-id','pudd');
 await expect(page.locator('.scene')).toHaveCount(0);
 await expect.poll(()=>page.locator('.app-strip').evaluate(el=>Array.from(el.querySelectorAll('.app-tile')).some(tile=>tile.getAnimations().some(a=>a.playState==='running')))).toBe(false);
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.keyboard.press('ArrowLeft');
 await expect(page.locator('.app-tile.selected')).toHaveAttribute('data-id','vetra-ai');
 expect(await page.locator('.app-tile.pudd').evaluate(el=>el.getAnimations().length)).toBe(0);
 await expect(page.locator('.scene')).toHaveCount(0);
});
test('project access screen and specifications below the action on desktop and mobile',async({page})=>{
 for(const [width,height] of [[1440,900],[390,844]]){
  await page.setViewportSize({width,height});await page.goto('/home');
  await page.getByRole('button',{name:'Pudd',exact:true}).click();await page.getByRole('button',{name:'Explorar projeto',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Acessar projeto',exact:true})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Pudd',exact:true})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Especificações do projeto',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Desbloquear projeto',exact:true}).click();
  await expect(page.locator('.ps4-trophy-toast')).toContainText('Sua nova rede social favorita');
  await expect(page.getByRole('link',{name:'Acessar aplicação',exact:true})).toHaveAttribute('href','https://pudd.vercel.app');
  await expect(page.locator('.specification-technologies')).toContainText('.NET 10');
  const action=await page.locator('.access-action').boundingBox();const specs=await page.locator('.project-specifications').boundingBox();
  expect(specs!.y).toBeGreaterThan(action!.y+action!.height);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  await page.screenshot({path:`test-results/project-access-${width}.png`,fullPage:true});
  await page.getByRole('button',{name:'Voltar à Home',exact:true}).click();await expect(page.locator('.app-tile.selected')).toHaveAttribute('data-id','pudd');
 }
});
