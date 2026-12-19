"""Run a local production preview first. Requires Python Playwright and Chromium."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

project = Path(__file__).resolve().parents[1]
with sync_playwright() as driver:
    errors = []
    browser = driver.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    page = browser.new_page(viewport={"width": 1920, "height": 1080})
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.set_default_timeout(120000)
    page.goto("http://localhost:4173/?review")
    page.wait_for_function("typeof window.view === 'function'")
    report = page.evaluate((project / "tools/test.js").read_text().rstrip(";\n"))
    print(report)
    assert report["crossing"] and not report["unreachable"]
    assert not report["blocked"] and 1 < report["d"] < 2
    captures = project / "shots"
    captures.mkdir(exist_ok=True)
    for name in page.evaluate("Object.keys(window.views)"):
        print(name, page.evaluate("name => window.view(name)", name))
        page.evaluate("new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(1))))")
        page.screenshot(path=captures / f"{name}.png")
    browser.close()
    assert not errors, errors
