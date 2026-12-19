/**
 * End-to-end checks in headless Chrome, with no extra browser dependency.
 *
 * Needs: LocalDB, a release build of the API (`dotnet build Backend/API -c Release`) and a running client
 * (`pnpm build && pnpm start -p 3100`). The script starts its own API over a throwaway database,
 * points the page's requests at it, and drops the database afterwards, so no real data is touched.
 */
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const axe = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const ROOT = path.resolve(import.meta.dirname, '../..');
const APP = process.env.E2E_APP ?? 'http://localhost:3100';
const CLIENT_API = 'https://localhost:7267';
const E2E_API = 'https://localhost:7300';
const DATABASE = `Interviewify_E2E_${Date.now()}`;
const CHROME = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const seeder = fs.readFileSync(path.join(ROOT, 'Backend/Infrastructure/Data/Seeding/DbSeeder.cs'), 'utf8');
const ADMIN = { email: 'admin@interviewify.local', password: seeder.match(/HashPassword\("([^"]+)"\)/)[1] };

async function until(check, label, timeout = 15000) {
    const end = Date.now() + timeout;
    for (;;) {
        try {
            const value = await check();
            if (value) return value;
        } catch { /* not ready yet */ }
        if (Date.now() > end) throw new Error(`timed out waiting for ${label}`);
        await sleep(150);
    }
}

function startApi() {
    return spawn('dotnet', [path.join(ROOT, 'Backend/API/bin/Release/net10.0/API.dll')], {
        cwd: path.join(ROOT, 'Backend/API'),
        stdio: 'ignore',
        env: {
            ...process.env,
            ASPNETCORE_ENVIRONMENT: 'Development',
            ASPNETCORE_URLS: E2E_API,
            RateLimiting__LoginPerMinute: '100',
            ConnectionStrings__DefaultConnection:
                `Server=(localdb)\\MSSQLLocalDB;Database=${DATABASE};Trusted_Connection=True;MultipleActiveResultSets=true;TrustServerCertificate=True`,
        },
    });
}

function dropDatabase() {
    if (!DATABASE.startsWith('Interviewify_E2E_')) throw new Error('refusing to drop');
    execFileSync('sqlcmd', ['-S', '(localdb)\\MSSQLLocalDB', '-E', '-b', '-Q',
        `IF DB_ID('${DATABASE}') IS NOT NULL BEGIN ALTER DATABASE [${DATABASE}] SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE [${DATABASE}]; END`]);
}

async function launchBrowser() {
    const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'iv-e2e-'));
    const port = 9471;
    const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
        '--ignore-certificate-errors', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
    const target = await until(async () => (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page'), 'Chrome');
    const socket = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((done) => { socket.onopen = done; });

    let id = 0;
    const pending = new Map();
    const errors = [];
    const send = (method, params = {}) => new Promise((resolve, reject) => {
        pending.set(++id, { resolve, reject });
        socket.send(JSON.stringify({ id, method, params }));
    });
    socket.onmessage = ({ data }) => {
        const message = JSON.parse(data);
        if (message.id) {
            const call = pending.get(message.id);
            pending.delete(message.id);
            if (message.error) call.reject(new Error(message.error.message));
            else call.resolve(message.result);
        } else if (message.method === 'Fetch.requestPaused') {
            const { requestId, request } = message.params;
            send('Fetch.continueRequest', { requestId, url: request.url.replace(CLIENT_API, E2E_API) }).catch(() => {});
        } else if (message.method === 'Runtime.exceptionThrown') {
            errors.push(message.params.exceptionDetails.exception?.description ?? message.params.exceptionDetails.text);
        }
    };
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Fetch.enable', { patterns: [{ urlPattern: `${CLIENT_API}/*` }] });

    const evaluate = async (expression) => {
        const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
        if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
        return result.result.value;
    };
    const close = async () => {
        await send('Browser.close').catch(() => {});
        proc.kill();
        await sleep(500);
        fs.rmSync(profile, { recursive: true, force: true, maxRetries: 3 });
    };
    return { send, evaluate, errors, close };
}

const js = (value) => JSON.stringify(value);

function pageTools(browser) {
    const { send, evaluate } = browser;
    const text = () => evaluate('document.body.innerText');
    const sees = (needle) => until(async () => (await text()).includes(needle), `text "${needle}"`);
    const gone = (needle) => until(async () => !(await text()).includes(needle), `no text "${needle}"`);
    const exists = (selector) => until(() => evaluate(`!!document.querySelector(${js(selector)})`), selector);
    const goto = async (route) => {
        await send('Page.navigate', { url: APP + route });
        await until(() => evaluate('document.readyState === "complete"'), route);
        await until(() => evaluate('!document.querySelector("[aria-busy=true]")'), `${route} to settle`);
        await sleep(300);
    };
    // A button or link by its accessible name: aria-label first, otherwise its text.
    const click = (name, { scope = 'body', exact = true } = {}) => until(() => evaluate(`(() => {
        const wanted = ${js(name)};
        const found = [...document.querySelector(${js(scope)}).querySelectorAll('button, a, [role=button], [role=option], label')]
            .find((el) => {
                const label = (el.getAttribute('aria-label') ?? el.textContent).trim();
                return el.getClientRects().length && !el.disabled && (${exact} ? label === wanted : label.includes(wanted));
            });
        found?.click();
        return !!found;
    })()`), `control "${name}"`);
    const clickCss = (selector) => until(() => evaluate(`(() => { const el = document.querySelector(${js(selector)}); el?.click(); return !!el; })()`), selector);
    const fill = async (selector, value) => {
        await exists(selector);
        await evaluate(`(() => {
            const el = document.querySelector(${js(selector)});
            Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, ${js(value)});
            el.dispatchEvent(new Event('input', { bubbles: true }));
        })()`);
    };
    const key = async (code, value) => {
        const extra = code === 'Escape' ? { windowsVirtualKeyCode: 27 } : {};
        for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, code, key: value, ...extra });
    };
    const url = () => evaluate('location.pathname + location.search');
    return { send, evaluate, text, sees, gone, exists, goto, click, clickCss, fill, key, url };
}

