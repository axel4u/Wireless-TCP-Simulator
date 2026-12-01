import {test,expect} from '@playwright/test';
for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
 test('simulation and layout '+viewport.width,async({page})=>{
  await page.setViewportSize(viewport);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/');
  await expect(page.getByRole('heading',{name:'The science of connection.'})).toBeVisible();
  await page.getByRole('link',{name:'Enter the laboratory'}).click();
  await page.getByLabel('DATA packets').fill('5');
  await page.getByLabel('Loss probability').fill('0');
  await page.getByRole('button',{name:'Run simulation'}).click();
  await expect(page.locator('.metric').first()).toContainText('5',{timeout:30000});
  await expect(page.getByText('RECORDED TRACE')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
  expect(errors).toEqual([]);
  await page.screenshot({path:'test-results/lab-'+viewport.width+'.png',fullPage:true});
 });
}

 test.describe('cinematic motion',()=>{
 test.use({reducedMotion:'no-preference',video:'on',viewport:{width:1440,height:900}});
 test('hero entrance, scroll choreography and motion toggle',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/');
 await expect(page.getByRole('button',{name:'Motion on'})).toBeVisible();
 await expect(page.locator('.hero-art')).toHaveCSS('opacity','1',{timeout:10000});
 await page.screenshot({path:'test-results/motion-hero.png'});
 await page.mouse.move(1050,350);await page.mouse.wheel(0,450);await page.waitForTimeout(900);
 await page.screenshot({path:'test-results/motion-scroll.png'});
 await page.getByRole('link',{name:'Enter the laboratory'}).click();
 await expect(page.locator('#laboratory')).toBeInViewport({timeout:10000});
 await page.getByRole('button',{name:'Motion on'}).click();
 await expect(page.getByRole('button',{name:'Motion off'})).toBeVisible();
 expect(errors).toEqual([]);
 });
 });
