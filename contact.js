(function () {
    'use strict';

    const form = document.getElementById('contactForm');
    const errorEl = document.getElementById('contactError');
    const successEl = document.getElementById('contactSuccess');
    const summaryEl = document.getElementById('contactSummary');
    const mailtoEl = document.getElementById('contactMailto');
    const copySummaryBtn = document.getElementById('contactCopySummary');
    const resetBtn = document.getElementById('contactReset');
    const chips = Array.from(document.querySelectorAll('.ct-chip'));

    const tr = (s) => (window.__i18nTr ? window.__i18nTr(s) : s);

    // Pre-select topic from URL query (?topic=cms-demo | sample-report | product-demo | pilot | private)
    const params = new URLSearchParams(window.location.search);
    const initialTopic = params.get('topic');
    if (initialTopic) {
        chips.forEach((chip) => {
            if (chip.dataset.topic === initialTopic) {
                chip.setAttribute('aria-pressed', 'true');
            }
        });
    }

    chips.forEach((chip) => {
        chip.addEventListener('click', () => {
            const pressed = chip.getAttribute('aria-pressed') === 'true';
            chip.setAttribute('aria-pressed', String(!pressed));
        });
    });

    // Copy buttons for contact channels
    document.querySelectorAll('.ct-copy').forEach((btn) => {
        btn.addEventListener('click', async () => {
            const text = btn.dataset.copy || '';
            if (!text) return;
            try {
                await navigator.clipboard.writeText(text);
                const span = btn.querySelector('span');
                const orig = span ? span.textContent : '';
                btn.classList.add('is-copied');
                if (span) span.textContent = tr('已复制');
                setTimeout(() => {
                    btn.classList.remove('is-copied');
                    if (span) span.textContent = orig;
                }, 1800);
            } catch (_) {}
        });
    });

    if (!form) return;

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const nameInput = form.querySelector('[name="name"]');
        const phoneInput = form.querySelector('[name="phone"]');
        const emailInput = form.querySelector('[name="email"]');
        const companyInput = form.querySelector('[name="company"]');
        const messageInput = form.querySelector('[name="message"]');

        [nameInput, phoneInput].forEach((el) => el && el.classList.remove('is-invalid'));

        const name = (nameInput && nameInput.value.trim()) || '';
        const phone = (phoneInput && phoneInput.value.trim()) || '';
        const email = (emailInput && emailInput.value.trim()) || '';
        const company = (companyInput && companyInput.value.trim()) || '';
        const message = (messageInput && messageInput.value.trim()) || '';

        if (!name || !phone) {
            if (!name && nameInput) nameInput.classList.add('is-invalid');
            if (!phone && phoneInput) phoneInput.classList.add('is-invalid');
            if (errorEl) {
                errorEl.textContent = tr('请填写您的姓名和联系电话，方便顾问与您取得联系。');
                errorEl.hidden = false;
            }
            (!name ? nameInput : phoneInput)?.focus();
            return;
        }

        if (errorEl) errorEl.hidden = true;

        const selectedTopics = chips
            .filter((c) => c.getAttribute('aria-pressed') === 'true')
            .map((c) => c.textContent.replace(/\u2060/g, '').trim());

        const lines = [
            `【2077.AI 官网商务咨询】`,
            selectedTopics.length ? `咨询方向：${selectedTopics.join(' / ')}` : null,
            `联系人：${name}`,
            `联系电话：${phone}`,
            email ? `邮箱：${email}` : null,
            company ? `公司 / 机构：${company}` : null,
            message ? `场景与需求：${message}` : null
        ].filter(Boolean).join('\n');

        if (summaryEl) summaryEl.textContent = lines;
        if (mailtoEl) {
            const subject = encodeURIComponent(`2077.AI 商务咨询 - ${company || name}`);
            const body = encodeURIComponent(lines);
            mailtoEl.href = `mailto:Molly@2077.ai?subject=${subject}&body=${body}`;
        }

        form.hidden = true;
        if (successEl) successEl.hidden = false;
    });

    if (copySummaryBtn && summaryEl) {
        copySummaryBtn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(summaryEl.textContent || '');
                const orig = copySummaryBtn.textContent;
                copySummaryBtn.textContent = tr('已复制摘要');
                setTimeout(() => { copySummaryBtn.textContent = orig; }, 1800);
            } catch (_) {}
        });
    }

    if (resetBtn && successEl) {
        resetBtn.addEventListener('click', () => {
            successEl.hidden = true;
            form.hidden = false;
        });
    }
})();
