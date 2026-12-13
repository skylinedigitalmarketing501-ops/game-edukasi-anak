from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=__import__('os').getenv('CHROME'),args=['--no-sandbox'])
    for n,width in [(2,320),(3,1280)]:
        p = b.new_page(viewport=dict(width=width,height=800))
        p.set_default_timeout(4000)
        p.on("requestfailed",lambda r:print(r.url,r.failure))
        p.on("pageerror",lambda e: print(e))
        p.emulate_media(reduced_motion="reduce")
        p.goto('http://127.0.0.1:4173/#buah')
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
    p=b.new_page(viewport=dict(width=360,height=800),reduced_motion='reduce')
    p.set_default_timeout(3500)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.goto('http://127.0.0.1:4173')
    p.evaluate('navigator.serviceWorker.ready.then(()=>true)')
    p.context.set_offline(True)
    p.reload()
    def click(text):
        p.get_by_text(text,exact=True).first.click()
    click('Kamus')
    assert p.locator('article').count()==520
    assert p.locator('article figure').count()==520
    assert p.locator('.sprite').count()==144
    assert p.locator('.hint').count()==201
    p.evaluate('Promise.all(Array.from(document.images,im=>im.decode()))')
    p.evaluate('Promise.all([...new Set(Array.from(document.querySelectorAll(".sprite"),el=>getComputedStyle(el).backgroundImage.slice(5,-2)))].map(src=>{const im=new Image();im.src=src;return im.decode()}))')
    assert p.evaluate('document.documentElement.scrollWidth')<=360
    p.locator('input').fill('تفاح')
    assert 'apel' in p.locator('article').first.inner_text()
    click('Mufradat')
    assert p.locator('.grid button').count()==17
    click('Hijaiyah')
    assert p.locator('.grid button').count()==20
    for i in range(20):
        p.locator('.grid button').nth(i).click()
        assert p.locator('.strip article').count()>=4
    p.locator('.grid button').nth(9).click()
    click('Latihan level 10')
    assert p.locator('progress').get_attribute('max')=='28'
    click('← Kembali')
    click('Permainan')
    for m in range(12):
        p.locator('.grid button').nth(m).click()
        assert p.evaluate('document.documentElement.scrollWidth')<=360,m
        if m==0:
            for j in range(10):
                click('Balik kartu')
                click('Lanjut →')
            click('Selesai')
            continue
        elif m==3:
            p.locator('.memory button').nth(0).click()
            p.locator('.memory button').nth(1).click()
            p.locator('.primary').click()
        elif m==4:
            for tile in p.locator('.task button:has(b)').all():tile.click()
            click('Periksa')
        elif m==9:
            box=p.locator('canvas').bounding_box()
            p.mouse.move(box['x']+10,box['y']+10)
            p.mouse.down()
            p.mouse.move(box['x']+70,box['y']+80)
            p.mouse.up()
            click('Sudah diperiksa ✓')
        else:
            if m==6:click('Buka peti misteri')
            if m==2:
                p.locator('summary').click()
                p.locator('summary').click()
            p.locator('.answers button').first.click()
        if m!=3:assert p.locator('[role=status]').is_visible()
        click('← Kembali')
    click('Progres')
    assert '10 / 520' in p.locator('main').inner_text()
    assert not errors,errors
    print('OK 520, 17 worlds, 20 lessons, 12 modes offline')
