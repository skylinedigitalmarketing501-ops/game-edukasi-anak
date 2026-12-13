from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=__import__('os').getenv('CHROME'),args=['--no-sandbox'])
    for n,width in [(2,320),(3,1280)]:
        p = b.new_page(viewport=dict(width=width,height=800))
        p.set_default_timeout(4000)
        p.on("requestfailed",lambda r:print(r.url,r.failure))
        p.on("pageerror",lambda e: print(e))
        p.emulate_media(reduced_motion="reduce")
        p.goto('http://localhost:4173')
        p.evaluate('navigator.serviceWorker.ready.then(()=>true)')
        p.locator('.switch button').nth(n-2).click()
        def go():
            p.locator('.primary').click()
        go()
        names = {}
        for _ in range(8):
            names[p.locator('[lang=ar]').inner_text()] = p.locator('.panel>img').get_attribute('alt')
            assert p.evaluate('document.documentElement.scrollWidth')<=width
            go()
        for k in range(9):
            target = names[p.locator('[lang=ar]').inner_text()]
            opts = p.locator('.choices img')
            assert opts.count()==n
            for opt in opts.all():
                if (opt.get_attribute('alt')==target)==(k!=0):
                    opt.click()
                    break
            if k==0:
                p.context.set_offline(True)
                p.reload()
                p.get_by_text('Lanjutkan').click()
            go()
        assert p.locator('h1').inner_text()=='7 / 8'
        go()
        p.locator('.choices img[alt="'+target+'"]').click()
        go()
        assert p.locator('h1').inner_text()=='1 / 1'
        print('OK',width)
        p.close()