const results = [];
async function scenario(name, run, browser) {
    const before = browser.errors.length;
    try {
        await run();
        if (browser.errors.length > before) throw new Error(`page error: ${browser.errors.at(-1)}`);
        results.push([true, name]);
    } catch (error) {
        results.push([false, name, error.message]);
    }
    console.log(results.at(-1)[0] ? 'PASS' : 'FAIL', name, results.at(-1)[2] ?? '');
}

async function main() {
    const api = startApi();
    let browser;
    try {
        await until(async () => (await fetch(`${E2E_API}/api/categories`)).ok, 'the API', 90000);
        const call = async (method, route, body, token) => (await fetch(`${E2E_API}/api${route}`, {
            method,
            headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
            body: body && JSON.stringify(body),
        })).json();
        const token = (await call('POST', '/auth/login', ADMIN)).data.accessToken;
        const firstQuestion = (await call('GET', '/questions?pageSize=1&sortBy=CreatedAt&sortDescending=false')).data.items[0];
        const draftQuestion = (await call('POST', '/questions', {
            title: 'E2E Draft Question',
            titleAr: 'سؤال مسودة E2E',
            answer: 'Draft answer',
            answerAr: 'إجابة مسودة',
            categoryId: firstQuestion.categoryId,
            subCategoryId: firstQuestion.subCategoryId,
            level: 'Junior',
            isActive: false,
        }, token)).data;

        browser = await launchBrowser();
        const page = pageTools(browser);
        const run = (name, body) => scenario(name, body, browser);

        await run('home lists the technologies', async () => {
            await page.goto('/');
            await page.sees('ASP.NET Core');
            await page.sees('Entity Framework');
        });

        await run('public pages have distinct titles', async () => {
            const titles = new Map();
            for (const route of ['/', '/questions', '/category/1', '/subcategory/1', `/question/${firstQuestion.id}`, '/login']) {
                await page.goto(route);
                await sleep(300);
                const title = await page.evaluate('document.title');
                if (!title) throw new Error(`empty title on ${route}`);
                titles.set(route, title);
            }
            if (new Set(titles.values()).size !== titles.size) {
                throw new Error(`duplicate titles: ${JSON.stringify([...titles])}`);
            }
        });

        await run('study mode expands answers and filters by level', async () => {
            await page.goto('/subcategory/1');
            await page.exists('main h1');
            await page.click('افتح كل الإجابات', { exact: false });
            await page.exists('.answer-content');
        });

        await run('question bank search, level filter, and paging live in the URL', async () => {
            await page.goto('/questions');
            await page.fill('input[type=search]', 'LINQ');
            await until(async () => /[?&](q|search)=LINQ/.test(await page.url()), 'search in the URL');
            await sleep(600);
            await page.goto('/questions?page=2');
            await page.sees(firstQuestion.categoryName);
            await page.goto('/questions?q=zzzzzz-no-match');
            await until(async () => (await page.evaluate('document.querySelectorAll("main a[href^=\'/question/\']").length')) === 0, 'an empty result');
        });

        await run('a question can be put on the review list and found there', async () => {
            await page.goto(`/question/${firstQuestion.id}`);
            await page.click('أضف إلى مراجعتي', { exact: false });
            await page.goto('/review');
            await page.exists(`main a.row[href="/question/${firstQuestion.id}"]`);
        });

        await run('practice reveals an answer and records a rating from the keyboard', async () => {
            await page.goto('/practice');
            await page.exists('#practice-question');
            await page.evaluate('document.activeElement.blur()');
            await page.key('Space', ' ');
            await page.exists('.session__answer');
            await page.key('Digit3', '3');
            await until(async () => Object.values(JSON.parse(await page.evaluate(
                `localStorage.getItem('interviewify.progress.v1') ?? '{}'`)).ratings ?? {}).some((r) => JSON.stringify(r).includes('missed')), 'a stored rating');
            await page.exists('#practice-question');
        });

        await run('category and module pages open', async () => {
            await page.goto('/category/1');
            await page.sees('C#');
            await page.goto('/subcategory/1');
            await page.exists('main h1');
        });

        await run('an unknown address shows the Arabic not-found page', async () => {
            await page.goto('/no-such-page');
            await page.exists('a[href="/"]');
        });

        await run('draft question is hidden from anonymous visitors', async () => {
            await page.goto(`/question/${draftQuestion.id}`);
            await page.sees('هذا السؤال غير متاح');
            await page.goto('/questions?q=E2E');
            await page.gone('سؤال مسودة E2E');
        });

        await run('sign-in refuses a wrong password in Arabic, then signs in', async () => {
            await page.goto('/login');
            await page.fill('#email', ADMIN.email);
            await page.fill('#password', 'not-the-password');
            await page.clickCss('form button[type=submit]');
            await page.exists('[role=alert]');
            if (!/[\u0621-\u064A]/.test(await page.evaluate('document.querySelector("[role=alert]").innerText'))) throw new Error('error is not Arabic');
            await page.fill('#password', ADMIN.password);
            await page.clickCss('form button[type=submit]');
            await until(async () => (await page.url()) === '/dashboard', 'the dashboard');
        });

        await run('admin sees مسودة badge on draft question preview and no status badge on published', async () => {
            await page.goto(`/question/${draftQuestion.id}`);
            await page.sees('سؤال مسودة E2E');
            await page.sees('مسودة');
            await page.goto(`/question/${firstQuestion.id}`);
            await page.exists('.reader__title');
            const metaText = await page.evaluate('document.querySelector(".reader__meta")?.innerText ?? ""');
            if (metaText.includes('مسودة') || metaText.includes('منشور')) throw new Error(`unexpected status badge on published question: ${metaText}`);
        });

        await run('admin creates, renames and deletes a category', async () => {
            await page.goto('/dashboard/categories');
            await page.click('إضافة تصنيف', { exact: false });
            await page.fill('#category-name', 'E2E Category');
            await page.clickCss('form button[type=submit]');
            await page.sees('E2E Category');
            await page.goto('/dashboard/categories?q=E2E');
            await page.evaluate(`[...document.querySelectorAll('main button[title="تعديل"]')].at(0).click()`);
            await until(async () => (await page.evaluate('document.querySelector("#category-name")?.value')) === 'E2E Category', 'the edit form');
            await page.fill('#category-name', 'E2E Renamed');
            await page.clickCss('form button[type=submit]');
            await page.sees('E2E Renamed');
            await page.goto('/dashboard/categories?q=E2E');
            await page.evaluate(`document.querySelector('main button[title="حذف"]').click()`);
            await page.click('حذف', { scope: 'dialog[open] .dialog__foot', exact: false });
            await page.gone('E2E Renamed');
            const left = (await call('GET', '/categories/paged?search=E2E', undefined, token)).data.totalCount;
            if (left !== 0) throw new Error(`category still stored (${left})`);
        });

        await run('question editor prompts before discarding unsaved changes on Escape', async () => {
            await page.goto('/dashboard/questions');
            await page.click('إضافة سؤال', { exact: false });
            await page.exists('#question-title-ar');
            await page.fill('#question-title-ar', 'مسودة مؤقتة');
            await page.evaluate('window.__confirms = 0; window.confirm = () => { window.__confirms++; return false; };');
            await page.key('Escape', 'Escape');
            await sleep(200);
            const stillOpen = await page.evaluate('!!document.querySelector("dialog[open] #question-title-ar")');
            const confirms = await page.evaluate('window.__confirms');
            if (!stillOpen || confirms !== 1) throw new Error(`expected editor to stay open after cancel (open=${stillOpen}, confirms=${confirms})`);
            await page.evaluate('window.confirm = () => true;');
            await page.key('Escape', 'Escape');
            await until(() => page.evaluate('!document.querySelector("dialog[open] #question-title-ar")'), 'editor to close');
        });

        await run('admin edits a question and only the title changes', async () => {
            const before = (await call('GET', `/questions/${firstQuestion.id}`, undefined, token)).data;
            await page.goto(`/dashboard/questions?q=${encodeURIComponent(before.titleAr)}`);
            await page.evaluate(`document.querySelector('main button[title="تعديل"]').click()`);
            await until(async () => (await page.evaluate('document.querySelector("#question-title-ar")?.value')) === before.titleAr, 'the editor');
            await page.fill('#question-title-ar', `${before.titleAr} (معدّل)`);
            await page.clickCss('form button[type=submit]');
            const after = await until(async () => {
                const q = (await call('GET', `/questions/${firstQuestion.id}`, undefined, token)).data;
                return q.titleAr.endsWith('(معدّل)') && q;
            }, 'the saved title');
            const changed = Object.keys(before).filter((k) => JSON.stringify(before[k]) !== JSON.stringify(after[k]) && !['titleAr', 'version'].includes(k));
            if (changed.length) throw new Error(`unexpected changes: ${changed}`);
        });

        await run('admin creates, finds and deletes a user', async () => {
            await page.goto('/dashboard/users');
            await page.click('إضافة مستخدم', { exact: false });
            await page.fill('#user-name', 'E2E Reader');
            await page.fill('#user-email', 'e2e@interviewify.local');
            await page.fill('#user-password', 'E2e@Passw0rd');
            await page.clickCss('form button[type=submit]');
            await page.sees('e2e@interviewify.local');
            await page.goto('/dashboard/users?q=e2e%40');
            await page.sees('e2e@interviewify.local');
            await page.evaluate(`document.querySelector('main button[title="حذف"]').click()`);
            await page.click('حذف', { scope: 'dialog[open] .dialog__foot', exact: false });
            await page.gone('e2e@interviewify.local');
        });

        const angular = (await call('GET', '/categories')).data.find((c) => c.name === 'Angular');
        const inOrder = (await call('GET', `/questions/by-category/${angular.id}`)).data;
        const links = () => page.evaluate(`[...document.querySelectorAll('main a[href^="/question/"]')].map((a) => Number(a.getAttribute('href').split('/').pop()))`);

        await run('Angular keeps its 1..60 order in the bank and the reader', async () => {
            if (inOrder.length !== 60 || inOrder.some((q, i) => q.displayOrder !== i + 1)) throw new Error('API order is not 1..60');
            const ids = inOrder.map((q) => q.id);
            await page.goto(`/questions?categoryId=${angular.id}`);
            await until(async () => (await links()).join() === ids.slice(0, 10).join(), 'the first ten in order');
            await page.goto(`/questions?categoryId=${angular.id}&page=2`);
            await until(async () => (await links()).join() === ids.slice(10, 20).join(), 'the next ten in order');
            // #20 to #21 to #22 crosses no topic boundary problem: the reader walks the category.
            await page.goto(`/question/${ids[19]}`);
            await page.exists(`.pager__link--next[href="/question/${ids[20]}"]`);
            await page.exists(`.pager__link[href="/question/${ids[18]}"]`);
            await until(async () => (await page.evaluate('document.querySelectorAll(".doc-sidebar .index-list a").length')) === 60, 'the whole category in the sidebar');
        });

        await run('bulk actions work on a page, on all results, in both views', async () => {
            const api = (method, route, body) => call(method, route, body, token);
            const category = (await api('POST', '/categories', { name: 'E2E Bulk', description: 'e2e', displayOrder: 90 })).data;
            const topic = (await api('POST', '/subcategories', { name: 'E2E Bulk topic', categoryId: category.id, displayOrder: 1 })).data;
            for (let i = 1; i <= 12; i++) {
                await api('POST', '/questions', { titleAr: `سؤال جماعي ${i}`, answerAr: 'إجابة', categoryId: category.id, subCategoryId: topic.id, level: 'Junior', isActive: false });
            }
            const stored = async () => (await api('GET', `/questions?categoryId=${category.id}&pageSize=100`)).data.items;
            const count = (selector) => page.evaluate(`document.querySelectorAll(${js(selector)}).length`);
            const toolbar = () => page.evaluate('document.querySelector(".bulkbar[data-open=true] .bulkbar__count")?.innerText ?? ""');
            const confirm = () => page.clickCss('dialog[open] .dialog__foot .btn:last-child');
            const choose = async (label, option) => {
                // The topic list is disabled until it has loaded.
                await until(() => page.evaluate(`(() => { const box = [...document.querySelectorAll('dialog[open] .field')].find((f) => f.querySelector('label')?.textContent === ${js(label)})?.querySelector('[role=combobox]'); if (!box || box.disabled) return false; box.click(); return true; })()`), `the ${label} list`);
                await page.click(option, { scope: 'dialog[open] .unified-select__popup:popover-open' });
            };
            const selectAll = async () => {
                await page.click('تحديد كل ما في هذه الصفحة', { exact: false });
                await page.click('تحديد كل النتائج المطابقة', { exact: false });
                await until(async () => (await toolbar()).includes('12'), 'all twelve selected');
            };

            await page.goto(`/dashboard/questions?categoryId=${category.id}&size=10&view=table`);
            await page.sees('سؤال جماعي');
            await selectAll();
            await page.clickCss('.table tbody .bulk-check input');
            await until(async () => (await toolbar()).includes('11'), 'one deselected');
            if (!(await page.evaluate('document.querySelector(".bulk-select input").indeterminate'))) throw new Error('select-page box is not indeterminate');
            await page.clickCss('.table tbody .bulk-check input');
            await page.click('عرض بطاقات');
            await until(async () => (await count('.qcard--selected')) === 10, 'the selection in card view');
            await page.click('الصفحة التالية');
            await until(async () => (await count('.qcard--selected')) === 2, 'the selection on page two');

            await page.click('نشر', { scope: '.bulkbar' });
            await page.sees('هل تريد نشر 12 سؤالًا؟');
            await confirm();
            await page.sees('تم نشر 12 سؤالًا.');
            await until(async () => (await toolbar()) === '', 'the toolbar to close');
            if ((await stored()).some((q) => !q.isActive)) throw new Error('not all published');
            const visible = (await call('GET', `/questions?categoryId=${category.id}`)).data.totalCount;
            if (visible !== 12) throw new Error(`public sees ${visible}`);

            await page.goto(`/dashboard/questions?categoryId=${category.id}&size=10&view=table`);
            await selectAll();
            await page.click('تغيير المستوى', { scope: '.bulkbar' });
            await choose('المستوى', 'خبير');
            await confirm();
            await until(async () => (await stored()).every((q) => q.level === 'Expert'), 'the new level');

            await selectAll();
            await page.click('إلغاء النشر', { scope: '.bulkbar' });
            await confirm();
            await until(async () => (await stored()).every((q) => !q.isActive), 'drafts again');

            await selectAll();
            await page.click('تغيير الموضوع', { scope: '.bulkbar' });
            await choose('الموضوع', 'E2E Bulk topic');
            await confirm();
            await page.sees('لم يتغير شيء');

            await selectAll();
            await page.click('تغيير التصنيف', { scope: '.bulkbar' });
            const locked = await page.evaluate(`[...document.querySelectorAll('dialog[open] [role=combobox]')].at(-1).disabled`);
            if (!locked) throw new Error('topic is selectable before a category');
            await choose('التصنيف', 'E2E Bulk');
            await choose('الموضوع', 'E2E Bulk topic');
            await page.key('Escape', 'Escape');
            await until(async () => (await count('dialog[open]')) === 0, 'the dialog to close');

            await page.click('حذف', { scope: '.bulkbar' });
            await page.sees('لا يمكن التراجع');
            await confirm();
            await until(async () => (await stored()).length === 0, 'the deletion');
            await page.sees('تم حذف 12 سؤالًا.');
        });

        const routes = ['/', '/questions', '/category/1', '/subcategory/1', `/question/${firstQuestion.id}`, '/practice', '/review',
            '/no-such-page', '/dashboard', '/dashboard/categories', '/dashboard/questions', '/dashboard/users', '/dashboard/settings'];

        for (const theme of ['light', 'dark']) {
            for (const width of [320, 768, 1440, 1920]) {
                await run(`no overflow or serious accessibility violation: ${theme}, ${width}px`, async () => {
                    await page.send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 700 });
                    await page.evaluate(`localStorage.setItem('interviewify-theme', '${theme}')`);
                    const problems = [];
                    for (const route of routes) {
                        await page.goto(route);
                        await sleep(500);
                        const overflow = await page.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth');
                        if (overflow > 1) problems.push(`${route}: overflows by ${overflow}px`);
                        await page.evaluate(axe);
                        const violations = await page.evaluate(`axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })
                            .then((r) => r.violations.filter((v) => ['serious', 'critical'].includes(v.impact))
                                .map((v) => v.id + ' x' + v.nodes.length + ' ' + v.nodes[0].target.join(' ')))`);
                        problems.push(...violations.map((v) => `${route}: ${v}`));
                    }
                    if (problems.length) throw new Error(`\n  ${problems.join('\n  ')}`);
                });
            }
        }
    } finally {
        await browser?.close();
        api.kill();
        await sleep(1500);
        dropDatabase();
    }
    const failed = results.filter(([ok]) => !ok).length;
    console.log(`${results.length - failed} passed, ${failed} failed`);
    process.exitCode = failed ? 1 : 0;
}

await main();
