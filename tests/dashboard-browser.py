"""Real Chromium/Firefox/WebKit test, synthetic provider evidence only."""
import json, os, pathlib, subprocess, sys
from playwright.sync_api import sync_playwright, expect
root=pathlib.Path(__file__).resolve().parents[1]
server=subprocess.Popen(["node","tools/serve.mjs","0"],cwd=root,stdout=subprocess.PIPE,text=True)
try:
    url=server.stdout.readline().strip()
    assert url.startswith("http://127.0.0.1:"),url
    with sync_playwright() as p:
        for name in ("chromium","firefox","webkit"):
            browser=getattr(p,name).launch()
            try:
                for width in (390,1280):
                    page=browser.new_page(viewport={"width":width,"height":800})
                    errors=[]
                    page.on("pageerror",lambda e:errors.append(str(e)))
                    page.goto(url)
                    expect(page.get_by_role("heading",name="AntiSlop Control Centre")).to_be_visible()
                    expect(page.locator("#count")).to_contain_text("33 of 33")
                    page.get_by_label("Search tools").fill("Skein")
                    expect(page.locator("#tools tr")).to_have_count(1)
                    page.get_by_label("Search tools").fill("")
                    page.get_by_role("button",name="Check this computer").click()
                    expect(page.locator("#status")).to_contain_text("local-doctor")
                    page.get_by_role("button",name="Read ForgeGrid status").click()
                    expect(page.locator("#status")).to_contain_text("Provider unavailable")
                    report={"schema_version":1,"kind":"provider-import","provider":"fixture","summary":{"status":"unverified-import","counts":{"warning":2},"payload":"<img src=x onerror=alert(1)>"}}
                    page.locator("#upload").set_input_files({"name":"fixture.json","mimeType":"application/json","buffer":json.dumps(report).encode()})
                    expect(page.locator("#status")).to_contain_text("Local file")
                    expect(page.locator("#summary")).to_contain_text("warning")
                    page.locator("#details summary").click()
                    expect(page.locator("#report")).to_contain_text("<img src=x")
                    assert page.locator("#report img").count()==0
                    page.get_by_role("button",name="Clear report").click()
                    expect(page.locator("#status")).to_have_text("No report loaded.")
                    page.locator("#upload").set_input_files({"name":"invalid.json","mimeType":"application/json","buffer":b'{"schema_version":99}'})
                    expect(page.locator("#status")).to_contain_text("Unsupported report")
                    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
                    assert not errors,errors
                    page.close()
                print(name+" mobile and desktop passed",flush=True)
            finally:browser.close()
finally:
    server.terminate()
    server.wait(timeout=10)
